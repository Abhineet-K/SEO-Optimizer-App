// GraphQL mutation for updating a product's SEO title and meta description.
// Used by the edit modal's save action.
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
