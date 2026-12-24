
const API_URL = import.meta.env.VITE_API_URL;

/**
 * Shared request handler
 */
const documentRequest = async (endpoint, options = {}) => {
    const response = await fetch(`${API_URL}/api/document${endpoint}`, {
        credentials: "include",
        ...options,
    });

    const contentType = response.headers.get("content-type") || "";

    let data;
    if (contentType.includes("application/json")) {
        data = await response.json();
    } else {
        const text = await response.text();

        if (!response.ok) {
            throw new Error(
                response.status === 413
                    ? "The uploaded file is too large. Please choose a smaller file."
                    : text?.trim() ||
                    `Upload failed (${response.status}). Please try again.`
            );
        }

        throw new Error(
            `Server returned an unexpected response (${response.status}).`
        );
    }




    if (!response.ok || !data.success) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
};


/**
 * Get published documents for members
 */
export const getPublishedDocuments = async ({
    search = "",
    category = "all",
    page = 1,
    limit = 12,
} = {}) => {
    const params = new URLSearchParams({
        search,
        category,
        page: String(page),
        limit: String(limit),
    });

    return documentRequest(`/published?${params.toString()}`);
};


/**
 * Get documents for PRO and Executive management
 */
export const getDocuments = async ({
    search = "",
    status = "all",
    category = "all",
    page = 1,
    limit = 20,
} = {}) => {
    const params = new URLSearchParams({
        search,
        status,
        category,
        page: String(page),
        limit: String(limit),
    });

    return documentRequest(`/?${params.toString()}`);
};


/**
 * Get one document
 */
export const getDocumentById = async (documentId) => {
    if (!documentId) {
        throw new Error("Document ID is required.");
    }

    return documentRequest(`/${documentId}`);
};


/**
 * Create a document
 */
export const createDocument = async (formData) => {
    if (!(formData instanceof FormData)) {
        throw new Error("Upload data must be FormData.");
    }

    return documentRequest("/", {
        method: "POST",
        body: formData,
    });
};


/**
 * Update a document
 */
export const updateDocument = async (documentId, formData) => {
    if (!documentId) {
        throw new Error("Document ID is required.");
    }

    if (!(formData instanceof FormData)) {
        throw new Error("Update data must be FormData.");
    }

    return documentRequest(`/${documentId}`, {
        method: "PATCH",
        body: formData,
    });
};


/**
 * Change document status
 */
export const updateDocumentStatus = async (documentId, status) => {
    if (!documentId) {
        throw new Error("Document ID is required.");
    }

    if (!["draft", "published", "archived"].includes(status)) {
        throw new Error("Invalid document status.");
    }

    return documentRequest(`/${documentId}/status`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
    });
};


/**
 * Permanently delete a document
 */
export const deleteDocument = async (documentId) => {
    if (!documentId) {
        throw new Error("Document ID is required.");
    }

    return documentRequest(`/${documentId}`, {
        method: "DELETE",
    });
};
