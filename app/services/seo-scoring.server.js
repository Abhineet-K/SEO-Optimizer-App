/**
 * SEO Scoring Service
 * Pure logic module — no side effects, no database access.
 * Analyzes product SEO fields and returns a score (0-100) with issues list.
 */

/**
 * Extract primary keyword from title (first 2-3 words)
 * @param {string} title
 * @returns {string}
 */
export function extractPrimaryKeyword(title) {
    if (!title) return "";
    const words = title.trim().split(/\s+/);
    // Use first 2 words if title has 2+, otherwise use what's available
    const keywordWords = words.slice(0, Math.min(3, words.length));
    return keywordWords.join(" ").toLowerCase();
}

/**
 * Calculate SEO score for a product
 * @param {{ title: string, seoTitle?: string, seoDescription?: string, descriptionHtml?: string }} product
 * @returns {{ score: number, issues: string[] }}
 */
export function calculateSeoScore(product) {
    const issues = [];
    let score = 100;

    const title = product.seoTitle || product.title || "";
    const metaDescription = product.seoDescription || "";

    // Check 1: Title too short
    if (title.length < 30) {
        issues.push("Title Too Short");
        score -= 15;
    }

    // Check 2: Title too long
    if (title.length > 60) {
        issues.push("Title Too Long");
        score -= 10;
    }

    // Check 3: Meta description missing
    if (!metaDescription || metaDescription.trim().length === 0) {
        issues.push("Meta Missing");
        score -= 30;
    } else {
        // Check 4: Meta description too short (only if present)
        if (metaDescription.length < 120) {
            issues.push("Meta Too Short");
            score -= 20;
        }

        // Check 5: Primary keyword missing in meta description
        const keyword = extractPrimaryKeyword(product.title || "");
        if (keyword && !metaDescription.toLowerCase().includes(keyword)) {
            issues.push("Keyword Missing");
            score -= 25;
        }
    }

    return {
        score: Math.max(0, score),
        issues,
    };
}
