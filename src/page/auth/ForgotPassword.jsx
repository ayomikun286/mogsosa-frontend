import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  ShieldCheck,
  Lock,
  KeyRound,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import PageTitle from "../../components/public/ui/PageTittle.jsx";

import { forgotPassword } from "../../services/public/authService.js";

function ForgotPassword({
  crestSrc = "/images/mogsosa-crest.png",
  backgroundImage = "/images/aerial-courtyard.webp",
  loginTo = "/login",
  onRequestReset = forgotPassword,
}) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sentToEmail, setSentToEmail] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();

    if (!trimmed) {
      setError("Email address is required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSubmitError("");

      await onRequestReset(trimmed);

      // Continue with your success handling...
      setSentToEmail(trimmed);
    } catch (err) {
      setSubmitError(
        err?.message || "Could not send reset link. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-ivory-50">
      <PageTitle title={"Forget Password | MOGSOSA"} />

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
            {/* Key Badge & Heading */}
            <div className="space-y-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-heritage-800/25 bg-[#fbf1f0] text-heritage-800">
                <KeyRound size={20} strokeWidth={2} />
              </div>

              <div className="space-y-1.5">
                <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
                  Reset your password
                </h1>
                <p className="text-sm sm:text-base text-ink-muted">
                  Enter the email address you registered with and we will send
                  you a link to choose a new password.
                </p>
              </div>
            </div>

            {/* Card: Form or Sent Confirmation */}
            <div className="rounded-2xl border border-ivory-300/80 bg-white p-6 sm:p-8 shadow-2xs">
              {sentToEmail ? (
                <div className="space-y-5">
                  <div className="rounded-xl border border-emerald-200/90 bg-[#edf8f1] p-4 sm:p-5 flex items-start gap-3">
                    <CheckCircle2
                      size={19}
                      strokeWidth={2}
                      className="mt-0.5 shrink-0 text-emerald-700"
                    />
                    <div className="space-y-1 text-sm text-emerald-950">
                      <p className="font-semibold text-emerald-900">
                        Check your inbox
                      </p>
                      <p className="leading-relaxed">
                        If an account exists for{" "}
                        <span className="font-semibold">{sentToEmail}</span>, we
                        have sent a password reset link. Check your spam or junk
                        folder if it does not appear within a few minutes.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSentToEmail("");
                        setSubmitError("");
                      }}
                      className="text-xs sm:text-sm font-semibold text-heritage-800 underline underline-offset-4 hover:text-heritage-950 cursor-pointer"
                    >
                      Use a different email address
                    </button>

                    <Link
                      to={loginTo}
                      className="inline-flex items-center justify-center rounded-xl bg-heritage-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-heritage-900"
                    >
                      Back to sign in
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="space-y-2">
                    <label
                      htmlFor="forgot-email"
                      className="block text-sm font-semibold text-heritage-950"
                    >
                      Email address <span className="text-heritage-800">*</span>
                    </label>
                    <input
                      id="forgot-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError("");
                        if (submitError) setSubmitError("");
                      }}
                      aria-invalid={Boolean(error)}
                      className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                    />
                    {error && (
                      <p className="text-xs font-medium text-red-700">
                        {error}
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
                      {submitting ? "Sending link..." : "Send reset link"}
                    </span>
                  </button>
                </form>
              )}
            </div>

            {/* Bottom Back to Sign In Link */}
            <p className="text-center text-sm text-ink-muted">
              Remembered it?{" "}
              <Link
                to={loginTo}
                className="font-semibold text-heritage-800 underline underline-offset-4 hover:text-heritage-950"
              >
                Back to sign in
              </Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}

export default ForgotPassword;