// Display helpers for SEO data. These are pure functions with no React
// dependencies, so they work on both the server and the client.

import { SCORE_THRESHOLDS } from "../constants/seo";

// Picks a Polaris color tone based on how good the score is.
// Green for 80+, yellow for 60-79, red for anything lower.
export function getScoreTone(score) {
    if (score >= SCORE_THRESHOLDS.GOOD) return "success";
    if (score >= SCORE_THRESHOLDS.FAIR) return "warning";
    return "critical";
}

// Picks a Polaris color tone for an issue badge.
// Missing stuff is red, short stuff is yellow, long stuff is orange.
export function getIssueTone(issue) {
    if (issue.includes("Missing")) return "critical";
    if (issue.includes("Short")) return "warning";
    if (issue.includes("Long")) return "attention";
    return "info";
}

// Builds the full checklist of SEO audit criteria with live details
// for a specific product. Each check includes what it looks for,
// the current value, and a recommendation if it fails.
export function buildAuditChecks(product) {
    const sTitle = product.seoTitle || product.title || "";
    const sMeta = product.seoDescription || "";
    const keyword = product.title
        ? product.title.trim().split(/\s+/).slice(0, 3).join(" ").toLowerCase()
        : "";

    return [
        {
            id: "Title Too Short",
            label: "Title Length (min 30 chars)",
            detail: `Current: ${sTitle.length} characters`,
            recommendation: "Aim for 30–60 characters for optimal SEO.",
        },
        {
            id: "Title Too Long",
            label: "Title Length (max 60 chars)",
            detail: `Current: ${sTitle.length} characters`,
            recommendation:
                "Keep titles under 60 characters to avoid truncation in search results.",
        },
        {
            id: "Meta Missing",
            label: "Meta Description Present",
            detail: sMeta
                ? `Current: ${sMeta.length} characters`
                : "No meta description set",
            recommendation:
                "Add a compelling meta description to improve click-through rates.",
        },
        {
            id: "Meta Too Short",
            label: "Meta Description Length (min 120 chars)",
            detail: sMeta
                ? `Current: ${sMeta.length} characters`
                : "No meta description set",
            recommendation:
                "Write at least 120 characters for a descriptive meta.",
        },
        {
            id: "Keyword Missing",
            label: "Primary Keyword in Meta Description",
            detail: `Keyword: "${keyword}"`,
            recommendation:
                "Include the primary keyword in the meta description for relevance.",
        },
    ];
}
