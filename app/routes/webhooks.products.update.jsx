// Handles the products/update webhook from Shopify.
//
// When a product is updated in Shopify, this fires automatically.
// Instead of relying on the limited REST webhook payload, we use the
// Admin API to fetch the full product (including SEO fields) and rescore it.
//
// Auth: HMAC verification is handled by authenticate.webhook()
// Dedup: We track processed webhook IDs so we don't process the same one twice
// Errors: We always return 200 so Shopify doesn't keep retrying

import { authenticate, unauthenticated } from "../shopify.server";
import prisma from "../db.server";
import { syncSingleProduct } from "../services/product-sync.server";

export const action = async ({ request }) => {
    const { shop, topic, payload } = await authenticate.webhook(request);

    console.log(`Received ${topic} webhook for ${shop}`);

    // Have we already processed this exact webhook? Skip if so.
    const webhookId = request.headers.get("X-Shopify-Webhook-Id");
    if (webhookId) {
        const existing = await prisma.webhookEvent.findUnique({
            where: { id: webhookId },
        });

        if (existing) {
            console.log(`Webhook ${webhookId} already processed, skipping.`);
            return new Response("Already processed", { status: 200 });
        }
    }

    try {
        const productGid = `gid://shopify/Product/${payload.id}`;

        // Grab an admin API client using the shop's offline access token
        const { admin } = await unauthenticated.admin(shop);

        // Fetch the full product from Shopify and sync it to our database
        const result = await syncSingleProduct(admin, shop, productGid);

        if (result) {
            console.log(
                `Successfully synced product ${payload.id} via webhook (score: ${result.seoScore})`
            );
        } else {
            console.warn(
                `Product ${payload.id} not found in Admin API — may have been deleted`
            );
        }

        // Mark this webhook as processed so we don't handle it again
        if (webhookId) {
            await prisma.webhookEvent.create({
                data: {
                    id: webhookId,
                    topic,
                    shopDomain: shop,
                    processedAt: new Date(),
                },
            });
        }
    } catch (error) {
        console.error(`Error processing ${topic} webhook:`, error);
        // Always return 200 — we don't want Shopify retrying endlessly
    }

    return new Response("OK", { status: 200 });
};
