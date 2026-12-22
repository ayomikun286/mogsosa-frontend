
const API_URL = import.meta.env.VITE_API_URL;

/**
 * Shared request handler
 */
const heritageRequest = async (endpoint, options = {}) => {
  const response = await fetch(`${API_URL}/api/heritage${endpoint}`, {
    credentials: "include",
    ...options,
  });

  const contentType = response.headers.get("content-type") || "";

  let data;

  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    await response.text();

    throw new Error(
      response.status === 413
        ? "The uploaded file is too large."
        : `Server returned an unexpected response (${response.status}).`
    );
  }

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
};

/**
 * Get all Heritage records (PRO and Executive)
 */
export const getHeritage = async ({
  search = "",
  status = "all",
  collectionType = "all",
  page = 1,
  limit = 20,
} = {}) => {
  const params = new URLSearchParams({
    search,
    status,
    collectionType,
    page: String(page),
    limit: String(limit),
  });

  return heritageRequest(`/?${params.toString()}`);
};

/**
 * Get one Heritage record
 */
export const getHeritageById = async (heritageId) => {
  if (!heritageId) {
    throw new Error("Heritage ID is required.");
  }

  return heritageRequest(`/${heritageId}`);
};

/**
 * Upload a Heritage record
 */
export const uploadHeritage = async (formData) => {
  if (!(formData instanceof FormData)) {
    throw new Error("Upload data must be FormData.");
  }

  return heritageRequest("/", {
    method: "POST",
    body: formData,
  });
};

/**
 * Update a Heritage record
 */
export const updateHeritage = async (heritageId, formData) => {
  if (!heritageId) {
    throw new Error("Heritage ID is required.");
  }

  if (!(formData instanceof FormData)) {
    throw new Error("Update data must be FormData.");
  }

  return heritageRequest(`/${heritageId}`, {
    method: "PATCH",
    body: formData,
  });
};

/**
 * Approve a Heritage record
 */
export const approveHeritage = async (heritageId) => {
  if (!heritageId) {
    throw new Error("Heritage ID is required.");
  }

  return heritageRequest(`/${heritageId}/approve`, {
    method: "PATCH",
  });
};

/**
 * Reject a Heritage record
 */
export const rejectHeritage = async (heritageId, rejectionReason) => {
  if (!heritageId) {
    throw new Error("Heritage ID is required.");
  }

  if (!rejectionReason?.trim()) {
    throw new Error("Please provide a rejection reason.");
  }

  return heritageRequest(`/${heritageId}/reject`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ rejectionReason }),
  });
};

/**
 * Delete a Heritage record
 */
export const deleteHeritage = async (heritageId) => {
  if (!heritageId) {
    throw new Error("Heritage ID is required.");
  }

  return heritageRequest(`/${heritageId}`, {
    method: "DELETE",
  });
};

/**
 * Get manageable Heritage records
 * PRO, Executive and Year Set Leader
 */
export const getManageableHeritage = async ({
  search = "",
  status = "all",
  collectionType = "all",
  page = 1,
  limit = 20,
} = {}) => {
  const params = new URLSearchParams({
    search,
    status,
    collectionType,
    page: String(page),
    limit: String(limit),
  });

  return heritageRequest(`/manage?${params.toString()}`);
};

/**
 * Get published Heritage records (public)
 */
export const getPublishedHeritage = async ({
  page = 1,
  limit = 20,
  collectionType = "all",
} = {}) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    collectionType,
  });

  return heritageRequest(`/published?${params.toString()}`);
};
