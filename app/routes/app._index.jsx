import { useLoaderData, useRouteLoaderData, Link } from "@remix-run/react";
import {
  Page,
  Card,
  Text,
  BlockStack,
  InlineStack,
  InlineGrid,
  Badge,
  Button,
  Banner,
  useBreakpoints,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import { SCORE_THRESHOLDS } from "../constants/seo";
import { getScoreTone } from "../utils/seo-helpers";

// ─── LOADER ─────────────────────────────────────────────────────────
export const loader = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  const shopDomain = session.shop;

  const products = await prisma.product.findMany({
    where: { shopDomain },
  });

  const totalProducts = products.length;
  const avgScore =
    totalProducts > 0
      ? Math.round(
        products.reduce((sum, p) => sum + p.seoScore, 0) / totalProducts,
      )
      : 0;
  const missingMeta = products.filter(
    (p) => !p.seoDescription || p.seoDescription.trim() === "",
  ).length;
  const lowScore = products.filter((p) => p.seoScore < SCORE_THRESHOLDS.FAIR).length;
  const goodScore = products.filter((p) => p.seoScore >= SCORE_THRESHOLDS.GOOD).length;

  return {
    summary: { totalProducts, avgScore, missingMeta, lowScore, goodScore },
  };
};

// ─── COMPONENT ──────────────────────────────────────────────────────
export default function SeoDashboard() {
  const { summary } = useLoaderData();
  const { reconciliation } = useRouteLoaderData("routes/app") || {};
  const { smUp } = useBreakpoints();

  return (
    <Page>
      <TitleBar title="SEO Meta Optimizer Lite" />
      <BlockStack gap="500">
        {/* Reconciliation banners */}
        {reconciliation.deletedCount > 0 && (
          <Banner
            title={`${reconciliation.deletedCount} product${reconciliation.deletedCount === 1 ? " has" : "s have"} been removed from your Shopify store`}
            tone="info"
            onDismiss={() => { }}
          >
            <p>
              {reconciliation.deletedCount === 1
                ? "This product was"
                : "These products were"}{" "}
              automatically cleaned up from our database to keep everything in sync.
            </p>
          </Banner>
        )}
        {reconciliation.newCount > 0 && (
          <Banner
            title={`${reconciliation.newCount} new product${reconciliation.newCount === 1 ? "" : "s"} found in your Shopify store`}
            tone="warning"
            action={{
              content: "Go to Products & Sync",
              url: "/app/products",
            }}
            onDismiss={() => { }}
          >
            <p>
              {reconciliation.newCount === 1
                ? "A new product was"
                : `${reconciliation.newCount} new products were`}{" "}
              added to your store. Head to the Products page and sync to run an SEO audit.
            </p>
          </Banner>
        )}
        {/* ─── Welcome Card ─── */}
        <Card>
          <BlockStack gap="300">
            <Text as="h2" variant="headingLg">
              👋 Welcome to SEO Meta Optimizer
            </Text>
            <Text as="p" variant="bodyMd">
              Monitor and improve your store's product SEO. Use the dashboard
              below to see your overall performance, then head to the Products
              page to review and edit individual products.
            </Text>
            <InlineStack gap="300">
              <Link to="/app/products" style={{ textDecoration: "none" }}>
                <Button variant="primary">View All Products</Button>
              </Link>
              <Link to="/app/seo-guidelines" style={{ textDecoration: "none" }}>
                <Button>SEO Guidelines</Button>
              </Link>
            </InlineStack>
          </BlockStack>
        </Card>

        {/* ─── Analytics Summary Cards ─── */}
        <Text as="h2" variant="headingMd">
          📊 SEO Overview
        </Text>

        <InlineGrid columns={smUp ? 4 : 2} gap="400">
          <Card>
            <BlockStack gap="200">
              <Text as="h3" variant="headingSm" tone="subdued">
                Total Products
              </Text>
              <Text as="p" variant="headingXl">
                {summary.totalProducts}
              </Text>
            </BlockStack>
          </Card>
          <Card>
            <BlockStack gap="200">
              <Text as="h3" variant="headingSm" tone="subdued">
                Avg SEO Score
              </Text>
              <Text
                as="p"
                variant="headingXl"
                tone={getScoreTone(summary.avgScore)}
              >
                {summary.avgScore}/100
              </Text>
            </BlockStack>
          </Card>
          <Card>
            <BlockStack gap="200">
              <Text as="h3" variant="headingSm" tone="subdued">
                Missing Meta
              </Text>
              <Text
                as="p"
                variant="headingXl"
                tone={summary.missingMeta > 0 ? "critical" : "success"}
              >
                {summary.missingMeta}
              </Text>
            </BlockStack>
          </Card>
          <Card>
            <BlockStack gap="200">
              <Text as="h3" variant="headingSm" tone="subdued">
                Low Score (&lt;60)
              </Text>
              <Text
                as="p"
                variant="headingXl"
                tone={summary.lowScore > 0 ? "critical" : "success"}
              >
                {summary.lowScore}
              </Text>
            </BlockStack>
          </Card>
        </InlineGrid>

        {/* ─── Score Distribution ─── */}
        <InlineGrid columns={smUp ? 3 : 1} gap="400">
          <Card>
            <BlockStack gap="200">
              <InlineStack gap="200" blockAlign="center">
                <Badge tone="success">Good</Badge>
                <Text as="span" variant="bodySm" tone="subdued">
                  80–100 score
                </Text>
              </InlineStack>
              <Text as="p" variant="headingLg">
                {summary.goodScore} products
              </Text>
            </BlockStack>
          </Card>
          <Card>
            <BlockStack gap="200">
              <InlineStack gap="200" blockAlign="center">
                <Badge tone="warning">Fair</Badge>
                <Text as="span" variant="bodySm" tone="subdued">
                  60–79 score
                </Text>
              </InlineStack>
              <Text as="p" variant="headingLg">
                {summary.totalProducts -
                  summary.goodScore -
                  summary.lowScore}{" "}
                products
              </Text>
            </BlockStack>
          </Card>
          <Card>
            <BlockStack gap="200">
              <InlineStack gap="200" blockAlign="center">
                <Badge tone="critical">Poor</Badge>
                <Text as="span" variant="bodySm" tone="subdued">
                  Below 60 score
                </Text>
              </InlineStack>
              <Text as="p" variant="headingLg">
                {summary.lowScore} products
              </Text>
            </BlockStack>
          </Card>
        </InlineGrid>

        {/* ─── Quick Actions ─── */}
        {summary.totalProducts === 0 && (
          <Card>
            <BlockStack gap="300" inlineAlign="center">
              <Text as="p" variant="bodyMd" alignment="center">
                No products synced yet. Head to the Products page to sync your
                catalog.
              </Text>
              <Link to="/app/products" style={{ textDecoration: "none" }}>
                <Button variant="primary">Go to Products</Button>
              </Link>
            </BlockStack>
          </Card>
        )}
      </BlockStack>
    </Page>
  );
}
