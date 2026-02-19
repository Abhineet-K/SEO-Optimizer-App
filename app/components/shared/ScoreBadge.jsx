/**
 * ScoreBadge — Reusable SEO score badge with automatic tone.
 * Used on both the dashboard and products pages.
 */

import { Badge } from "@shopify/polaris";
import { getScoreTone } from "../../utils/seo-helpers";

/**
 * @param {{ score: number, size?: "small" | "medium" | "large" }} props
 */
export function ScoreBadge({ score, size }) {
    return (
        <Badge tone={getScoreTone(score)} size={size}>
            {score}/100
        </Badge>
    );
}
