
import API from "../../config/app.js";

async function authRequest(endpoint, payload = {}, method = "POST") {
  const response = await fetch(`${API}/api/auth/${endpoint}`, {
    method,
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data?.message || "Something went wrong. Please try again."
    );

    error.status = response.status;
    error.data = data;

    throw error;
  }

  return data;
}

// Register member
export async function registerMember(payload) {
  return authRequest("register", payload);
}

// Login member
export async function loginMember(credentials) {
  return authRequest("login", {
    email: credentials.email.trim().toLowerCase(),
    password: credentials.password,
  });
}

// Verify email
export async function verifyEmail(token) {
  return authRequest("verify-email", { token });
}

// Resend verification email
export async function resendVerificationEmail(email) {
  return authRequest("resend-verification", { email });
}

// Change email and resend verification
export async function changeRegistrationEmail({
  currentEmail,
  newEmail,
  password,
}) {
  return authRequest("change-email", {
    currentEmail,
    newEmail,
    password,
  });
}


// Get the currently logged-in unverified applicant
export async function getVerificationStatus() {
  const response = await fetch(`${API}/api/auth/application-status`, {
    method: "GET",
    credentials: "include",
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data?.message || "Unable to retrieve your registration details."
    );

    error.status = response.status;
    throw error;
  }

  return data;
}


// Forgot password
export async function forgotPassword(email) {
  return authRequest("forgot-password", {
    email: email.trim().toLowerCase(),
  });
}

export async function resetPassword(payload) {
  return authRequest("reset-password", payload);
};



// Upgrade an approved applicant session to a member session
export async function upgradeApplicantSession() {
  return authRequest("upgrade-applicant-session");
};



export async function submitInformationResponse(response) {
  return authRequest(
    "submit-information-response",
    { response },
    "PATCH"
  );
}
