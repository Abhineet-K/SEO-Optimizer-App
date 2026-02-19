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

  // Reconcile once on app load (shouldRevalidate prevents re-runs on navigation)
  let reconciliation = { deletedCount: 0, newCount: 0 };
  try {
    reconciliation = await reconcileProducts(admin, session.shop);
  } catch (error) {
    console.error("Reconciliation error:", error);
  }

  return { apiKey: process.env.SHOPIFY_API_KEY || "", reconciliation };
};

// Prevent parent loader from re-running on client-side navigations.
// Reconciliation only runs on initial load / full page refresh.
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

// Shopify needs Remix to catch some thrown responses, so that their headers are included in the response.
export function ErrorBoundary() {
  return boundary.error(useRouteError());
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
