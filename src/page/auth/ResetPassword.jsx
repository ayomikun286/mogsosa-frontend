import React, { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  ShieldCheck,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Check,
  X,
} from "lucide-react";
import PageTitle from "../../components/public/ui/PageTittle.jsx";

import { resetPassword } from "../../services/public/authService.js";
import { useActionFeedback } from "../../components/shared/useActionFeedback.js";

function getPasswordChecks(password) {
  return {
    minLength: password.length >= 10,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
  };
}

function ResetPassword({
  crestSrc = "/images/mogsosa-crest.png",
  backgroundImage = "/images/aerial-courtyard.webp",
  loginTo = "/login",
  resendTo = "/forgot-password",
  onResetPassword = resetPassword,
}) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token") || "";
  const emailFromLink = searchParams.get("email") || "";
  const { showSuccess, showError } = useActionFeedback();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);

  const checks = useMemo(() => getPasswordChecks(password), [password]);
  const passedCount = Object.values(checks).filter(Boolean).length;

  const strengthLabel = useMemo(() => {
    if (!password) return null;
    if (passedCount <= 1) {
      return { text: "Weak", color: "text-red-700", bar: "w-1/4 bg-red-600" };
    }
    if (passedCount === 2) {
      return { text: "Fair", color: "text-amber-700", bar: "w-2/4 bg-amber-500" };
    }
    if (passedCount === 3) {
      return {
        text: "Good",
        color: "text-heritage-800",
        bar: "w-3/4 bg-heritage-700",
      };
    }
    return {
      text: "Strong",
      color: "text-emerald-700",
      bar: "w-full bg-emerald-600",
    };
  }, [password, passedCount]);

  const validateForm = () => {
    const nextErrors = {};

    if (!password) {
      nextErrors.password = "New password is required.";
    } else if (!checks.minLength) {
      nextErrors.password = "Password must be at least 10 characters long.";
    } else if (!checks.hasNumber) {
      nextErrors.password = "Password must include at least one number.";
    } else if (!checks.hasUpper || !checks.hasLower) {
      nextErrors.password =
        "Include uppercase and lowercase letters along with at least one number.";
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your new password.";
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

 const handleSubmit = async (e) => {
  e.preventDefault();

  if (!token) {
    showError(
      "Reset token is missing. Please open the link from your email or request a new one."
    );
    return;
  }

  if (!validateForm()) return;

  try {
    setSubmitting(true);

    const payload = {
      token,
      ...(emailFromLink ? { email: emailFromLink } : {}),
      password,
    };

    await onResetPassword(payload);

    setCompleted(true);
    showSuccess(
  "Password updated!",
  "Your password has been changed successfully. You can now sign in."
);
} catch (err) {
    showError(
  "Password reset failed!",
  err?.message || "The reset link may have expired. Please request another one."
);
  } finally {
    setSubmitting(false);
  }
};

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-ivory-50">
      <PageTitle title={"Reset password | MOGSOSA"} />

      {/* Left Brand & Value Proposition Panel */}
      <aside className="hidden relative lg:col-span-5 xl:col-span-5 bg-heritage-950 text-white overflow-hidden lg:sticky lg:top-0 lg:h-screen lg:flex flex-col justify-between p-8 sm:p-10 lg:p-11">
        {backgroundImage && (
          <div
            aria-hidden="true"
            className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url('${backgroundImage}')` }}
          />
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgb(74_13_13/0.92)_0%,rgb(104_18_18/0.86)_48%,rgb(58_12_12/0.95)_100%)]"
        />

        {/* Top Crest & Brand */}
        <div className="relative z-10 flex items-center gap-3.5">
          <img
            src={crestSrc}
            alt="Moslem Grammar School crest"
            className="h-12 w-12 rounded-full border border-white/25 bg-white/95 object-contain p-0.5 shadow-xs"
          />
          <span className="font-heading text-xl font-semibold tracking-wide text-white">
            MOGSOSA
          </span>
        </div>

        {/* Center Headline & Feature Highlights */}
        <div className="relative z-10 my-10 lg:my-0 space-y-8">
          <h2 className="font-heading text-3xl sm:text-4xl font-semibold leading-tight tracking-tight text-white">
            One School. Many Generations. One Connected Future.
          </h2>

          <ul className="space-y-4 text-sm sm:text-base text-white/90">
            <li className="flex items-center gap-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-amber-300/35 bg-amber-300/10 text-crest-yellow">
                <Users size={16} strokeWidth={2} />
              </span>
              <span>Reconnect with your graduating set</span>
            </li>

            <li className="flex items-center gap-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-amber-300/35 bg-amber-300/10 text-crest-yellow">
                <ShieldCheck size={16} strokeWidth={2} />
              </span>
              <span>Verified by people who know you</span>
            </li>

            <li className="flex items-center gap-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-amber-300/35 bg-amber-300/10 text-crest-yellow">
                <Lock size={16} strokeWidth={2} />
              </span>
              <span>You control what others can see</span>
            </li>
          </ul>
        </div>

        <p className="relative z-10 text-xs sm:text-sm text-white/75">
          Moslem Grammar School Old Students&apos; Association
        </p>
      </aside>

      {/* Right Reset Password Area */}
      <div className="lg:col-span-7 xl:col-span-7 flex flex-col">
        {/* Top Utility Bar */}
        <div className="flex items-center justify-end px-6 sm:px-10 py-4 border-b border-ivory-200/80 bg-ivory-50">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-heritage-950 transition-colors hover:text-heritage-800"
          >
            <ArrowLeft size={15} strokeWidth={2} />
            <span>Back to website</span>
          </Link>
        </div>

        {/* Main Workspace */}
        <main className="flex-1 flex flex-col justify-center px-6 sm:px-10 py-10 sm:py-12">
          <div className="mx-auto w-full max-w-xl space-y-7">
            {/* Badge & Heading */}
            <div className="space-y-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-heritage-800/25 bg-[#fbf1f0] text-heritage-800">
                <KeyRound size={20} strokeWidth={2} />
              </div>

              <div className="space-y-1.5">
                <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
                  Set new password
                </h1>
                <p className="text-sm sm:text-base text-ink-muted">
                  {emailFromLink ? (
                    <>
                      Choose a strong new password for{" "}
                      <span className="font-semibold text-heritage-950">
                        {emailFromLink}
                      </span>{" "}
                      (at least 10 characters with a number).
                    </>
                  ) : (
                    "Choose a strong new password (at least 10 characters with a number) to regain access to your account."
                  )}
                </p>
              </div>
            </div>

            {/* Card */}
            <div className="rounded-2xl border border-ivory-300/80 bg-white p-6 sm:p-8 shadow-2xs">
              {completed ? (
                <div className="space-y-5">
                  <div className="rounded-xl border border-emerald-200/90 bg-[#edf8f1] p-4 flex items-start gap-3">
                    <CheckCircle2
                      size={20}
                      strokeWidth={2}
                      className="mt-0.5 shrink-0 text-emerald-700"
                    />
                    <div className="space-y-1 text-sm text-emerald-950">
                      <p className="font-semibold text-emerald-900">
                        Password updated
                      </p>
                      <p className="leading-relaxed">
                        Your password has been changed. You can now sign in with
                        your new credentials.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(loginTo)}
                    className="w-full rounded-xl bg-heritage-800 px-6 py-3.5 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-900 cursor-pointer"
                  >
                    Continue to sign in
                  </button>
                </div>
              ) : !token ? (
                <div className="space-y-5">
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3">
                    <AlertTriangle
                      size={20}
                      strokeWidth={2}
                      className="mt-0.5 shrink-0 text-amber-700"
                    />
                    <div className="space-y-1 text-sm text-amber-950">
                      <p className="font-semibold text-amber-900">
                        Reset token missing or invalid
                      </p>
                      <p className="leading-relaxed">
                        Open the reset link directly from your email inbox, or
                        request a fresh reset email below.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <Link
                      to={resendTo}
                      className="flex-1 text-center rounded-xl bg-heritage-800 px-6 py-3.5 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-900"
                    >
                      Request new link
                    </Link>
                    <Link
                      to={loginTo}
                      className="text-center rounded-xl border border-ivory-300 px-5 py-3.5 text-sm font-semibold text-heritage-950 hover:bg-ivory-50"
                    >
                      Back to sign in
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {/* New Password */}
                  <div className="space-y-2">
                    <label
                      htmlFor="new-password"
                      className="block text-sm font-semibold text-heritage-950"
                    >
                      New password <span className="text-heritage-800">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id="new-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (fieldErrors.password) {
                            setFieldErrors((prev) => ({ ...prev, password: "" }));
                          }
                          if (submitError) setSubmitError("");
                        }}
                        aria-invalid={Boolean(fieldErrors.password)}
                        className="w-full rounded-xl border border-ivory-300 bg-white py-2.5 pl-4 pr-11 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-heritage-950 cursor-pointer"
                      >
                        {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                    {fieldErrors.password && (
                      <p className="text-xs font-medium text-red-700">
                        {fieldErrors.password}
                      </p>
                    )}

                    {/* Strength Meter & Checklist */}
                    {password && (
                      <div className="pt-1 space-y-2.5">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-ink-muted">
                              Password strength
                            </span>
                            <span
                              className={`font-semibold ${strengthLabel.color}`}
                            >
                              {strengthLabel.text}
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-ivory-200">
                            <div
                              className={`h-full transition-all duration-200 ${strengthLabel.bar}`}
                            />
                          </div>
                        </div>

                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-ink-muted">
                          <li className="flex items-center gap-1.5">
                            {checks.minLength ? (
                              <Check size={14} className="text-emerald-700" />
                            ) : (
                              <X size={14} className="text-ink-muted/60" />
                            )}
                            <span>At least 10 characters</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            {checks.hasNumber ? (
                              <Check size={14} className="text-emerald-700" />
                            ) : (
                              <X size={14} className="text-ink-muted/60" />
                            )}
                            <span>At least one number</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            {checks.hasUpper ? (
                              <Check size={14} className="text-emerald-700" />
                            ) : (
                              <X size={14} className="text-ink-muted/60" />
                            )}
                            <span>One uppercase letter</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            {checks.hasLower ? (
                              <Check size={14} className="text-emerald-700" />
                            ) : (
                              <X size={14} className="text-ink-muted/60" />
                            )}
                            <span>One lowercase letter</span>
                          </li>
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Confirm New Password */}
                  <div className="space-y-2">
                    <label
                      htmlFor="confirm-password"
                      className="block text-sm font-semibold text-heritage-950"
                    >
                      Confirm new password{" "}
                      <span className="text-heritage-800">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id="confirm-password"
                        type={showConfirmPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          if (fieldErrors.confirmPassword) {
                            setFieldErrors((prev) => ({
                              ...prev,
                              confirmPassword: "",
                            }));
                          }
                          if (submitError) setSubmitError("");
                        }}
                        aria-invalid={Boolean(fieldErrors.confirmPassword)}
                        className="w-full rounded-xl border border-ivory-300 bg-white py-2.5 pl-4 pr-11 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={
                          showConfirmPassword
                            ? "Hide confirm password"
                            : "Show confirm password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-heritage-950 cursor-pointer"
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>
                    </div>
                    {fieldErrors.confirmPassword && (
                      <p className="text-xs font-medium text-red-700">
                        {fieldErrors.confirmPassword}
                      </p>
                    )}
                  </div>

                  {submitError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-800">
                      {submitError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-heritage-800 px-6 py-3.5 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-900 cursor-pointer disabled:opacity-60"
                  >
                    {submitting && (
                      <Loader2 size={16} className="animate-spin" />
                    )}
                    <span>
                      {submitting ? "Updating password..." : "Reset password"}
                    </span>
                  </button>
                </form>
              )}
            </div>

            {/* Bottom Links */}
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-ink-muted">
              <Link
                to={resendTo}
                className="font-semibold text-heritage-800 underline underline-offset-4 hover:text-heritage-950"
              >
                Need a new link?
              </Link>
              <span>•</span>
              <Link
                to={loginTo}
                className="font-semibold text-heritage-800 underline underline-offset-4 hover:text-heritage-950"
              >
                Back to sign in
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default ResetPassword;