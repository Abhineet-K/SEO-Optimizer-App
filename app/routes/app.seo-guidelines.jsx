import {
    Page,
    Layout,
    Card,
    Text,
    BlockStack,
    List,
    InlineStack,
    Badge,
    Divider,
    Box,
    Banner,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
    await authenticate.admin(request);
    return null;
};

export default function SeoGuidelines() {
    return (
        <Page>
            <TitleBar title="SEO Guidelines" />
            <BlockStack gap="500">
                {/* Hero Banner */}
                <Banner title="Optimize your products for search engines" tone="info">
                    <p>
                        Follow these guidelines to improve your Shopify store's visibility
                        in Google, Bing, and other search engines.
                    </p>
                </Banner>

                <Layout>
                    <Layout.Section>
                        <BlockStack gap="500">
                            {/* ─── Title Optimization ─── */}
                            <Card>
                                <BlockStack gap="400">
                                    <InlineStack align="space-between" blockAlign="center">
                                        <Text as="h2" variant="headingLg">
                                            📝 Title Optimization
                                        </Text>
                                        <Badge tone="info">High Impact</Badge>
                                    </InlineStack>
                                    <Divider />
                                    <Text as="p" variant="bodyMd">
                                        The SEO title (meta title) is one of the most important
                                        on-page SEO factors. It appears as the clickable headline in
                                        search engine results.
                                    </Text>
                                    <BlockStack gap="200">
                                        <Text as="h3" variant="headingSm">
                                            Best Practices
                                        </Text>
                                        <List type="bullet">
                                            <List.Item>
                                                <Text as="span" fontWeight="semibold">
                                                    Length: 30–60 characters
                                                </Text>{" "}
                                                — Google typically displays the first 50–60 characters.
                                                Titles shorter than 30 characters don't use the
                                                available space effectively.
                                            </List.Item>
                                            <List.Item>
                                                <Text as="span" fontWeight="semibold">
                                                    Include primary keyword
                                                </Text>{" "}
                                                — Place your most important keyword near the beginning
                                                of the title.
                                            </List.Item>
                                            <List.Item>
                                                <Text as="span" fontWeight="semibold">
                                                    Be descriptive and unique
                                                </Text>{" "}
                                                — Each product should have a distinct title that
                                                accurately describes the item.
                                            </List.Item>
                                            <List.Item>
                                                <Text as="span" fontWeight="semibold">
                                                    Avoid keyword stuffing
                                                </Text>{" "}
                                                — Write titles for humans first, search engines second.
                                            </List.Item>
                                        </List>
                                    </BlockStack>
                                    <Box
                                        padding="400"
                                        background="bg-surface-secondary"
                                        borderRadius="200"
                                    >
                                        <BlockStack gap="200">
                                            <Text as="p" variant="bodySm" tone="success">
                                                ✅ Good: "Organic Cotton T-Shirt — Soft &amp; Sustainable
                                                Basic Tee"
                                            </Text>
                                            <Text as="p" variant="bodySm" tone="critical">
                                                ❌ Bad: "T-Shirt"
                                            </Text>
                                            <Text as="p" variant="bodySm" tone="critical">
                                                ❌ Bad: "Buy Best Cheap Cotton T-Shirt Online Sale
                                                Discount Free Shipping T-Shirt Store"
                                            </Text>
                                        </BlockStack>
                                    </Box>
                                </BlockStack>
                            </Card>

                            {/* ─── Meta Description ─── */}
                            <Card>
                                <BlockStack gap="400">
                                    <InlineStack align="space-between" blockAlign="center">
                                        <Text as="h2" variant="headingLg">
                                            📋 Meta Description
                                        </Text>
                                        <Badge tone="info">High Impact</Badge>
                                    </InlineStack>
                                    <Divider />
                                    <Text as="p" variant="bodyMd">
                                        The meta description is the snippet of text that appears
                                        below the title in search results. While not a direct
                                        ranking factor, it significantly affects click-through rates.
                                    </Text>
                                    <BlockStack gap="200">
                                        <Text as="h3" variant="headingSm">
                                            Best Practices
                                        </Text>
                                        <List type="bullet">
                                            <List.Item>
                                                <Text as="span" fontWeight="semibold">
                                                    Length: 120–320 characters
                                                </Text>{" "}
                                                — Google typically shows up to 155–160 characters on
                                                desktop. Descriptions under 120 characters may appear
                                                thin.
                                            </List.Item>
                                            <List.Item>
                                                <Text as="span" fontWeight="semibold">
                                                    Include a call-to-action
                                                </Text>{" "}
                                                — Phrases like "Shop now," "Discover," or "Learn more"
                                                can improve click-through rates.
                                            </List.Item>
                                            <List.Item>
                                                <Text as="span" fontWeight="semibold">
                                                    Include the primary keyword
                                                </Text>{" "}
                                                — The first 2–3 words of your product title should
                                                appear naturally in the description.
                                            </List.Item>
                                            <List.Item>
                                                <Text as="span" fontWeight="semibold">
                                                    Never leave it empty
                                                </Text>{" "}
                                                — If you don't set a meta description, Google will
                                                auto-generate one from your page content, which is often
                                                suboptimal.
                                            </List.Item>
                                        </List>
                                    </BlockStack>
                                    <Box
                                        padding="400"
                                        background="bg-surface-secondary"
                                        borderRadius="200"
                                    >
                                        <BlockStack gap="200">
                                            <Text as="p" variant="bodySm" tone="success">
                                                ✅ Good: "Shop our Organic Cotton T-Shirt made from 100%
                                                sustainably sourced cotton. Soft, breathable, and
                                                available in 8 colors. Free shipping on orders over
                                                $50."
                                            </Text>
                                            <Text as="p" variant="bodySm" tone="critical">
                                                ❌ Bad: "Nice shirt for sale."
                                            </Text>
                                        </BlockStack>
                                    </Box>
                                </BlockStack>
                            </Card>

                            {/* ─── Product Handle / URL ─── */}
                            <Card>
                                <BlockStack gap="400">
                                    <InlineStack align="space-between" blockAlign="center">
                                        <Text as="h2" variant="headingLg">
                                            🔗 Product Handle (URL Slug)
                                        </Text>
                                        <Badge tone="attention">Medium Impact</Badge>
                                    </InlineStack>
                                    <Divider />
                                    <Text as="p" variant="bodyMd">
                                        The product handle becomes part of the URL. Clean, readable
                                        URLs are preferred by both search engines and users.
                                    </Text>
                                    <List type="bullet">
                                        <List.Item>
                                            Use lowercase words separated by hyphens
                                        </List.Item>
                                        <List.Item>Keep it short and descriptive</List.Item>
                                        <List.Item>
                                            Include your primary keyword
                                        </List.Item>
                                        <List.Item>
                                            Avoid unnecessary words (a, the, and, or)
                                        </List.Item>
                                    </List>
                                    <Box
                                        padding="400"
                                        background="bg-surface-secondary"
                                        borderRadius="200"
                                    >
                                        <BlockStack gap="200">
                                            <Text as="p" variant="bodySm" tone="success">
                                                ✅ Good: /products/organic-cotton-tshirt
                                            </Text>
                                            <Text as="p" variant="bodySm" tone="critical">
                                                ❌ Bad: /products/product-12345-v2-copy
                                            </Text>
                                        </BlockStack>
                                    </Box>
                                </BlockStack>
                            </Card>

                            {/* ─── Product Description ─── */}
                            <Card>
                                <BlockStack gap="400">
                                    <InlineStack align="space-between" blockAlign="center">
                                        <Text as="h2" variant="headingLg">
                                            📄 Product Description
                                        </Text>
                                        <Badge tone="attention">Medium Impact</Badge>
                                    </InlineStack>
                                    <Divider />
                                    <Text as="p" variant="bodyMd">
                                        The product description HTML provides context to search
                                        engines about what your product is and who it's for.
                                    </Text>
                                    <List type="bullet">
                                        <List.Item>
                                            Write at least 150–300 words of unique content
                                        </List.Item>
                                        <List.Item>
                                            Use headings (H2, H3) to structure the content
                                        </List.Item>
                                        <List.Item>
                                            Include relevant keywords naturally
                                        </List.Item>
                                        <List.Item>
                                            Add bullet points for features and specifications
                                        </List.Item>
                                        <List.Item>
                                            <Text as="span" fontWeight="semibold">
                                                Never copy descriptions
                                            </Text>{" "}
                                            from manufacturers — duplicate content hurts SEO
                                        </List.Item>
                                    </List>
                                </BlockStack>
                            </Card>

                            {/* ─── Image Alt Text ─── */}
                            <Card>
                                <BlockStack gap="400">
                                    <InlineStack align="space-between" blockAlign="center">
                                        <Text as="h2" variant="headingLg">
                                            🖼️ Image Alt Text
                                        </Text>
                                        <Badge tone="attention">Medium Impact</Badge>
                                    </InlineStack>
                                    <Divider />
                                    <Text as="p" variant="bodyMd">
                                        Alt text helps search engines understand your product images
                                        and improves accessibility. It also enables your products to
                                        appear in Google Image search.
                                    </Text>
                                    <List type="bullet">
                                        <List.Item>
                                            Describe the image accurately in 5–15 words
                                        </List.Item>
                                        <List.Item>
                                            Include the product name and key attributes (color, size)
                                        </List.Item>
                                        <List.Item>Don't start with "Image of" or "Photo of"</List.Item>
                                        <List.Item>
                                            Every product image should have alt text
                                        </List.Item>
                                    </List>
                                    <Box
                                        padding="400"
                                        background="bg-surface-secondary"
                                        borderRadius="200"
                                    >
                                        <BlockStack gap="200">
                                            <Text as="p" variant="bodySm" tone="success">
                                                ✅ Good: "Navy blue organic cotton t-shirt front view"
                                            </Text>
                                            <Text as="p" variant="bodySm" tone="critical">
                                                ❌ Bad: "IMG_4592.jpg"
                                            </Text>
                                        </BlockStack>
                                    </Box>
                                </BlockStack>
                            </Card>
                        </BlockStack>
                    </Layout.Section>

                    {/* ─── Sidebar: Scoring Reference ─── */}
                    <Layout.Section variant="oneThird">
                        <BlockStack gap="500">

                            <Card>
                                <BlockStack gap="300">
                                    <Text as="h2" variant="headingMd">
                                        🎯 Score Ranges
                                    </Text>
                                    <Divider />
                                    <BlockStack gap="200">
                                        <InlineStack gap="200" blockAlign="center">
                                            <Badge tone="success">80–100</Badge>
                                            <Text as="span" variant="bodySm">
                                                Great — well optimized
                                            </Text>
                                        </InlineStack>
                                        <InlineStack gap="200" blockAlign="center">
                                            <Badge tone="warning">60–79</Badge>
                                            <Text as="span" variant="bodySm">
                                                Fair — needs improvement
                                            </Text>
                                        </InlineStack>
                                        <InlineStack gap="200" blockAlign="center">
                                            <Badge tone="critical">0–59</Badge>
                                            <Text as="span" variant="bodySm">
                                                Poor — requires attention
                                            </Text>
                                        </InlineStack>
                                    </BlockStack>
                                </BlockStack>
                            </Card>

                            <Card>
                                <BlockStack gap="300">
                                    <Text as="h2" variant="headingMd">
                                        📊 How We Score
                                    </Text>
                                    <Divider />
                                    <Text as="p" variant="bodySm">
                                        Each product starts at <strong>100 points</strong>.
                                        Deductions are applied for each issue found:
                                    </Text>
                                    <BlockStack gap="200">
                                        <InlineStack align="space-between">
                                            <Badge tone="warning">Title Too Short</Badge>
                                            <Text as="span" variant="bodySm">
                                                -15 pts
                                            </Text>
                                        </InlineStack>
                                        <InlineStack align="space-between">
                                            <Badge tone="attention">Title Too Long</Badge>
                                            <Text as="span" variant="bodySm">
                                                -10 pts
                                            </Text>
                                        </InlineStack>
                                        <InlineStack align="space-between">
                                            <Badge tone="critical">Meta Missing</Badge>
                                            <Text as="span" variant="bodySm">
                                                -30 pts
                                            </Text>
                                        </InlineStack>
                                        <InlineStack align="space-between">
                                            <Badge tone="warning">Meta Too Short</Badge>
                                            <Text as="span" variant="bodySm">
                                                -20 pts
                                            </Text>
                                        </InlineStack>
                                        <InlineStack align="space-between">
                                            <Badge tone="info">Keyword Missing</Badge>
                                            <Text as="span" variant="bodySm">
                                                -25 pts
                                            </Text>
                                        </InlineStack>
                                    </BlockStack>
                                </BlockStack>
                            </Card>

                            <Card>
                                <BlockStack gap="300">
                                    <Text as="h2" variant="headingMd">
                                        Need Help! Get in Touch with Experts
                                    </Text>
                                    <Divider />
                                    <Text as="p" variant="bodySm">
                                        Need help optimizing your store's SEO? Our team of
                                        e-commerce SEO specialists can help you rank higher
                                        and drive more organic traffic.
                                    </Text>
                                    <List type="bullet">
                                        <List.Item>
                                            Personalized SEO audit for your store
                                        </List.Item>
                                        <List.Item>
                                            Keyword research &amp; content strategy
                                        </List.Item>
                                        <List.Item>
                                            Technical SEO &amp; site speed optimization
                                        </List.Item>
                                        <List.Item>
                                            Ongoing SEO monitoring &amp; reporting
                                        </List.Item>
                                    </List>
                                    <Box paddingBlockStart="200">
                                        <a
                                            href="mailto:support@seo-optimizer.app"
                                            style={{ textDecoration: "none" }}
                                        >
                                            <button
                                                style={{
                                                    width: "100%",
                                                    padding: "10px 16px",
                                                    backgroundColor: "#008060",
                                                    color: "#fff",
                                                    border: "none",
                                                    borderRadius: "8px",
                                                    cursor: "pointer",
                                                    fontWeight: 600,
                                                    fontSize: "14px",
                                                }}
                                            >
                                                Contact Our SEO Experts
                                            </button>
                                        </a>
                                    </Box>
                                </BlockStack>
                            </Card>

                            <Card>
                                <BlockStack gap="300">
                                    <Text as="h2" variant="headingMd">
                                        🔗 Useful Resources
                                    </Text>
                                    <Divider />
                                    <List type="bullet">
                                        <List.Item>
                                            <a
                                                href="https://developers.google.com/search/docs/fundamentals/seo-starter-guide"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                Google SEO Starter Guide
                                            </a>
                                        </List.Item>
                                        <List.Item>
                                            <a
                                                href="https://help.shopify.com/en/manual/promoting-marketing/seo"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                Shopify SEO Guide
                                            </a>
                                        </List.Item>
                                        <List.Item>
                                            <a
                                                href="https://moz.com/beginners-guide-to-seo"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                Moz Beginner's Guide to SEO
                                            </a>
                                        </List.Item>
                                        <List.Item>
                                            <a
                                                href="https://schema.org/Product"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                Schema.org Product Markup
                                            </a>
                                        </List.Item>
                                    </List>
                                </BlockStack>
                            </Card>
                        </BlockStack>
                    </Layout.Section>
                </Layout>
            </BlockStack>
        </Page>
    );
}
