
const API = import.meta.env.VITE_API_URL;

export const getAdminOverview = async () => {
  const response = await fetch(`${API}/api/admin/overview`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Unable to fetch dashboard overview."
    );
  }

  return result.data;
};
