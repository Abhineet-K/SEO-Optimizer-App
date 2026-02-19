import { useState, useCallback, useEffect } from "react";
import { useLoaderData, useFetcher, useNavigation, useNavigate, useRouteLoaderData, Link } from "@remix-run/react";
import {
    Page,
    Card,
    Text,
    Button,
    BlockStack,
    InlineStack,
    Banner,
    Box,
    Pagination,
    Spinner,
} from "@shopify/polaris";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import { syncProducts } from "../services/product-sync.server";
import { getFilteredProducts } from "../services/product-queries.server";
import { updateProductSeo } from "../services/product-mutations.server";
import { SORTABLE_COLUMNS } from "../constants/seo";
import { buildProductsUrl } from "../utils/url";
import { ProductTable } from "../components/products/ProductTable";
import { ProductFilters } from "../components/products/ProductFilters";
import { SeoEditModal } from "../components/products/SeoEditModal";
import { SeoAuditModal } from "../components/products/SeoAuditModal";
import { ProductDetailModal } from "../components/products/ProductDetailModal";

// --- Data loading ---
export const loader = async ({ request }) => {
    const { session } = await authenticate.admin(request);
    const url = new URL(request.url);

    const data = await getFilteredProducts(session.shop, {
        page: Math.max(1, parseInt(url.searchParams.get("page") || "1", 10)),
        sortField: url.searchParams.get("sort") || "seoScore",
        sortDir: url.searchParams.get("dir") || "asc",
        searchQuery: (url.searchParams.get("q") || "").trim(),
        selectedIssues: (url.searchParams.get("issues") || "")
            .split(",")
            .filter(Boolean),
    });

    // Were any products auto-synced via webhooks recently? (last 5 min)
    const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000);
    const recentWebhookEvents = await prisma.webhookEvent.findMany({
        where: {
            shopDomain: session.shop,
            topic: "PRODUCTS_UPDATE",
            processedAt: { gte: fiveMinAgo },
        },
        orderBy: { processedAt: "desc" },
        take: 10,
    });

    // Grab the titles of recently synced products so we can show them in a banner
    let recentSyncedProducts = [];
    if (recentWebhookEvents.length > 0) {
        recentSyncedProducts = await prisma.product.findMany({
            where: {
                shopDomain: session.shop,
                lastSyncedAt: { gte: fiveMinAgo },
            },
            select: { title: true },
            take: 10,
        });
    }

    return {
        ...data,
        shopDomain: session.shop,
        recentSyncedProducts: recentSyncedProducts.map((p) => p.title),
    };
};

// --- Form actions (sync + SEO updates) ---
export const action = async ({ request }) => {
    const { admin, session } = await authenticate.admin(request);
    const formData = await request.formData();
    const intent = formData.get("intent");

    if (intent === "sync") {
        try {
            const result = await syncProducts(admin, session.shop);
            return { ok: true, intent: "sync", synced: result.synced };
        } catch (error) {
            console.error("Sync error:", error);
            return { ok: false, intent: "sync", error: error.message };
        }
    }

    if (intent === "updateSeo") {
        return updateProductSeo(admin, {
            productId: formData.get("productId"),
            seoTitle: formData.get("seoTitle") || "",
            seoDescription: formData.get("seoDescription") || "",
        });
    }

    return { ok: false, error: "Unknown intent" };
};

