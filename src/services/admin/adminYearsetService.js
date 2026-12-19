
const API = import.meta.env.VITE_API_URL;

// Get all Year Sets
export const getAllYearSets = async () => {
  try {
    const response = await fetch(`${API}/api/admin/year-sets`, {
      method: "GET",
      credentials: "include",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to fetch Year Sets.");
    }

    return data;
  } catch (error) {
    console.error("Get all Year Sets service error:", error);
    throw error;
  }
};

// Create Year Set
export const createYearSet = async (yearSetData) => {
  try {
    const response = await fetch(`${API}/api/admin/year-sets`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(yearSetData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to create Year Set.");
    }

    return data;
  } catch (error) {
    console.error("Create Year Set service error:", error);
    throw error;
  }
};

// Activate or deactivate Year Set
export const updateYearSetStatus = async (yearSetId, status) => {
  try {
    const response = await fetch(
      `${API}/api/admin/year-sets/${yearSetId}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ status }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to update Year Set status.");
    }

    return data;
  } catch (error) {
    console.error("Update Year Set status service error:", error);
    throw error;
  }
};

// Open or close Year Set registration
export const updateYearSetRegistration = async (
  yearSetId,
  isRegistrationOpen
) => {
  try {
    const response = await fetch(
      `${API}/api/admin/year-sets/${yearSetId}/registration`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ isRegistrationOpen }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to update registration status.");
    }

    return data;
  } catch (error) {
    console.error("Update Year Set registration service error:", error);
    throw error;
  }
};

// Assign or remove Year Set Leaders
export const updateYearSetLeaders = async (yearSetId, leaderIds) => {
  try {
    const response = await fetch(
      `${API}/api/admin/year-sets/${yearSetId}/leaders`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ leaderIds }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to update Year Set Leaders.");
    }

    return data;
  } catch (error) {
    console.error("Update Year Set Leaders service error:", error);
    throw error;
  }
};
