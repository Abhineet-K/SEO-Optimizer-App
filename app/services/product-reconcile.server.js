/**
 * Product Reconciliation Service
 *
 * Compares local DB products with Shopify's actual product list.
 * - Deletes products from DB that no longer exist in Shopify
 * - Reports new products that exist in Shopify but not in the local DB
 *
 * Uses a lightweight IDs-only query to minimize API overhead.
 */

import prisma from "../db.server";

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

/**
 * Fetch all product IDs from Shopify (lightweight — only IDs, no fields).
 * @param {Object} admin - Shopify Admin API client
 * @returns {Promise<Set<string>>} Set of Shopify product GIDs
 */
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

/**
 * Reconcile local DB products against Shopify.
 *
 * - Deletes local products that no longer exist in Shopify
 * - Counts new products in Shopify that aren't yet in the local DB
 *
 * @param {Object} admin - Shopify Admin API client
 * @param {string} shopDomain
 * @returns {Promise<{ deletedCount: number, newCount: number }>}
 */
export async function reconcileProducts(admin, shopDomain) {
    // 1. Fetch all product IDs from Shopify
    const shopifyIds = await fetchShopifyProductIds(admin);

    // 2. Fetch all local product IDs for this shop
    const localProducts = await prisma.product.findMany({
        where: { shopDomain },
        select: { id: true },
    });
    const localIds = new Set(localProducts.map((p) => p.id));

    // 3. Find deleted products (in DB but not in Shopify)
    const deletedIds = [];
    for (const localId of localIds) {
        if (!shopifyIds.has(localId)) {
            deletedIds.push(localId);
        }
    }

    // 4. Delete orphaned products from DB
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
            `Reconcile: Deleted ${deletedCount} orphaned products for ${shopDomain}`,
        );
    }

    // 5. Find new products (in Shopify but not in local DB)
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
