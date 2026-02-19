// How many products to show per page in the product list.
export const PAGE_SIZE = 25;

// Every type of SEO issue the scoring engine can flag.
// These need to stay in sync with what seo-scoring.server.js produces.
export const ALL_ISSUE_TYPES = [
    "Title Too Short",
    "Title Too Long",
    "Meta Missing",
    "Meta Too Short",
    "Keyword Missing",
];

// Which columns can be sorted in the product table.
export const SORTABLE_COLUMNS = ["title", "seoScore"];

// Score boundaries for deciding color / tone.
// 80+ is green, 60-79 is yellow, below 60 is red.
export const SCORE_THRESHOLDS = {
    GOOD: 80,
    FAIR: 60,
};
