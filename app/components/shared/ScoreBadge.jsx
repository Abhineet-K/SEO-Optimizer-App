// Simple score badge that picks a color automatically.
// Green for 80+, yellow for 60-79, red for anything lower.

import { Badge } from "@shopify/polaris";
import { getScoreTone } from "../../utils/seo-helpers";

export function ScoreBadge({ score, size }) {
    return (
        <Badge tone={getScoreTone(score)} size={size}>
            {score}/100
        </Badge>
    );
}
