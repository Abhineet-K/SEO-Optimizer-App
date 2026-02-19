// Modal for editing a product's SEO title and meta description.
// Only shows validation errors after the user hits Save, and the
// Save button stays disabled until something actually changes.

import { useState, useEffect } from "react";
import { Modal, BlockStack, TextField, Divider, Text } from "@shopify/polaris";

export function SeoEditModal({
    product,
    seoTitle,
    seoDescription,
    onSeoTitleChange,
    onSeoDescriptionChange,
    onSave,
    onClose,
    isSaving,
}) {
    // Reset the "tried to save" flag whenever the modal opens/closes
    const [hasAttemptedSave, setHasAttemptedSave] = useState(false);
    useEffect(() => {
        if (!product) setHasAttemptedSave(false);
    }, [product]);

    if (!product) return null;

    // Has the user actually changed anything from the original values?
    const isDirty =
        seoTitle !== (product.seoTitle || "") ||
        seoDescription !== (product.seoDescription || "");


    const titleError =
        seoTitle.length > 0 && seoTitle.length < 30
            ? "Too short (< 30 chars)"
            : seoTitle.length > 60
                ? "Too long (> 60 chars)"
                : undefined;

    const descError =
        seoDescription.length > 0 && seoDescription.length < 120
            ? "Too short (< 120 chars)"
            : undefined;

    const hasErrors = Boolean(titleError || descError);

    const handleSave = () => {
        setHasAttemptedSave(true);
        if (hasErrors || !isDirty) return;
        onSave();
    };

    return (
        <Modal
            open={Boolean(product)}
            onClose={onClose}
            title={`Edit SEO — ${product.title}`}
            primaryAction={{
                content: isSaving ? "Saving..." : "Save",
                onAction: handleSave,
                loading: isSaving,
                disabled: !isDirty || (hasAttemptedSave && hasErrors),
            }}
            secondaryActions={[
                {
                    content: "Cancel",
                    onAction: onClose,
                },
            ]}
        >
            <Modal.Section>
                <BlockStack gap="400">
                    <TextField
                        label="SEO Title"
                        value={seoTitle}
                        onChange={onSeoTitleChange}
                        autoComplete="off"
                        helpText={`${seoTitle.length} characters — recommended 30–60`}
                        error={hasAttemptedSave ? titleError : undefined}
                    />
                    <TextField
                        label="Meta Description"
                        value={seoDescription}
                        onChange={onSeoDescriptionChange}
                        autoComplete="off"
                        multiline={4}
                        helpText={`${seoDescription.length} characters — recommended 120–320`}
                        error={hasAttemptedSave ? descError : undefined}
                    />
                    <Divider />
                    <Text as="p" variant="bodySm" tone="subdued">
                        Changes will update the product in Shopify and
                        recalculate the SEO score automatically.
                    </Text>
                </BlockStack>
            </Modal.Section>
        </Modal>
    );
}
