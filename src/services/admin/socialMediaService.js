
const API = import.meta.env.VITE_API_URL;

// Create social media link
export const createSocialMediaLink = async (linkData) => {
  try {
    const response = await fetch(`${API}/api/social-media-links`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(linkData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to submit social media link.");
    }

    return data;
  } catch (error) {
    console.error("Create social media link service error:", error);
    throw error;
  }
};

// Update social media link
export const updateSocialMediaLink = async (linkId, updates) => {
  try {
    const response = await fetch(
      `${API}/api/social-media-links/${linkId}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(updates),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to update social media link.");
    }

    return data;
  } catch (error) {
    console.error("Update social media link service error:", error);
    throw error;
  }
};

// Approve social media link
export const approveSocialMediaLink = async (linkId) => {
  try {
    const response = await fetch(
      `${API}/api/social-media-links/${linkId}/approve`,
      {
        method: "PATCH",
        credentials: "include",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to approve social media link.");
    }

    return data;
  } catch (error) {
    console.error("Approve social media link service error:", error);
    throw error;
  }
};

// Reject social media link
export const rejectSocialMediaLink = async (linkId, reason) => {
  try {
    const response = await fetch(
      `${API}/api/social-media-links/${linkId}/reject`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ reason }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to reject social media link.");
    }

    return data;
  } catch (error) {
    console.error("Reject social media link service error:", error);
    throw error;
  }
};



// Get managed social media links
export const getManagedSocialMediaLinks = async () => {
  try {
    const response = await fetch(
      `${API}/api/social-media-links/manage`,
      {
        method: "GET",
        credentials: "include",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to fetch managed social media links."
      );
    }

    return data;
  } catch (error) {
    console.error("Get managed social media links service error:", error);
    throw error;
  }
};
