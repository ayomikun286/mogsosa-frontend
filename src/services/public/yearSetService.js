
import API from "../../config/app.js";

const parseResponse = async (response, fallbackMessage) => {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data?.message || fallbackMessage);
  }

  return data;
};

// Public Year Sets available for registration
export const getAvailableYearSets = async () => {
  const response = await fetch(`${API}/api/year-sets/available`);

  return parseResponse(
    response,
    "Unable to load available graduating sets."
  );
};