// --- Page component ---
export default function ProductsPage() {
    const { products, pagination, filters, shopDomain, recentSyncedProducts } =
        useLoaderData();
    const { reconciliation } = useRouteLoaderData("routes/app") || {};
    const fetcher = useFetcher();
    const navigation = useNavigation();
    const navigate = useNavigate();

    // Which modals are open and what data they're editing
    const [editingProduct, setEditingProduct] = useState(null);
    const [seoTitle, setSeoTitle] = useState("");
    const [seoDescription, setSeoDescription] = useState("");
    const [issuesModalProduct, setIssuesModalProduct] = useState(null);
    const [detailProduct, setDetailProduct] = useState(null);

    // Computed values based on what the fetcher is currently doing
    const updatingProductId = fetcher.formData?.get("productId") || null;
    const isSyncing =
        fetcher.state !== "idle" && fetcher.formData?.get("intent") === "sync";
    const isSaving =
        fetcher.state !== "idle" &&
        fetcher.formData?.get("intent") === "updateSeo";
    const isPageLoading =
        navigation.state === "loading" &&
        navigation.location?.pathname === "/app/products";
    const actionData = fetcher.data;
    const hasActiveFilters =
        (filters.selectedIssues?.length || 0) > 0 ||
        (filters.searchQuery?.length || 0) > 0;

    // Let the user dismiss the reconciliation and webhook banners
    const [dismissedReconcile, setDismissedReconcile] = useState(false);
    const showReconcileBanner =
        !dismissedReconcile &&
        (reconciliation.deletedCount > 0 || reconciliation.newCount > 0);

    // Webhook sync banner dismissal
    const [dismissedWebhookSync, setDismissedWebhookSync] = useState(false);
    const showWebhookBanner =
        !dismissedWebhookSync && recentSyncedProducts.length > 0;

    // Local UI state for filters, sorting, and search
    const [selectedIssues, setSelectedIssues] = useState(
        filters.selectedIssues || [],
    );
    const [sortField, setSortField] = useState(filters.sortField || "seoScore");
    const [sortDir, setSortDir] = useState(filters.sortDir || "asc");
    const [queryValue, setQueryValue] = useState(filters.searchQuery || "");

    // Builds a URL with current filter/sort state, letting you override specific parts
    const buildUrl = useCallback(
        (overrides = {}) =>
            buildProductsUrl({
                page: overrides.page ?? pagination.currentPage,
                sortField: overrides.sortField ?? sortField,
                sortDir: overrides.sortDir ?? sortDir,
                issues: overrides.issues ?? selectedIssues,
                q: overrides.q ?? queryValue,
            }),
        [pagination.currentPage, sortField, sortDir, selectedIssues, queryValue],
    );

    // Event handlers
    const handleSync = useCallback(() => {
        fetcher.submit({ intent: "sync" }, { method: "POST" });
    }, [fetcher]);

    const handleEditOpen = useCallback((product) => {
        setEditingProduct(product);
        setSeoTitle(product.seoTitle || "");
        setSeoDescription(product.seoDescription || "");
    }, []);

    const handleEditClose = useCallback(() => {
        setEditingProduct(null);
        setSeoTitle("");
        setSeoDescription("");
    }, []);

    const handleSave = useCallback(() => {
        if (!editingProduct) return;
        fetcher.submit(
            {
                intent: "updateSeo",
                productId: editingProduct.id,
                seoTitle,
                seoDescription,
            },
            { method: "POST" },
        );
        setEditingProduct(null);
        setSeoTitle("");
        setSeoDescription("");
    }, [editingProduct, seoTitle, seoDescription, fetcher]);

    const handleIssueFilterChange = useCallback(
        (value) => {
            setSelectedIssues(value);
            navigate(buildUrl({ issues: value, page: 1 }));
        },
        [buildUrl, navigate],
    );

    const handleIssueFilterRemove = useCallback(() => {
        setSelectedIssues([]);
        navigate(buildUrl({ issues: [], page: 1 }));
    }, [buildUrl, navigate]);

    const handleSortChange = useCallback(
        (headingIndex, direction) => {
            const field = SORTABLE_COLUMNS[headingIndex] || "seoScore";
            const newDir = direction === "ascending" ? "asc" : "desc";
            setSortField(field);
            setSortDir(newDir);
            navigate(
                buildUrl({ sortField: field, sortDir: newDir, page: 1 }),
            );
        },
        [buildUrl, navigate],
    );

    const handleSearchChange = useCallback((value) => {
        setQueryValue(value);
    }, []);

    const handleSearchClear = useCallback(() => {
        setQueryValue("");
        navigate(buildUrl({ q: "", page: 1 }));
    }, [buildUrl, navigate]);

    // Wait 400ms after the user stops typing before actually searching
    useEffect(() => {
        if (queryValue === (filters.searchQuery || "")) return;
        const timer = setTimeout(() => {
            navigate(buildUrl({ q: queryValue, page: 1 }));
        }, 400);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [queryValue]);

    const handleFiltersClearAll = useCallback(() => {
        setSelectedIssues([]);
        setQueryValue("");
        navigate("/app/products");
    }, [navigate]);

    // --- Render ---
    return (
        <Page
            fullWidth
            title="Products"
            subtitle={`${pagination.totalProducts} products · Page ${pagination.currentPage} of ${pagination.totalPages}`}
            primaryAction={{
                content: isSyncing ? "Syncing..." : "Sync Products",
                onAction: handleSync,
                loading: isSyncing,
            }}
        >
            <BlockStack gap="400">
                {/* Action result banners */}
                {actionData?.ok === true && actionData.intent === "sync" && (
                    <Banner
                        title={`Successfully synced ${actionData.synced} products`}
                        tone="success"
                        onDismiss={() => { }}
                    />
                )}
                {actionData?.ok === true &&
                    actionData.intent === "updateSeo" && (
                        <Banner
                            title="SEO fields updated successfully"
                            tone="success"
                            onDismiss={() => { }}
                        />
                    )}
                {actionData?.ok === false && (
                    <Banner
                        title="Error"
                        tone="critical"
                        onDismiss={() => { }}
                    >
                        <p>{actionData.error}</p>
                    </Banner>
                )}

                {/* Reconciliation banners */}
                {showReconcileBanner && reconciliation.deletedCount > 0 && (
                    <Banner
                        title={`${reconciliation.deletedCount} product${reconciliation.deletedCount === 1 ? " has" : "s have"} been removed from your Shopify store`}
                        tone="info"
                        onDismiss={() => setDismissedReconcile(true)}
                    >
                        <p>
                            {reconciliation.deletedCount === 1
                                ? "This product was"
                                : "These products were"}{" "}
                            automatically cleaned up from our database to keep
                            everything in sync.
                        </p>
                    </Banner>
                )}
                {showReconcileBanner && reconciliation.newCount > 0 && (
                    <Banner
                        title={`${reconciliation.newCount} new product${reconciliation.newCount === 1 ? "" : "s"} found in your Shopify store`}
                        tone="warning"
                        action={{
                            content: "Run SEO Audit",
                            onAction: handleSync,
                            loading: isSyncing,
                        }}
                        onDismiss={() => setDismissedReconcile(true)}
                    >
                        <p>
                            {reconciliation.newCount === 1
                                ? "A new product was"
                                : `${reconciliation.newCount} new products were`}{" "}
                            added to your store. Sync now to run an SEO audit
                            on {reconciliation.newCount === 1 ? "it" : "them"}.
                        </p>
                    </Banner>
                )}

                {/* Webhook auto-sync banner */}
                {showWebhookBanner && (
                    <Banner
                        title={`${recentSyncedProducts.length} product${recentSyncedProducts.length === 1 ? " was" : "s were"} auto-synced via Shopify`}
                        tone="info"
                        onDismiss={() => setDismissedWebhookSync(true)}
                    >
                        <p>
                            {recentSyncedProducts.slice(0, 5).join(", ")}
                            {recentSyncedProducts.length > 5 &&
                                ` and ${recentSyncedProducts.length - 5} more`}
                            {recentSyncedProducts.length === 1
                                ? " was"
                                : " were"}{" "}
                            automatically updated and rescored.
                        </p>
                    </Banner>
                )}

                {/* Product table card: filters + table + pagination */}
                <Card padding="0">
                    <ProductFilters
                        queryValue={queryValue}
                        selectedIssues={selectedIssues}
                        onSearchChange={handleSearchChange}
                        onSearchClear={handleSearchClear}
                        onIssueFilterChange={handleIssueFilterChange}
                        onIssueFilterRemove={handleIssueFilterRemove}
                        onClearAll={handleFiltersClearAll}
                    />

                    {/* Loading overlay */}
                    {isPageLoading && (
                        <Box padding="600">
                            <InlineStack align="center" gap="200">
                                <Spinner size="small" />
                                <Text
                                    as="span"
                                    variant="bodySm"
                                    tone="subdued"
                                >
                                    Loading products...
                                </Text>
                            </InlineStack>
                        </Box>
                    )}

                    {/* Empty state */}
                    {!isPageLoading && products.length === 0 && (
                        <Box padding="600">
                            <BlockStack gap="300" inlineAlign="center">
                                <Text
                                    as="p"
                                    variant="bodyMd"
                                    alignment="center"
                                >
                                    {hasActiveFilters
                                        ? "No products match your search or filters."
                                        : "No products synced yet. Click Sync Products to get started."}
                                </Text>
                                {hasActiveFilters ? (
                                    <Button onClick={handleFiltersClearAll}>
                                        Clear All
                                    </Button>
                                ) : (
                                    <Button
                                        onClick={handleSync}
                                        loading={isSyncing}
                                    >
                                        Sync Products
                                    </Button>
                                )}
                            </BlockStack>
                        </Box>
                    )}

                    {/* Product table */}
                    {!isPageLoading && products.length > 0 && (
                        <ProductTable
                            products={products}
                            sortField={sortField}
                            sortDir={sortDir}
                            onSortChange={handleSortChange}
                            onEditOpen={handleEditOpen}
                            onDetailsOpen={setDetailProduct}
                            onIssuesOpen={setIssuesModalProduct}
                            shopDomain={shopDomain}
                            syncStatus={{
                                isSaving,
                                isSyncing,
                                updatingProductId,
                            }}
                        />
                    )}

                    {/* Pagination */}
                    {pagination.totalPages > 1 && (
                        <Box
                            padding="400"
                            borderBlockStartWidth="025"
                            borderColor="border"
                        >
                            <InlineStack align="center">
                                <Pagination
                                    hasPrevious={pagination.hasPrev}
                                    hasNext={pagination.hasNext}
                                    onPrevious={() =>
                                        navigate(
                                            buildUrl({
                                                page:
                                                    pagination.currentPage - 1,
                                            }),
                                        )
                                    }
                                    onNext={() =>
                                        navigate(
                                            buildUrl({
                                                page:
                                                    pagination.currentPage + 1,
                                            }),
                                        )
                                    }
                                />
                            </InlineStack>

                            {/* Hidden prefetch links for adjacent pages */}
                            <div style={{ display: "none" }} aria-hidden="true">
                                {pagination.hasPrev && (
                                    <Link
                                        to={buildUrl({ page: pagination.currentPage - 1 })}
                                        prefetch="render"
                                        tabIndex={-1}
                                    >
                                        prev
                                    </Link>
                                )}
                                {pagination.hasNext && (
                                    <Link
                                        to={buildUrl({ page: pagination.currentPage + 1 })}
                                        prefetch="render"
                                        tabIndex={-1}
                                    >
                                        next
                                    </Link>
                                )}
                            </div>
                        </Box>
                    )}
                </Card>

                {/* ─── Edit Modal ─── */}
                <SeoEditModal
                    product={editingProduct}
                    seoTitle={seoTitle}
                    seoDescription={seoDescription}
                    onSeoTitleChange={setSeoTitle}
                    onSeoDescriptionChange={setSeoDescription}
                    onSave={handleSave}
                    onClose={handleEditClose}
                    isSaving={isSaving}
                />
            </BlockStack>

            {/* ─── SEO Audit Modal ─── */}
            <SeoAuditModal
                product={issuesModalProduct}
                onClose={() => setIssuesModalProduct(null)}
            />

            {/* ─── Product Detail Modal ─── */}
            <ProductDetailModal
                product={detailProduct}
                shopDomain={shopDomain}
                onClose={() => setDetailProduct(null)}
            />
        </Page>
    );
}
