
const API_URL = import.meta.env.VITE_API_URL;

export const getVerifiedMedia = async ({
  page = 1,
  limit = 12,
  category = "all",
} = {}) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    category,
  });

  const response = await fetch(
    `${API_URL}/api/media/verified?${params.toString()}`
  );

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Unable to load verified records.");
  }

  return data;
};

// Submit media with multiple images and an optional document
export const submitMedia = async (formData) => {
  const response = await fetch(`${API_URL}/api/media`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Unable to submit media.");
  }

  return data;
};



