
const API_URL = import.meta.env.VITE_API_URL;

/**
 * Shared request handler
 */
const mediaRequest = async (endpoint, options = {}) => {
  const response = await fetch(`${API_URL}/api/media${endpoint}`, {
    credentials: "include",
    ...options,
  });

 const contentType = response.headers.get("content-type") || "";

let data;

if (contentType.includes("application/json")) {
  data = await response.json();
} else {
  const message = await response.text();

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
 * Get media records
 */
export const getMedia = async ({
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

  return mediaRequest(`/?${params.toString()}`);
};

/**
 * Get one media record
 */
export const getMediaById = async (mediaId) => {
  if (!mediaId) {
    throw new Error("Media ID is required.");
  }

  return mediaRequest(`/${mediaId}`);
};

/**
 * Upload a media record
 */
export const uploadMedia = async (formData) => {
  if (!(formData instanceof FormData)) {
    throw new Error("Upload data must be FormData.");
  }

  return mediaRequest("/", {
    method: "POST",
    body: formData,
  });
};

/**
 * Update a media record
 * Endpoint will be connected to the backend edit controller.
 */
export const updateMedia = async (mediaId, formData) => {
  if (!mediaId) {
    throw new Error("Media ID is required.");
  }

  return mediaRequest(`/${mediaId}`, {
    method: "PATCH",
    body: formData,
  });
};







/**
 * Approve a media record
 */
export const approveMedia = async (mediaId) => {
  if (!mediaId) {
    throw new Error("Media ID is required.");
  }

  return mediaRequest(`/${mediaId}/approve`, {
    method: "PATCH",
  });
};







/**
 * Reject a media record
 */
export const rejectMedia = async (mediaId, rejectionReason) => {
  if (!mediaId) {
    throw new Error("Media ID is required.");
  }

  if (!rejectionReason?.trim()) {
    throw new Error("Please provide a rejection reason.");
  }

  return mediaRequest(`/${mediaId}/reject`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ rejectionReason }),
  });
};





/**
 * Delete a media record
 */
export const deleteMedia = async (mediaId) => {
  if (!mediaId) {
    throw new Error("Media ID is required.");
  }

  return mediaRequest(`/${mediaId}`, {
    method: "DELETE",
  });
};




/**
 * Get media for PRO, Executive and Year Set Leader
 */
/**
 * Get media for PRO, Executive and Year Set Leader
 */
export const getManageableMedia = async ({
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

  return mediaRequest(`/manage?${params.toString()}`);
};