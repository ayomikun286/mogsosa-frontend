
const API = import.meta.env.VITE_API_URL;

export const getMyYearSet = async () => {
  try {
    const response = await fetch(`${API}/api/member/yearSet`, {
      method: "GET",
      credentials: "include",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to fetch your Class Set details.");
    }

    return data;
  } catch (error) {
    console.error("Member Year Set service error:", error);
    throw error;
  }
};
