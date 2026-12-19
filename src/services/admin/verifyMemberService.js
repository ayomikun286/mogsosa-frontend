
const API = import.meta.env.VITE_API_URL;

// Get verification applicants
export const getVerificationApplicants = async () => {
  try {
    const response = await fetch(
      `${API}/api/admin/members/verification`,
      {
        method: "GET",
        credentials: "include",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to fetch verification applicants.");
    }

    return data;
  } catch (error) {
    console.error("Get verification applicants service error:", error);
    throw error;
  }
};

// Approve applicant
export const approveMember = async (memberId) => {
  try {
    const response = await fetch(
      `${API}/api/admin/members/${memberId}/approve`,
      {
        method: "PATCH",
        credentials: "include",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to approve application.");
    }

    return data;
  } catch (error) {
    console.error("Approve member service error:", error);
    throw error;
  }
};

// Request additional information
export const requestMoreInformation = async (memberId, message) => {
  try {
    const response = await fetch(
      `${API}/api/admin/members/${memberId}/request-information`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ message }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to request additional information.");
    }

    return data;
  } catch (error) {
    console.error("Request information service error:", error);
    throw error;
  }
};

// Reject applicant
export const rejectMember = async (memberId, reason) => {
  try {
    const response = await fetch(
      `${API}/api/admin/members/${memberId}/reject`,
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
      throw new Error(data.message || "Unable to reject application.");
    }

    return data;
  } catch (error) {
    console.error("Reject member service error:", error);
    throw error;
  }
};
