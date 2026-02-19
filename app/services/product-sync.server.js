/**
 * Product Sync Service
 * Fetches products from Shopify via GraphQL, scores them, and stores in local DB.
 */

import prisma from "../db.server";
import { calculateSeoScore } from "./seo-scoring.server";

const PRODUCTS_QUERY = `#graphql
  query getProducts($first: Int!, $after: String) {
    products(first: $first, after: $after) {
      edges {
        node {
          id
          title
          handle
          status
          seo {
            title
            description
          }
          descriptionHtml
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
 * Map a Shopify GraphQL product node to our local DB format
 * @param {object} node - Shopify product node
 * @param {string} shopDomain
 * @returns {object}
 */
function mapProductNode(node, shopDomain) {
  const product = {
    title: node.title,
    seoTitle: node.seo?.title || null,
    seoDescription: node.seo?.description || null,
    descriptionHtml: node.descriptionHtml || null,
  };

  const { score, issues } = calculateSeoScore(product);

  return {
    id: node.id,
    shopDomain,
    title: node.title,
    handle: node.handle,
    status: node.status,
    seoTitle: node.seo?.title || null,
    seoDescription: node.seo?.description || null,
    descriptionHtml: node.descriptionHtml || null,
    seoScore: score,
    issues: JSON.stringify(issues),
    lastSyncedAt: new Date(),
  };
}

/**
 * Sync products from Shopify to local database
 * Fetches first 50 products with cursor-based pagination.
 * @param {object} admin - Shopify Admin API client
 * @param {string} shopDomain - The shop's domain
 * @returns {Promise<{ synced: number }>}
 */
export async function syncProducts(admin, shopDomain) {
  let hasNextPage = true;
  let cursor = null;
  let totalSynced = 0;
  const PAGE_SIZE = 50;

  while (hasNextPage) {
    const response = await admin.graphql(PRODUCTS_QUERY, {
      variables: {
        first: PAGE_SIZE,
        after: cursor,
      },
    });

    const responseJson = await response.json();
    const { edges, pageInfo } = responseJson.data.products;

    // Upsert each product into the database
    for (const { node } of edges) {
      const productData = mapProductNode(node, shopDomain);

      await prisma.product.upsert({
        where: { id: node.id },
        create: productData,
        update: productData,
      });

      totalSynced++;
    }

    hasNextPage = pageInfo.hasNextPage;
    cursor = pageInfo.endCursor;
  }

  return { synced: totalSynced };
}

/**
 * Sync a single product by fetching it from Shopify and updating the local DB.
 * Used by the webhook handler.
 * @param {object} admin - Shopify Admin API client
 * @param {string} shopDomain
 * @param {string} productGid - Shopify product GID
 * @returns {Promise<object|null>} Updated product or null
 */
export async function syncSingleProduct(admin, shopDomain, productGid) {
  const SINGLE_PRODUCT_QUERY = `#graphql
    query getProduct($id: ID!) {
      product(id: $id) {
        id
        title
        handle
        status
        seo {
          title
          description
        }
        descriptionHtml
      }
    }
  `;

  const response = await admin.graphql(SINGLE_PRODUCT_QUERY, {
    variables: { id: productGid },
  });

  const responseJson = await response.json();
  const node = responseJson.data?.product;

  if (!node) {
    return null;
  }

  const productData = mapProductNode(node, shopDomain);

  const updatedProduct = await prisma.product.upsert({
    where: { id: node.id },
    create: productData,
    update: productData,
  });

  return updatedProduct;
}
