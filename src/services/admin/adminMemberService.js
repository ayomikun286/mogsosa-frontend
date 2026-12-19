
const API = import.meta.env.VITE_API_URL;

// Get all members
export const getAllMembers = async ({
  search = "",
  status = "all",
  yearSet = "all",
  page = 1,
  limit = 8,
} = {}) => {
  try {
    const params = new URLSearchParams({
      search,
      status,
      yearSet,
      page: String(page),
      limit: String(limit),
    });

    const response = await fetch(
      `${API}/api/admin/members?${params.toString()}`,
      {
        method: "GET",
        credentials: "include",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to fetch members.");
    }

    return data;
  } catch (error) {
    console.error("Get all members service error:", error);
    throw error;
  }
};

// Get member details
export const getMemberDetails = async (memberId) => {
  try {
    const response = await fetch(
      `${API}/api/admin/members/${memberId}`,
      {
        method: "GET",
        credentials: "include",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to fetch member details.");
    }

    return data;
  } catch (error) {
    console.error("Get member details service error:", error);
    throw error;
  }
};

// Suspend member
export const suspendMember = async (memberId, reason) => {
  try {
    const response = await fetch(
      `${API}/api/admin/members/${memberId}/suspend`,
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
      throw new Error(data.message || "Unable to suspend member.");
    }

    return data;
  } catch (error) {
    console.error("Suspend member service error:", error);
    throw error;
  }
};

// Reactivate member
export const reactivateMember = async (memberId) => {
  try {
    const response = await fetch(
      `${API}/api/admin/members/${memberId}/reactivate`,
      {
        method: "PATCH",
        credentials: "include",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to reactivate member.");
    }

    return data;
  } catch (error) {
    console.error("Reactivate member service error:", error);
    throw error;
  }
};



// Update member details
export const updateMember = async (memberId, memberData) => {
  try {
    const response = await fetch(
      `${API}/api/admin/members/${memberId}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(memberData),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to update member details.");
    }

    return data;
  } catch (error) {
    console.error("Update member service error:", error);
    throw error;
  }
};


// Export all members
export const exportAllMembers = async ({
  search = "",
  status = "all",
  yearSet = "all",
} = {}) => {
  try {
    const params = new URLSearchParams({
      search,
      status,
      yearSet,
    });

    const response = await fetch(
      `${API}/api/admin/members/export?${params.toString()}`,
      {
        method: "GET",
        credentials: "include",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to export members.");
    }

    return data;
  } catch (error) {
    console.error("Export all members service error:", error);
    throw error;
  }
};