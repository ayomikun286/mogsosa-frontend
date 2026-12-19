
const API = import.meta.env.VITE_API_URL;

export const updateMemberProfile = async (profileData) => {
  try {
    const response = await fetch(`${API}/api/member/profile`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(profileData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to update your profile.");
    }

    return data;
  } catch (error) {
    console.error("Profile update service error:", error);
    throw error;
  }
};


export const resendMemberVerification = async () => {
  try {
    const response = await fetch(
      `${API}/api/member/resend-verification`,
      {
        method: "POST",
        credentials: "include",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to send verification email."
      );
    }

    return data;
  } catch (error) {
    console.error("Resend verification service error:", error);
    throw error;
  }
};