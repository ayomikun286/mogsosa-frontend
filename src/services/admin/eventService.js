
import API from "../../config/app.js";

const BASE_URL = `${API}/api/events`;

/* -------------------------------------------------------
   GET MANAGEABLE EVENTS
   PRO, Executive and Year Set Leader
------------------------------------------------------- */

export const getManageableEvents = async (params = {}) => {
  const query = new URLSearchParams(params).toString();

  const response = await fetch(
    `${BASE_URL}/manage${query ? `?${query}` : ""}`,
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
    throw new Error(data.message || "Failed to fetch events.");
  }

  return data;
};

/* -------------------------------------------------------
   GET MANAGED EVENT DETAILS
------------------------------------------------------- */

export const getManagedEventById = async (eventId) => {
  if (!eventId) {
    throw new Error("Event ID is required.");
  }

  const response = await fetch(
    `${BASE_URL}/manage/${eventId}`,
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
    throw new Error(data.message || "Failed to fetch event details.");
  }

  return data;
};






/* -------------------------------------------------------
   GET PUBLIC EVENTS
   Public website — everyone audience only
------------------------------------------------------- */

export const getPublicEvents = async (params = {}) => {
  const query = new URLSearchParams(params).toString();

  const response = await fetch(
    `${BASE_URL}/public${query ? `?${query}` : ""}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch public events.");
  }

  return data;
};

/* -------------------------------------------------------
   GET PUBLIC EVENT DETAILS
------------------------------------------------------- */

export const getPublicEventBySlug = async (slug) => {
  if (!slug) {
    throw new Error("Event slug is required.");
  }

  const response = await fetch(
    `${BASE_URL}/public/${encodeURIComponent(slug)}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch event details.");
  }

  return data;
};




/* -------------------------------------------------------
   GET MEMBER PORTAL EVENTS
   Active, email-verified members only
------------------------------------------------------- */

export const getMemberEvents = async (params = {}) => {
  const query = new URLSearchParams(params).toString();

  const response = await fetch(
    `${BASE_URL}/member${query ? `?${query}` : ""}`,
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
    throw new Error(data.message || "Failed to fetch member events.");
  }

  return data;
};

/* -------------------------------------------------------
   GET MEMBER PORTAL EVENT DETAILS
------------------------------------------------------- */

export const getMemberEventBySlug = async (slug) => {
  if (!slug) {
    throw new Error("Event slug is required.");
  }

  const response = await fetch(
    `${BASE_URL}/member/${encodeURIComponent(slug)}`,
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
    throw new Error(data.message || "Failed to fetch member event details.");
  }

  return data;
};



/* -------------------------------------------------------
   CREATE EVENT
   PRO, Executive and Year Set Leader
------------------------------------------------------- */

export const createEvent = async (payload) => {
  const response = await fetch(BASE_URL, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to create event.");
  }

  return data;
};

/* -------------------------------------------------------
   UPDATE EVENT
   PRO, Executive and Year Set Leader
------------------------------------------------------- */

export const updateEvent = async (eventId, payload) => {
  if (!eventId) {
    throw new Error("Event ID is required.");
  }

  const response = await fetch(`${BASE_URL}/${eventId}`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update event.");
  }

  return data;
};




/* -------------------------------------------------------
   APPROVE AND PUBLISH EVENT
   PRO and Executive only
------------------------------------------------------- */

export const approveEvent = async (eventId) => {
  if (!eventId) {
    throw new Error("Event ID is required.");
  }

  const response = await fetch(`${BASE_URL}/${eventId}/approve`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to approve event.");
  }

  return data;
};

/* -------------------------------------------------------
   REJECT EVENT
   PRO and Executive only
------------------------------------------------------- */

export const rejectEvent = async (eventId, reviewNote = "") => {
  if (!eventId) {
    throw new Error("Event ID is required.");
  }

  const response = await fetch(`${BASE_URL}/${eventId}/reject`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ reviewNote }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to reject event.");
  }

  return data;
};

/* -------------------------------------------------------
   CANCEL PUBLISHED EVENT
   PRO and Executive only
------------------------------------------------------- */

export const cancelEvent = async (eventId, cancellationReason) => {
  if (!eventId) {
    throw new Error("Event ID is required.");
  }

  if (!cancellationReason?.trim()) {
    throw new Error("Cancellation reason is required.");
  }

  const response = await fetch(`${BASE_URL}/${eventId}/cancel`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ cancellationReason }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to cancel event.");
  }

  return data;
};





















/* -------------------------------------------------------
   EVENT RESOURCES
------------------------------------------------------- */

/* UPLOAD RESOURCE FILE */

