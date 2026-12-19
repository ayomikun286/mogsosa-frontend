
const API = import.meta.env.VITE_API_URL;

// All member announcements
export const getMemberAnnouncements = async (params = {}) => {
  try {
    const query = new URLSearchParams(params).toString();

    const response = await fetch(
      `${API}/api/member/announcements?${query}`,
      {
        method: "GET",
        credentials: "include",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to fetch member announcements."
      );
    }

    return data;
  } catch (error) {
    console.error("Member announcements service error:", error);
    throw error;
  }
};

// Logged-in member's Class Set announcements
export const getMemberClassSetAnnouncements = async (params = {}) => {
  try {
    const query = new URLSearchParams(params).toString();

    const response = await fetch(
      `${API}/api/member/announcements/class-set?${query}`,
      {
        method: "GET",
        credentials: "include",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to fetch Class Set announcements."
      );
    }

    return data;
  } catch (error) {
    console.error("Class Set announcements service error:", error);
    throw error;
  }
};
