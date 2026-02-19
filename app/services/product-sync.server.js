// Handles syncing products from Shopify into our local database.
// Can sync everything at once (bulk) or just a single product (for webhooks).

import prisma from "../db.server";
import { calculateSeoScore } from "./seo-scoring.server";

// Fetches a page of products with their SEO fields from Shopify.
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

// Takes a raw Shopify product node and transforms it into the shape
// our database expects, including a freshly calculated SEO score.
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

// Syncs ALL products from Shopify to our local database.
// Loops through every page (50 products at a time) using cursor pagination.
// Each product gets scored and upserted into the DB.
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

// Syncs a single product by its GID. Used by the webhook handler
// so we can rescore just the product that changed, not everything.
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
