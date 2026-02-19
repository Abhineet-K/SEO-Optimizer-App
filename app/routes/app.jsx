import { Link, Outlet, useLoaderData, useRouteError } from "@remix-run/react";
import { boundary } from "@shopify/shopify-app-remix/server";
import { AppProvider } from "@shopify/shopify-app-remix/react";
import { NavMenu } from "@shopify/app-bridge-react";
import polarisStyles from "@shopify/polaris/build/esm/styles.css?url";
import { authenticate } from "../shopify.server";
import { reconcileProducts } from "../services/product-reconcile.server";

export const links = () => [{ rel: "stylesheet", href: polarisStyles }];

export const loader = async ({ request }) => {
  const { admin, session } = await authenticate.admin(request);

  // Check if any products were added or deleted from the Shopify store since last visit
  let reconciliation = { deletedCount: 0, newCount: 0 };
  try {
    reconciliation = await reconcileProducts(admin, session.shop);
  } catch (error) {
    console.error("Reconciliation error:", error);
  }

  return { apiKey: process.env.SHOPIFY_API_KEY || "", reconciliation };
};

// Only run reconciliation once when the app first loads.
// Without this, it would re-run every time the user navigates between pages.
export const shouldRevalidate = () => false;

export default function App() {
  const { apiKey } = useLoaderData();

  return (
    <AppProvider isEmbeddedApp apiKey={apiKey}>
      <NavMenu>
        <Link to="/app" rel="home">
          SEO Dashboard
        </Link>
        <Link to="/app/products">Products</Link>
        <Link to="/app/seo-guidelines">SEO Guidelines</Link>
      </NavMenu>
      <Outlet />
    </AppProvider>
  );
}

// Shopify requires Remix to catch thrown responses so its headers are preserved.
export function ErrorBoundary() {
  return boundary.error(useRouteError());
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
