/**
 * SEO-related constants shared across the app.
 */

/** Products per page in the product list */
export const PAGE_SIZE = 25;

/** All possible SEO issue types (must match seo-scoring.server.js output) */
export const ALL_ISSUE_TYPES = [
    "Title Too Short",
    "Title Too Long",
    "Meta Missing",
    "Meta Too Short",
    "Keyword Missing",
];

/** Column keys that support sorting in the product table */
export const SORTABLE_COLUMNS = ["title", "seoScore"];

/** Score thresholds for tone classification */
export const SCORE_THRESHOLDS = {
    GOOD: 80,
    FAIR: 60,
};
