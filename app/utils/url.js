/**
 * URL builder for the products page.
 * Pure function — no React dependency.
 */

/**
 * Build a URL for the products list page with query params.
 * Only includes params that differ from defaults.
 *
 * @param {Object} options
 * @param {number}  [options.page=1]
 * @param {string}  [options.sortField="seoScore"]
 * @param {string}  [options.sortDir="asc"]
 * @param {string[]} [options.issues=[]]
 * @param {string}  [options.q=""]
 * @returns {string}
 */
export function buildProductsUrl({
    page = 1,
    sortField = "seoScore",
    sortDir = "asc",
    issues = [],
    q = "",
} = {}) {
    const params = new URLSearchParams();

    if (page > 1) params.set("page", page.toString());
    if (sortField !== "seoScore") params.set("sort", sortField);
    if (sortDir !== "asc") params.set("dir", sortDir);
    if (issues.length > 0) params.set("issues", issues.join(","));
    if (q) params.set("q", q);

    const qs = params.toString();
    return `/app/products${qs ? `?${qs}` : ""}`;
}
