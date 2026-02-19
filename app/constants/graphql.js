/**
 * GraphQL mutation strings used by server actions.
 */

export const UPDATE_PRODUCT_SEO_MUTATION = `#graphql
  mutation updateProductSeo($product: ProductUpdateInput!) {
    productUpdate(product: $product) {
      product {
        id
        title
        seo {
          title
          description
        }
      }
      userErrors {
        field
        message
      }
    }
  }
`;
