
const API = import.meta.env.VITE_API_URL;

export const getAuditLogs = async ({
  search = "",
  area = "all",
  page = 1,
  limit = 20,
} = {}) => {
  const params = new URLSearchParams({
    search,
    area,
    page: String(page),
    limit: String(limit),
  });

  const response = await fetch(
    `${API}/api/admin/audit-logs?${params}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch audit logs.");
  }

  return data;
};
