
const API = import.meta.env.VITE_API_URL;

// Create announcement
export const createAnnouncement = async (announcementData) => {
  try {
    const response = await fetch(`${API}/api/announcements`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(announcementData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to create announcement.");
    }

    return data;
  } catch (error) {
    console.error("Create announcement service error:", error);
    throw error;
  }
};

// Update announcement
export const updateAnnouncement = async (
  announcementId,
  announcementData
) => {
  try {
    const response = await fetch(
      `${API}/api/announcements/${announcementId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(announcementData),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to update announcement.");
    }

    return data;
  } catch (error) {
    console.error("Update announcement service error:", error);
    throw error;
  }
};

// Get PRO announcements
export const getProAnnouncements = async ({
  search = "",
  status = "all",
  category = "all",
  page = 1,
  limit = 8,
} = {}) => {
  try {
    const params = new URLSearchParams({
      search,
      status,
      category,
      page: String(page),
      limit: String(limit),
    });

    const response = await fetch(
      `${API}/api/announcements/pro?${params.toString()}`,
      {
        method: "GET",
        credentials: "include",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to fetch announcements.");
    }

    return data;
  } catch (error) {
    console.error("Get PRO announcements service error:", error);
    throw error;
  }
};


// Get public announcements
export const getPublicAnnouncements = async () => {
  try {
    const response = await fetch(
      `${API}/api/announcements/public`,
      {
        method: "GET",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to fetch public announcements."
      );
    }

    return data;
  } catch (error) {
    console.error("Get public announcements service error:", error);
    throw error;
  }
};



// Get one public announcement by slug
export const getPublicAnnouncementBySlug = async (slug) => {
  try {
    const response = await fetch(
      `${API}/api/announcements/public/${slug}`,
      {
        method: "GET",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to fetch announcement."
      );
    }

    return data;
  } catch (error) {
    console.error("Get public announcement by slug service error:", error);
    throw error;
  }
};