export const uploadEventResource = async (eventId, formData) => {
  if (!eventId) {
    throw new Error("Event ID is required.");
  }

  const response = await fetch(`${BASE_URL}/${eventId}/resources`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to upload event resource.");
  }

  return data;
};


/* ADD EXTERNAL RESOURCE LINK */

export const addEventResourceLink = async (eventId, payload) => {
  if (!eventId) {
    throw new Error("Event ID is required.");
  }

  const response = await fetch(`${BASE_URL}/${eventId}/resources/link`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to add resource link.");
  }

  return data;
};


/* UPDATE RESOURCE DETAILS */

export const updateEventResource = async (
  eventId,
  resourceId,
  payload
) => {
  if (!eventId || !resourceId) {
    throw new Error("Event ID and resource ID are required.");
  }

  const response = await fetch(
    `${BASE_URL}/${eventId}/resources/${resourceId}`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update resource.");
  }

  return data;
};


/* REPLACE RESOURCE FILE */

export const replaceEventResourceFile = async (
  eventId,
  resourceId,
  formData
) => {
  if (!eventId || !resourceId) {
    throw new Error("Event ID and resource ID are required.");
  }

  const response = await fetch(
    `${BASE_URL}/${eventId}/resources/${resourceId}/file`,
    {
      method: "PUT",
      credentials: "include",
      body: formData,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to replace resource file.");
  }

  return data;
};


/* REPLACE EXTERNAL RESOURCE LINK */

export const replaceEventResourceLink = async (
  eventId,
  resourceId,
  payload
) => {
  if (!eventId || !resourceId) {
    throw new Error("Event ID and resource ID are required.");
  }

  const response = await fetch(
    `${BASE_URL}/${eventId}/resources/${resourceId}/link`,
    {
      method: "PUT",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to replace resource link.");
  }

  return data;
};


/* APPROVE RESOURCE */

export const approveEventResource = async (eventId, resourceId) => {
  if (!eventId || !resourceId) {
    throw new Error("Event ID and resource ID are required.");
  }

  const response = await fetch(
    `${BASE_URL}/${eventId}/resources/${resourceId}/approve`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to approve resource.");
  }

  return data;
};


/* REJECT RESOURCE */

export const rejectEventResource = async (
  eventId,
  resourceId,
  reviewNote = ""
) => {
  if (!eventId || !resourceId) {
    throw new Error("Event ID and resource ID are required.");
  }

  const response = await fetch(
    `${BASE_URL}/${eventId}/resources/${resourceId}/reject`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ reviewNote }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to reject resource.");
  }

  return data;
};


/* DELETE RESOURCE */

export const deleteEventResource = async (eventId, resourceId) => {
  if (!eventId || !resourceId) {
    throw new Error("Event ID and resource ID are required.");
  }

  const response = await fetch(
    `${BASE_URL}/${eventId}/resources/${resourceId}`,
    {
      method: "DELETE",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to delete resource.");
  }

  return data;
};





/* -------------------------------------------------------
   EVENT REGISTRATION
------------------------------------------------------- */

/* REGISTER FOR EVENT */

export const registerForEvent = async (eventId) => {
  if (!eventId) {
    throw new Error("Event ID is required.");
  }

  const response = await fetch(
    `${BASE_URL}/${eventId}/register`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to register for event.");
  }

  return data;
};


/* CANCEL OWN REGISTRATION */

export const cancelEventRegistration = async (eventId) => {
  if (!eventId) {
    throw new Error("Event ID is required.");
  }

  const response = await fetch(
    `${BASE_URL}/${eventId}/register/cancel`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to cancel registration.");
  }

  return data;
};


/* GET OWN REGISTRATION */

export const getMyEventRegistration = async (eventId) => {
  if (!eventId) {
    throw new Error("Event ID is required.");
  }

  const response = await fetch(
    `${BASE_URL}/${eventId}/my-registration`,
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
    throw new Error(data.message || "Failed to fetch registration.");
  }

  return data;
};


/* GET EVENT ATTENDEE LIST */

export const getEventRegistrations = async (
  eventId,
  params = {}
) => {
  if (!eventId) {
    throw new Error("Event ID is required.");
  }

  const query = new URLSearchParams(params).toString();

  const response = await fetch(
    `${BASE_URL}/${eventId}/registrations${query ? `?${query}` : ""}`,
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
    throw new Error(data.message || "Failed to fetch event registrations.");
  }

  return data;
};


/* MARK ATTENDANCE */

export const markEventAttendance = async (
  eventId,
  registrationId,
  payload
) => {
  if (!eventId || !registrationId) {
    throw new Error("Event ID and registration ID are required.");
  }

  const response = await fetch(
    `${BASE_URL}/${eventId}/registrations/${registrationId}/attendance`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update attendance.");
  }

  return data;
};
