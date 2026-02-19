// Scores a product's SEO health on a 0–100 scale.
// This is pure logic — no database access, no side effects.
// It looks at the SEO title, meta description, and keyword usage.

// Grabs the primary keyword from a title (first 2–3 words).
// We use this to check if the meta description mentions the product.
export function extractPrimaryKeyword(title) {
    if (!title) return "";
    const words = title.trim().split(/\s+/);
    const keywordWords = words.slice(0, Math.min(3, words.length));
    return keywordWords.join(" ").toLowerCase();
}

// Runs all SEO checks on a product and returns its score + a list of issues found.
// Starts at 100 and deducts points for each problem.
export function calculateSeoScore(product) {
    const issues = [];
    let score = 100;

    const title = product.seoTitle || product.title || "";
    const metaDescription = product.seoDescription || "";

    // Is the title too short? Under 30 chars won't perform well.
    if (title.length < 30) {
        issues.push("Title Too Short");
        score -= 15;
    }

    // Is the title too long? Over 60 chars gets cut off in search results.
    if (title.length > 60) {
        issues.push("Title Too Long");
        score -= 10;
    }

    // Is the meta description completely missing? That's a big one.
    if (!metaDescription || metaDescription.trim().length === 0) {
        issues.push("Meta Missing");
        score -= 30;
    } else {
        // It exists, but is it long enough? Under 120 chars looks thin.
        if (metaDescription.length < 120) {
            issues.push("Meta Too Short");
            score -= 20;
        }

        // Does the meta description mention the product's primary keyword?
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
