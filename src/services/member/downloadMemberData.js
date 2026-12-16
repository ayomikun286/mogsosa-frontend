
const API = import.meta.env.VITE_API_URL;

export const downloadMemberData = async () => {
  try {
    const response = await fetch(
      `${API}/api/member/directory/download-data`,
      {
        method: "GET",
        credentials: "include",
      }
    );

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.message || "Unable to download your information.");
    }

    const blob = await response.blob();

    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `MOGSOSA-member-data-${Date.now()}.json`;

    document.body.appendChild(link);
    link.click();

    link.remove();
    window.URL.revokeObjectURL(url);

  } catch (error) {
    console.error("Download member data service error:", error);
    throw error;
  }
};
