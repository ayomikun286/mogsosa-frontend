
import API from "../../config/app.js";

const parseResponse = async (response, fallbackMessage) => {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data?.message || fallbackMessage);
  }

  return data;
};

// Public approved Social Media Links
export const getPublicSocialMediaLinks = async () => {
  const response = await fetch(`${API}/api/social-media-links`);

  return parseResponse(
    response,
    "Unable to load social media links."
  );
};