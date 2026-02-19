// Handles all the database queries for the products list page.
// Supports filtering, sorting, searching, and pagination.

import prisma from "../db.server";
import { PAGE_SIZE } from "../constants/seo";

// Fetches products for a shop with all the list page features applied.
// Returns paginated results along with the active filter state.
export async function getFilteredProducts(shopDomain, options = {}) {
    const {
        page = 1,
        sortField = "seoScore",
        sortDir = "asc",
        searchQuery = "",
        selectedIssues = [],
    } = options;

    // Pull all products for this shop, sorted as requested
    let products = await prisma.product.findMany({
        where: { shopDomain },
        orderBy: {
            [sortField === "title" ? "title" : "seoScore"]:
                sortDir === "desc" ? "desc" : "asc",
        },
    });

    // Parse the JSON-encoded issues array so we can filter on it
    products = products.map((p) => ({
        ...p,
        issues: JSON.parse(p.issues || "[]"),
        lastSyncedAt: p.lastSyncedAt.toISOString(),
    }));

    // Search by title or handle
    if (searchQuery) {
        const q = searchQuery.toLowerCase();
        products = products.filter(
            (p) =>
                p.title.toLowerCase().includes(q) ||
                (p.handle && p.handle.toLowerCase().includes(q)),
        );
    }

    // Show only products that have at least one of the selected issues
    if (selectedIssues.length > 0) {
        products = products.filter((p) =>
            p.issues.some((issue) => selectedIssues.includes(issue)),
        );
    }

    // Slice for the current page
    const totalProducts = products.length;
    const totalPages = Math.max(1, Math.ceil(totalProducts / PAGE_SIZE));
    const currentPage = Math.min(Math.max(1, page), totalPages);
    const paginatedProducts = products.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE,
    );

    return {
        products: paginatedProducts,
        pagination: {
            currentPage,
            totalPages,
            totalProducts,
            hasNext: currentPage < totalPages,
            hasPrev: currentPage > 1,
        },
        filters: {
            sortField,
            sortDir,
            selectedIssues,
            searchQuery,
        },
    };
}
