/**
 * Product Mutations — Server-side action logic for product SEO updates.
 * Handles Shopify GraphQL calls and local DB updates.
 */

import prisma from "../db.server";
import { UPDATE_PRODUCT_SEO_MUTATION } from "../constants/graphql";
import { calculateSeoScore } from "./seo-scoring.server";

/**
 * Update a product's SEO fields in Shopify and the local database.
 *
 * @param {Object} admin - Shopify admin API instance (from authenticate.admin)
 * @param {{ productId: string, seoTitle: string, seoDescription: string }} data
 * @returns {Promise<{ ok: boolean, intent: string, productId?: string, error?: string }>}
 */
export async function updateProductSeo(admin, { productId, seoTitle, seoDescription }) {
    try {
        // 1. Update Shopify via GraphQL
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

        // 2. Update local DB and recalculate score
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
