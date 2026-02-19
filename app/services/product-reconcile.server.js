// Keeps our local product list in sync with Shopify.
// Compares what we have in the database against what actually exists in the store.
// Cleans up products that were deleted from Shopify and counts any new ones.
// Uses a lightweight query that only fetches product IDs to keep things fast.

import prisma from "../db.server";

// Just grabs product IDs from Shopify — nothing else. This makes the
// reconciliation check as cheap as possible on the API quota.
const PRODUCT_IDS_QUERY = `#graphql
  query getProductIds($first: Int!, $after: String) {
    products(first: $first, after: $after) {
      edges {
        node {
          id
        }
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

// Walks through all pages of Shopify products and collects their IDs into a Set.
async function fetchShopifyProductIds(admin) {
    const shopifyIds = new Set();
    let hasNextPage = true;
    let cursor = null;

    while (hasNextPage) {
        const response = await admin.graphql(PRODUCT_IDS_QUERY, {
            variables: { first: 250, after: cursor },
        });

        const json = await response.json();
        const { edges, pageInfo } = json.data.products;

        for (const { node } of edges) {
            shopifyIds.add(node.id);
        }

        hasNextPage = pageInfo.hasNextPage;
        cursor = pageInfo.endCursor;
    }

    return shopifyIds;
}

// The main reconciliation logic. Compares our database with Shopify and:
// 1. Deletes local products that no longer exist in Shopify
// 2. Counts new products in Shopify that we haven't synced yet
// Returns both counts so the UI can show appropriate banners.
export async function reconcileProducts(admin, shopDomain) {
    // Get the full list of product IDs from Shopify
    const shopifyIds = await fetchShopifyProductIds(admin);

    // Get what we have locally
    const localProducts = await prisma.product.findMany({
        where: { shopDomain },
        select: { id: true },
    });
    const localIds = new Set(localProducts.map((p) => p.id));

    // Find products in our DB that Shopify no longer has (they got deleted)
    const deletedIds = [];
    for (const localId of localIds) {
        if (!shopifyIds.has(localId)) {
            deletedIds.push(localId);
        }
    }

    // Clean up the orphaned products from our database
    let deletedCount = 0;
    if (deletedIds.length > 0) {
        const result = await prisma.product.deleteMany({
            where: {
                id: { in: deletedIds },
                shopDomain,
            },
        });
        deletedCount = result.count;
        console.log(
            `Reconcile: Cleaned up ${deletedCount} deleted products for ${shopDomain}`,
        );
    }

    // Find products in Shopify that we don't have yet (they're new)
    let newCount = 0;
    for (const shopifyId of shopifyIds) {
        if (!localIds.has(shopifyId)) {
            newCount++;
        }
    }

    if (newCount > 0) {
        console.log(
            `Reconcile: Found ${newCount} new unsynced products for ${shopDomain}`,
        );
    }

    return { deletedCount, newCount };
}
