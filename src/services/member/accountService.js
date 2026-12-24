const API_URL = import.meta.env.VITE_API_URL;

export const changePassword = async ({ currentPassword, newPassword }) => {
    const response = await fetch(`${API_URL}/api/auth/change-password`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            currentPassword,
            newPassword,
        }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update your password.");
    }

    return data;
};