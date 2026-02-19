/**
 * Webhook handler for products/update
 * 
 * HMAC verification: Handled automatically by authenticate.webhook()
 * Idempotency: Tracked via WebhookEvent table using X-Shopify-Webhook-Id
 * Error handling: Logs errors but returns 200 to prevent Shopify retries
 * 
 * Fetches full product details from Admin API for accurate SEO scoring
 * (webhook REST payload doesn't include SEO metafields).
 */

import { authenticate, unauthenticated } from "../shopify.server";
import prisma from "../db.server";
import { syncSingleProduct } from "../services/product-sync.server";

export const action = async ({ request }) => {
    const { shop, topic, payload } = await authenticate.webhook(request);

    console.log(`Received ${topic} webhook for ${shop}`);

    // --- Idempotency check ---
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

        // Get an admin API client for this shop (offline token)
        const { admin } = await unauthenticated.admin(shop);

        // Fetch full product details from Admin API and sync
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

        // --- Record webhook as processed ---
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
        // Return 200 to prevent Shopify from retrying
    }

    return new Response("OK", { status: 200 });
};
