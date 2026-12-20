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
      page: String(page),
      limit: String(limit),
    });

    if (status !== "all") {
      params.set("status", status);
    }

    if (category !== "all") {
      params.set("category", category);
    }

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

export const publishAnnouncement = async (announcementId) => {
    const response = await fetch(
        `${API}/api/announcements/${announcementId}/publish`,
        {
            method: "PATCH",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
        }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
        throw new Error(
            data.message || "Failed to publish announcement."
        );
    }

    return data;
};

// PRO approves or forwards announcement to Executive review
export const approveAnnouncement = async (announcementId, note = "") => {
  try {
    const response = await fetch(
      `${API}/api/announcements/${announcementId}/approve`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ note }),
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to approve announcement.");
    }

    return data;
  } catch (error) {
    console.error("Approve announcement service error:", error);
    throw error;
  }
};

export const requestAnnouncementChanges = async (announcementId, note) => {
    const response = await fetch(
        `${API}/api/announcements/${announcementId}/request-changes`,
        {
            method: "PATCH",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ note }),
        }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to request changes.");
    }

    return data;
};

export const rejectAnnouncement = async (announcementId, note) => {
    const response = await fetch(
        `${API}/api/announcements/${announcementId}/reject`,
        {
            method: "PATCH",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ note }),
        }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to reject announcement.");
    }

    return data;
};

// Move announcement back to draft
export const moveAnnouncementToDraft = async (announcementId) => {
    const response = await fetch(
        `${API}/api/announcements/${announcementId}/draft`,
        {
            method: "PATCH",
            credentials: "include",
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Unable to move announcement to draft."
        );
    }

    return data;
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








// Get announcements awaiting Executive approval
export const getExecutivePendingAnnouncements = async ({
  category = "all",
  page = 1,
  limit = 8,
} = {}) => {
  try {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (category !== "all") {
      params.set("category", category);
    }

    const response = await fetch(
      `${API}/api/announcements/executive/pending?${params.toString()}`,
      {
        method: "GET",
        credentials: "include",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to fetch Executive announcements."
      );
    }

    return data;
  } catch (error) {
    console.error(
      "Get Executive pending announcements service error:",
      error
    );
    throw error;
  }
};

// Approve announcement as Executive
export const approveAnnouncementByExecutive = async (
  announcementId,
  note = ""
) => {
  try {
    const response = await fetch(
      `${API}/api/announcements/${announcementId}/executive/approve`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ note }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to approve announcement.");
    }

    return data;
  } catch (error) {
    console.error("Executive approval service error:", error);
    throw error;
  }
};

// Request changes to announcement
export const requestExecutiveAnnouncementChanges = async (
  announcementId,
  note
) => {
  try {
    const response = await fetch(
      `${API}/api/announcements/${announcementId}/executive/request-changes`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ note }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to request changes.");
    }

    return data;
  } catch (error) {
    console.error("Executive request changes service error:", error);
    throw error;
  }
};

// Reject announcement as Executive
export const rejectAnnouncementByExecutive = async (
  announcementId,
  note
) => {
  try {
    const response = await fetch(
      `${API}/api/announcements/${announcementId}/executive/reject`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ note }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to reject announcement.");
    }

    return data;
  } catch (error) {
    console.error("Executive rejection service error:", error);
    throw error;
  }
};













// Get Year Set Leader announcements
export const getYearSetLeaderAnnouncements = async ({
  status = "all",
  category = "all",
  page = 1,
  limit = 8,
} = {}) => {
  try {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (status !== "all") {
      params.set("status", status);
    }

    if (category !== "all") {
      params.set("category", category);
    }

    const response = await fetch(
      `${API}/api/announcements/year-set-leader?${params.toString()}`,
      {
        method: "GET",
        credentials: "include",
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || "Unable to fetch Class Set announcements."
      );
    }

    return data;
  } catch (error) {
    console.error(
      "Get Year Set Leader announcements service error:",
      error
    );
    throw error;
  }
};