/**
 * ProductDetailModal — Full product report showing metadata and SEO audit.
 */

import {
    Modal,
    BlockStack,
    InlineStack,
    Badge,
    Box,
    Text,
    Divider,
    Link,
} from "@shopify/polaris";
import {
    getScoreTone,
    getIssueTone,
    buildAuditChecks,
} from "../../utils/seo-helpers";

/**
 * @param {{
 *   product: Object | null,
 *   shopDomain: string,
 *   onClose: () => void,
 * }} props
 */
export function ProductDetailModal({ product, shopDomain, onClose }) {
    if (!product) return null;

    const numericId = product.id.replace("gid://shopify/Product/", "");
    const adminUrl = `https://${shopDomain}/admin/products/${numericId}`;

    const sTitle = product.seoTitle || product.title || "";
    const sMeta = product.seoDescription || "";
    const issues = product.issues || [];
    const checks = buildAuditChecks(product);
    const failedChecks = checks.filter((c) => issues.includes(c.id));
    const passedChecks = checks.filter((c) => !issues.includes(c.id));

    return (
        <Modal
            open={Boolean(product)}
            onClose={onClose}
            title={`Product Details — ${product.title}`}
            secondaryActions={[{ content: "Close", onAction: onClose }]}
            large
        >
            <Modal.Section>
                <BlockStack gap="400">
                    {/* ── Product Metadata ── */}
                    <Text as="h3" variant="headingSm">
                        📦 Product Info
                    </Text>
                    <Box
                        padding="300"
                        background="bg-surface-secondary"
                        borderRadius="200"
                    >
                        <BlockStack gap="200">
                            <InlineStack gap="200" blockAlign="center">
                                <Text
                                    as="span"
                                    variant="bodySm"
                                    fontWeight="semibold"
                                >
                                    Title:
                                </Text>
                                <Text as="span" variant="bodySm">
                                    {product.title}
                                </Text>
                            </InlineStack>
                            <InlineStack gap="200" blockAlign="center">
                                <Text
                                    as="span"
                                    variant="bodySm"
                                    fontWeight="semibold"
                                >
                                    Handle:
                                </Text>
                                <Text as="span" variant="bodySm" tone="subdued">
                                    /{product.handle}
                                </Text>
                            </InlineStack>
                            <InlineStack gap="200" blockAlign="center">
                                <Text
                                    as="span"
                                    variant="bodySm"
                                    fontWeight="semibold"
                                >
                                    Product ID:
                                </Text>
                                <Text as="span" variant="bodySm" tone="subdued">
                                    {numericId}
                                </Text>
                            </InlineStack>
                            <InlineStack gap="200" blockAlign="center">
                                <Text
                                    as="span"
                                    variant="bodySm"
                                    fontWeight="semibold"
                                >
                                    Status:
                                </Text>
                                <Badge
                                    tone={
                                        product.status === "ACTIVE"
                                            ? "success"
                                            : "info"
                                    }
                                    size="small"
                                >
                                    {product.status || "Unknown"}
                                </Badge>
                            </InlineStack>
                            <InlineStack gap="200" blockAlign="center">
                                <Text
                                    as="span"
                                    variant="bodySm"
                                    fontWeight="semibold"
                                >
                                    Shopify Admin:
                                </Text>
                                <Link url={adminUrl} target="_blank">
                                    Open in Shopify ↗
                                </Link>
                            </InlineStack>
                        </BlockStack>
                    </Box>

                    <Divider />

                    {/* ── SEO Score ── */}
                    <InlineStack gap="200" blockAlign="center">
                        <Text as="h3" variant="headingSm">
                            🎯 SEO Score:
                        </Text>
                        <Badge
                            tone={getScoreTone(product.seoScore)}
                            size="large"
                        >
                            {product.seoScore}/100
                        </Badge>
                    </InlineStack>

                    {/* ── SEO Fields ── */}
                    <Box
                        padding="300"
                        background="bg-surface-secondary"
                        borderRadius="200"
                    >
                        <BlockStack gap="200">
                            <Text as="p" variant="bodySm">
                                <Text as="span" fontWeight="semibold">
                                    SEO Title:{" "}
                                </Text>
                                {sTitle || "— Not set"}
                            </Text>
                            <Text as="p" variant="bodySm" tone="subdued">
                                {sTitle.length} characters
                                {sTitle.length > 0 &&
                                    (sTitle.length < 30
                                        ? " · ⚠️ too short"
                                        : sTitle.length > 60
                                            ? " · ⚠️ too long"
                                            : " · ✅ good length")}
                            </Text>
                            <Divider />
                            <Text as="p" variant="bodySm">
                                <Text as="span" fontWeight="semibold">
                                    Meta Description:{" "}
                                </Text>
                                {sMeta || "— Not set"}
                            </Text>
                            <Text as="p" variant="bodySm" tone="subdued">
                                {sMeta.length} characters
                                {sMeta.length > 0 &&
                                    (sMeta.length < 120
                                        ? " · ⚠️ too short"
                                        : " · ✅ good length")}
                            </Text>
                        </BlockStack>
                    </Box>

                    <Divider />

                    {/* ── Audit Checks ── */}
                    <Text as="h3" variant="headingSm">
                        📋 SEO Audit
                    </Text>

                    {/* Failed checks */}
                    {failedChecks.length > 0 && (
                        <BlockStack gap="300">
                            <Text as="h4" variant="headingSm" tone="critical">
                                ✗ Failed ({failedChecks.length})
                            </Text>
                            {failedChecks.map((check) => (
                                <Box
                                    key={check.id}
                                    padding="200"
                                    background="bg-surface-critical"
                                    borderRadius="200"
                                >
                                    <BlockStack gap="100">
                                        <InlineStack
                                            gap="200"
                                            blockAlign="center"
                                        >
                                            <Badge
                                                tone={getIssueTone(check.id)}
                                            >
                                                {check.id}
                                            </Badge>
                                            <Text
                                                as="span"
                                                variant="bodySm"
                                                fontWeight="semibold"
                                            >
                                                {check.label}
                                            </Text>
                                        </InlineStack>
                                        <Text
                                            as="p"
                                            variant="bodySm"
                                            tone="subdued"
                                        >
                                            {check.detail}
                                        </Text>
                                        <Text
                                            as="p"
                                            variant="bodySm"
                                            tone="subdued"
                                        >
                                            💡 {check.recommendation}
                                        </Text>
                                    </BlockStack>
                                </Box>
                            ))}
                        </BlockStack>
                    )}

                    {/* Passed checks */}
                    {passedChecks.length > 0 && (
                        <BlockStack gap="300">
                            <Text as="h4" variant="headingSm" tone="success">
                                ✓ Passed ({passedChecks.length})
                            </Text>
                            {passedChecks.map((check) => (
                                <Box
                                    key={check.id}
                                    padding="200"
                                    background="bg-surface-success"
                                    borderRadius="200"
                                >
                                    <BlockStack gap="100">
                                        <Text
                                            as="span"
                                            variant="bodySm"
                                            fontWeight="semibold"
                                        >
                                            {check.label}
                                        </Text>
                                        <Text
                                            as="p"
                                            variant="bodySm"
                                            tone="subdued"
                                        >
                                            {check.detail}
                                        </Text>
                                    </BlockStack>
                                </Box>
                            ))}
                        </BlockStack>
                    )}
                </BlockStack>
            </Modal.Section>
        </Modal>
    );
}
