
const API = import.meta.env.VITE_API_URL;

// Search active members with pagination
export const searchRoleMembers = async ({
  search = "",
  page = 1,
  limit = 20,
} = {}) => {
  const params = new URLSearchParams({
    search,
    page: String(page),
    limit: String(limit),
  });

  const response = await fetch(
    `${API}/api/admin/roles/members?${params.toString()}`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to search members.");
  }

  return result.data;
};

// Assign an additional role
export const assignMemberRole = async (userId, role) => {
  const response = await fetch(
    `${API}/api/admin/roles/${userId}/assign`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ role }),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to assign role.");
  }

  return result.data;
};

// Revoke a specific role
export const revokeMemberRole = async (userId, role) => {
  const response = await fetch(
    `${API}/api/admin/roles/${userId}/revoke`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ role }),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to revoke role.");
  }

  return result.data;
};
