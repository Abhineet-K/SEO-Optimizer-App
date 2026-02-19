/**
 * Product Queries — Server-side loader logic for the products page.
 * Handles fetching, filtering, sorting, searching, and paginating products.
 */

import prisma from "../db.server";
import { PAGE_SIZE } from "../constants/seo";

/**
 * Fetch products for a shop with filtering, sorting, search, and pagination.
 *
 * @param {string} shopDomain
 * @param {{
 *   page?: number,
 *   sortField?: string,
 *   sortDir?: string,
 *   searchQuery?: string,
 *   selectedIssues?: string[],
 * }} options
 * @returns {Promise<{ products: Array, pagination: Object, filters: Object }>}
 */
export async function getFilteredProducts(shopDomain, options = {}) {
    const {
        page = 1,
        sortField = "seoScore",
        sortDir = "asc",
        searchQuery = "",
        selectedIssues = [],
    } = options;

    // Fetch all products for this shop
    let products = await prisma.product.findMany({
        where: { shopDomain },
        orderBy: {
            [sortField === "title" ? "title" : "seoScore"]:
                sortDir === "desc" ? "desc" : "asc",
        },
    });

    // Parse issues for filtering
    products = products.map((p) => ({
        ...p,
        issues: JSON.parse(p.issues || "[]"),
        lastSyncedAt: p.lastSyncedAt.toISOString(),
    }));

    // Apply search filter
    if (searchQuery) {
        const q = searchQuery.toLowerCase();
        products = products.filter(
            (p) =>
                p.title.toLowerCase().includes(q) ||
                (p.handle && p.handle.toLowerCase().includes(q)),
        );
    }

    // Apply issue filter (show products that have ANY of the selected issues)
    if (selectedIssues.length > 0) {
        products = products.filter((p) =>
            p.issues.some((issue) => selectedIssues.includes(issue)),
        );
    }

    // Pagination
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
