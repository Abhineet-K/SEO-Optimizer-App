/**
 * ProductFilters — Search bar + issue filter for the products table.
 */

import { Box, Filters, ChoiceList } from "@shopify/polaris";
import { ALL_ISSUE_TYPES } from "../../constants/seo";

/**
 * @param {{
 *   queryValue: string,
 *   selectedIssues: string[],
 *   onSearchChange: (value: string) => void,
 *   onSearchClear: () => void,
 *   onIssueFilterChange: (value: string[]) => void,
 *   onIssueFilterRemove: () => void,
 *   onClearAll: () => void,
 * }} props
 */
export function ProductFilters({
    queryValue,
    selectedIssues,
    onSearchChange,
    onSearchClear,
    onIssueFilterChange,
    onIssueFilterRemove,
    onClearAll,
}) {
    const appliedFilters = [];
    if (selectedIssues.length > 0) {
        appliedFilters.push({
            key: "issues",
            label: `Issues: ${selectedIssues.join(", ")}`,
            onRemove: onIssueFilterRemove,
        });
    }

    return (
        <Box padding="400" paddingBlockEnd="0">
            <Filters
                queryValue={queryValue}
                queryPlaceholder="Search products by title or handle"
                onQueryChange={onSearchChange}
                onQueryClear={onSearchClear}
                onQueryFocus={() => { }}
                filters={[
                    {
                        key: "issues",
                        label: "SEO Issues",
                        filter: (
                            <ChoiceList
                                title="Filter by issue"
                                titleHidden
                                choices={ALL_ISSUE_TYPES.map((issue) => ({
                                    label: issue,
                                    value: issue,
                                }))}
                                selected={selectedIssues}
                                onChange={onIssueFilterChange}
                                allowMultiple
                            />
                        ),
                        shortcut: true,
                    },
                ]}
                appliedFilters={appliedFilters}
                onClearAll={onClearAll}
            />
        </Box>
    );
}
