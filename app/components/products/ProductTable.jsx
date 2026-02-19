import {
    IndexTable,
    Text,
    Badge,
    Button,
    BlockStack,
    InlineStack,
    Spinner,
} from "@shopify/polaris";
import { SORTABLE_COLUMNS } from "../../constants/seo";
import { getScoreTone, getIssueTone } from "../../utils/seo-helpers";

/**
 * @param {{
 *   products: Array,
 *   sortField: string,
 *   sortDir: string,
 *   onSortChange: (headingIndex: number, direction: string) => void,
 *   onEditOpen: (product: Object) => void,
 *   onIssuesOpen: (product: Object) => void,
 *   syncStatus: { isSaving: boolean, isSyncing: boolean, updatingProductId: string | null },
 * }} props
 */
export function ProductTable({
    products,
    sortField,
    sortDir,
    onSortChange,
    onEditOpen,
    onDetailsOpen,
    onIssuesOpen,
    syncStatus,
    shopDomain,
}) {
    const { isSaving, isSyncing, updatingProductId } = syncStatus;
    const sortColumnIndex = SORTABLE_COLUMNS.indexOf(sortField);

    const getSyncIndicator = (product) => {
        if (isSaving && updatingProductId === product.id) {
            return (
                <InlineStack gap="100" blockAlign="center">
                    <Spinner size="small" />
                    <Text variant="bodySm" tone="subdued" as="span">
                        Updating...
                    </Text>
                </InlineStack>
            );
        }
        if (isSyncing) {
            return (
                <InlineStack gap="100" blockAlign="center">
                    <Spinner size="small" />
                    <Text variant="bodySm" tone="subdued" as="span">
                        Syncing...
                    </Text>
                </InlineStack>
            );
        }
        return (
            <Badge tone="success" size="small">
                Synced
            </Badge>
        );
    };

    const rowMarkup = products.map((product, index) => {
        const numericId = product.id.replace("gid://shopify/Product/", "");
        const adminUrl = `https://${shopDomain}/admin/products/${numericId}`;
        return (
            <IndexTable.Row id={product.id} key={product.id} position={index}>
                <IndexTable.Cell>
                    <BlockStack gap="050">
                        <a href={adminUrl} target="_blank" rel="noopener noreferrer" style={{ color: "inherit", textDecoration: "none" }}>
                            <Text variant="bodyMd" fontWeight="bold" as="span">
                                {product.title}
                            </Text>
                        </a>
                    </BlockStack>
                </IndexTable.Cell>
                <IndexTable.Cell>
                    <InlineStack gap="200" blockAlign="center" wrap={false}>
                        <Badge tone={getScoreTone(product.seoScore)}>
                            {product.seoScore}/100
                        </Badge>
                        {getSyncIndicator(product)}
                    </InlineStack>
                </IndexTable.Cell>
                <IndexTable.Cell>
                    <InlineStack gap="100" wrap blockAlign="center">
                        {product.issues.length === 0 ? (
                            <Badge tone="success">All Good</Badge>
                        ) : (
                            <>
                                {product.issues.slice(0, 2).map((issue, i) => (
                                    <Badge key={i} tone={getIssueTone(issue)}>
                                        {issue}
                                    </Badge>
                                ))}
                                {product.issues.length > 2 && (
                                    <Button
                                        variant="plain"
                                        size="slim"
                                        onClick={() => onIssuesOpen(product)}
                                    >
                                        +{product.issues.length - 2} more
                                    </Button>
                                )}
                            </>
                        )}
                    </InlineStack>
                </IndexTable.Cell>
                <IndexTable.Cell>
                    <InlineStack gap="200">
                        <Button size="slim" onClick={() => onDetailsOpen(product)}>
                            View Details
                        </Button>
                        <Button size="slim" variant="primary" onClick={() => onEditOpen(product)}>
                            Edit SEO
                        </Button>
                    </InlineStack>
                </IndexTable.Cell>
            </IndexTable.Row>
        );
    });

    return (
        <IndexTable
            resourceName={{ singular: "product", plural: "products" }}
            itemCount={products.length}
            headings={[
                { title: "Product" },
                { title: "SEO Score" },
                { title: "Issues" },
                { title: "Actions" },
            ]}
            sortable={[true, true, false, false]}
            sortColumnIndex={sortColumnIndex >= 0 ? sortColumnIndex : undefined}
            sortDirection={sortDir === "asc" ? "ascending" : "descending"}
            onSort={onSortChange}
            selectable={false}
        >
            {rowMarkup}
        </IndexTable>
    );
}
