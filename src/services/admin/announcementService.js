import API from "../../config/app.js";

const BASE_URL = `${API}/api/announcements`;

export const getProAnnouncements = async (params = {}) => {
    const query = new URLSearchParams(params).toString();

    const response = await fetch(
        `${BASE_URL}/pro${query ? `?${query}` : ""}`,
        {
            method: "GET",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Failed to fetch announcements");
    }

    return data;
};