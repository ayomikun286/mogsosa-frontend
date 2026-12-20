
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import {
  ArrowLeft,
  Users,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";

import { loginMember } from "../../services/public/authService.js";
import PageTitle from "../../components/public/ui/PageTittle.jsx";
import { useActionFeedback } from "../../components/shared/useActionFeedback.js";

function Login({
  crestSrc = "/images/mogsosa-crest.png",
  backgroundImage = "/images/aerial-courtyard.webp",
}) {

  const { showSuccess, showError } = useActionFeedback();


  const { checkAuth } = useAuth();

  const navigate = useNavigate();


  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Validate form
  const validateForm = () => {
    const nextErrors = {};

    if (!email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    }

    return nextErrors;
  };

  // Submit login

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSubmitting(true);
    setSubmitError("");

    try {
      const payload = {
        email: email.trim(),
        password,
      };

      await loginMember(payload);

      const session = await checkAuth();

      if (!session) {
        throw new Error("We couldn't establish your session. Please try signing in again.");
      }

      showSuccess(
        "Welcome back!",
        "You have successfully signed in to your account."
      );
      navigate("/dashboard-gateway", { replace: true });
    } catch (error) {
      showError(
        "Login failed!",
        error?.message || "Please check your email and password and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-ivory-50">

      <PageTitle title={"Sign in | MOGSOSA"} />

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

      {/* Right Sign-In Area */}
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

            {/* Heading */}
            <div className="space-y-1.5">
              <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
                Welcome back
              </h1>

              <p className="text-sm sm:text-base text-ink-muted">
                Sign in to the MOGSOSA member area.
              </p>
            </div>

            {/* Sign-In Card */}
            <div className="rounded-2xl border border-ivory-300/80 bg-white p-6 sm:p-8 shadow-2xs">
              <form onSubmit={handleSubmit} noValidate className="space-y-5">

                {/* Email Address */}
                <div className="space-y-2">
                  <label
                    htmlFor="login-email"
                    className="block text-sm font-semibold text-heritage-950"
                  >
                    Email address <span className="text-heritage-800">*</span>
                  </label>

                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);

                      if (errors.email) {
                        setErrors((prev) => ({
                          ...prev,
                          email: "",
                        }));
                      }

                      if (submitError) setSubmitError("");
                    }}
                    aria-invalid={Boolean(errors.email)}
                    className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                  />

                  {errors.email && (
                    <p className="text-xs font-medium text-red-700">
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-semibold text-heritage-950"
                  >
                    Password <span className="text-heritage-800">*</span>
                  </label>

                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);

                        if (errors.password) {
                          setErrors((prev) => ({
                            ...prev,
                            password: "",
                          }));
                        }

                        if (submitError) setSubmitError("");
                      }}
                      aria-invalid={Boolean(errors.password)}
                      className="w-full rounded-xl border border-ivory-300 bg-white py-2.5 pl-4 pr-10 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-heritage-950 cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff size={17} strokeWidth={1.9} />
                      ) : (
                        <Eye size={17} strokeWidth={1.9} />
                      )}
                    </button>
                  </div>

                  {errors.password && (
                    <p className="text-xs font-medium text-red-700">
                      {errors.password}
                    </p>
                  )}

                  <div className="pt-0.5">
                    <Link
                      to="/forgot-password"
                      className="text-xs sm:text-sm font-semibold text-heritage-800 underline underline-offset-4 hover:text-heritage-950"
                    >
                      Forgot your password?
                    </Link>
                  </div>
                </div>

                {/* Backend / Auth Error */}
                {submitError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-800">
                    {submitError}
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-heritage-800 px-6 py-3.5 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-900 cursor-pointer disabled:opacity-60"
                >
                  {submitting && (
                    <Loader2 size={16} className="animate-spin" />
                  )}

                  <span>
                    {submitting ? "Signing in..." : "Sign in"}
                  </span>
                </button>

              </form>
            </div>

            {/* Bottom Registration Prompt */}
            <p className="text-center text-sm text-ink-muted">
              Not a member yet?{" "}
              <Link
                to="/register"
                className="font-semibold text-heritage-800 underline underline-offset-4 hover:text-heritage-950"
              >
                Join MOGSOSA
              </Link>
            </p>

          </div>
        </main>
      </div>
    </div>
  );
}

export default Login;
