/**
 * SeoAuditModal — Full pass/fail audit of all SEO criteria for a product.
 */

import {
    Modal,
    BlockStack,
    InlineStack,
    Badge,
    Box,
    Text,
    Divider,
} from "@shopify/polaris";
import { getScoreTone, getIssueTone, buildAuditChecks } from "../../utils/seo-helpers";

/**
 * @param {{
 *   product: Object | null,
 *   onClose: () => void,
 * }} props
 */
export function SeoAuditModal({ product, onClose }) {
    if (!product) return null;

    const issues = product.issues || [];
    const checks = buildAuditChecks(product);
    const failedChecks = checks.filter((c) => issues.includes(c.id));
    const passedChecks = checks.filter((c) => !issues.includes(c.id));

    const sTitle = product.seoTitle || product.title || "";
    const sMeta = product.seoDescription || "";

    return (
        <Modal
            open={Boolean(product)}
            onClose={onClose}
            title={`SEO Audit — ${product.title}`}
            secondaryActions={[
                {
                    content: "Close",
                    onAction: onClose,
                },
            ]}
        >
            <Modal.Section>
                <BlockStack gap="400">
                    {/* Score summary */}
                    <InlineStack gap="200" blockAlign="center">
                        <Text as="span" variant="headingSm">
                            Score:
                        </Text>
                        <Badge tone={getScoreTone(product.seoScore)} size="large">
                            {product.seoScore}/100
                        </Badge>
                    </InlineStack>

                    <Divider />

                    {/* Product SEO fields */}
                    <BlockStack gap="200">
                        <Text as="p" variant="bodySm" tone="subdued">
                            <Text as="span" fontWeight="semibold">
                                SEO Title:{" "}
                            </Text>
                            {sTitle || "—"}
                        </Text>
                        <Text as="p" variant="bodySm" tone="subdued">
                            <Text as="span" fontWeight="semibold">
                                Meta Description:{" "}
                            </Text>
                            {sMeta || "—"}
                        </Text>
                    </BlockStack>

                    <Divider />

                    {/* Failed checks */}
                    {failedChecks.length > 0 && (
                        <BlockStack gap="300">
                            <Text as="h3" variant="headingSm" tone="critical">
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
                            <Text as="h3" variant="headingSm" tone="success">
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
