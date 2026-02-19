/**
 * Pure helper functions for SEO display logic.
 * No React dependencies — these work on both server and client.
 */

import { SCORE_THRESHOLDS } from "../constants/seo";

/**
 * Get Polaris tone for a given SEO score.
 * @param {number} score - 0 to 100
 * @returns {"success" | "warning" | "critical"}
 */
export function getScoreTone(score) {
    if (score >= SCORE_THRESHOLDS.GOOD) return "success";
    if (score >= SCORE_THRESHOLDS.FAIR) return "warning";
    return "critical";
}

/**
 * Get Polaris tone for a given issue type.
 * @param {string} issue
 * @returns {"critical" | "warning" | "attention" | "info"}
 */
export function getIssueTone(issue) {
    if (issue.includes("Missing")) return "critical";
    if (issue.includes("Short")) return "warning";
    if (issue.includes("Long")) return "attention";
    return "info"; // Keyword missing, etc.
}

/**
 * Build the full list of SEO audit checks with dynamic details.
 * Used by the SeoAuditModal to show pass/fail for each criterion.
 *
 * @param {{ title?: string, seoTitle?: string, seoDescription?: string }} product
 * @returns {Array<{ id: string, label: string, detail: string, recommendation: string }>}
 */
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
