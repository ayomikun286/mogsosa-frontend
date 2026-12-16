
const API = import.meta.env.VITE_API_URL;

export const updateDirectoryVisibility = async (visibilityData) => {
  try {
    const response = await fetch(`${API}/api/member/directory/visibility`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(visibilityData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to update directory visibility preferences."
      );
    }

    return data;
  } catch (error) {
    console.error("Directory visibility service error:", error);
    throw error;
  }
};



export const getClassSetDirectory = async (params = {}) => {
  try {
    const query = new URLSearchParams(params).toString();

    const response = await fetch(
      `${API}/api/member/directory/class-set?${query}`,
      {
        method: "GET",
        credentials: "include",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to fetch Class Set Directory.");
    }

    return data;
  } catch (error) {
    console.error("Class Set Directory service error:", error);
    throw error;
  }
};

export const getGeneralDirectory = async (params = {}) => {
  try {
    const query = new URLSearchParams(params).toString();

    const response = await fetch(
      `${API}/api/member/directory/all?${query}`,
      {
        method: "GET",
        credentials: "include",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to fetch General Member Directory.");
    }

    return data;
  } catch (error) {
    console.error("General Directory service error:", error);
    throw error;
  }
};
