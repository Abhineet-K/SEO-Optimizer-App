// Handles saving SEO changes. Pushes the update to Shopify via GraphQL
// and then updates our local database + recalculates the score.

import prisma from "../db.server";
import { UPDATE_PRODUCT_SEO_MUTATION } from "../constants/graphql";
import { calculateSeoScore } from "./seo-scoring.server";

// Saves a product's SEO title and meta description.
// First updates Shopify, then syncs the change to our local DB and rescores.
export async function updateProductSeo(admin, { productId, seoTitle, seoDescription }) {
    try {
        // Push the SEO changes to Shopify
        const response = await admin.graphql(UPDATE_PRODUCT_SEO_MUTATION, {
            variables: {
                product: {
                    id: productId,
                    seo: {
                        title: seoTitle,
                        description: seoDescription,
                    },
                },
            },
        });

        const responseJson = await response.json();
        const userErrors = responseJson.data?.productUpdate?.userErrors;

        if (userErrors && userErrors.length > 0) {
            return {
                ok: false,
                intent: "updateSeo",
                error: userErrors.map((e) => e.message).join(", "),
            };
        }

        // Now update our local copy and recalculate the score
        const existingProduct = await prisma.product.findUnique({
            where: { id: productId },
        });

        if (existingProduct) {
            const { score, issues } = calculateSeoScore({
                title: existingProduct.title,
                seoTitle,
                seoDescription,
            });

            await prisma.product.update({
                where: { id: productId },
                data: {
                    seoTitle,
                    seoDescription,
                    seoScore: score,
                    issues: JSON.stringify(issues),
                    lastSyncedAt: new Date(),
                },
            });
        }

        return { ok: true, intent: "updateSeo", productId };
    } catch (error) {
        console.error("Update SEO error:", error);
        return { ok: false, intent: "updateSeo", error: error.message };
    }
}
