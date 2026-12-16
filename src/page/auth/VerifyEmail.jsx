import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  ShieldCheck,
  Lock,
  Mail,
  Clock,
  CheckCircle2,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import PageTitle from "../../components/public/ui/PageTittle.jsx";


import {
  resendVerificationEmail,
  changeRegistrationEmail,
} from "../../services/public/authService.js";


function maskEmail(email = "") {
  const [localPart, domain] = email.split("@");
  if (!localPart || !domain) return email;
  if (localPart.length <= 2) {
    return `${localPart[0] || ""}••@${domain}`;
  }
  return `${localPart[0]}••••${localPart[localPart.length - 1]}@${domain}`;
}

function VerifyEmail({
  crestSrc = "/images/mogsosa-crest.png",
  backgroundImage = "/images/aerial-courtyard.webp",
  email: defaultEmail = "demo.applicant@example.org",
  statusLabel = "Pending class-set verification",
  statusRoute = "/pending-verification",
  onResendConfirmation = resendVerificationEmail,
}) {
  const [searchParams] = useSearchParams();
  const initialEmail = searchParams.get("email") || defaultEmail;


  const [registrationEmail, setRegistrationEmail] = useState(initialEmail);

  const [isChangingEmail, setIsChangingEmail] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [password, setPassword] = useState("");
  const [changingEmail, setChangingEmail] = useState(false);
  const [changeError, setChangeError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailInput, setEmailInput] = useState(initialEmail);
  const [resending, setResending] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [countdown, setCountdown] = useState(60);
  const displayEmail = maskEmail(registrationEmail);


  const formattedCountdown = `${String(
    Math.floor(countdown / 60)
  ).padStart(2, "0")}:${String(countdown % 60).padStart(2, "0")}`;

  const handleResendSubmit = async (e) => {
    e.preventDefault();
    const trimmed = emailInput.trim();

    if (!trimmed) {
      setErrorMsg("Please enter your email address.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    try {
      setResending(true);
      setErrorMsg("");
      setFeedback("");

      if (onResendConfirmation) {
        await onResendConfirmation(trimmed);
      }

      setFeedback(
        `A new confirmation link has been sent to ${maskEmail(trimmed)}.`
      );
      setCountdown(60);
    } catch (err) {
      setErrorMsg(
        err?.message || "Could not send the confirmation email. Please try again."
      );
    } finally {
      setResending(false);
    }
  };



  const handleChangeEmail = async (e) => {
    e.preventDefault();

    const trimmedNewEmail = newEmail.trim().toLowerCase();

    if (!password) {
      setChangeError("Please enter your account password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedNewEmail)) {
      setChangeError("Please enter a valid new email address.");
      return;
    }

    if (trimmedNewEmail === registrationEmail.toLowerCase()) {
      setChangeError("Your new email must be different from your current email.");
      return;
    }

    try {
      setChangingEmail(true);
      setChangeError("");
      setFeedback("");
      setErrorMsg("");

      await changeRegistrationEmail({
        currentEmail: registrationEmail,
        newEmail: trimmedNewEmail,
        password,
      });

      setRegistrationEmail(trimmedNewEmail);
      setEmailInput(trimmedNewEmail);

      setNewEmail("");
      setPassword("");

      setCountdown(60);
      setFeedback(
        `Your email has been changed. A new verification link has been sent to ${maskEmail(trimmedNewEmail)}.`
      );

      setIsChangingEmail(false);
    } catch (err) {
      setChangeError(
        err?.message || "Unable to change your email address. Please try again."
      );
    } finally {
      setChangingEmail(false);
    }
  };



  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-ivory-50">
      <PageTitle title={"Verify Email | MOGSOSA"} />

      {/* Left Brand & Value Proposition Panel */}
      <aside className="hidden relative lg:col-span-6 xl:col-span-5 bg-heritage-950 text-white overflow-hidden lg:sticky lg:top-0 lg:h-screen lg:flex flex-col justify-between p-8 sm:p-10 lg:p-11">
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

      {/* Right Verification Help Area */}
      <div className="lg:col-span-7 xl:col-span-7 flex flex-col lg:px-12 xl:ox-12">
        {/* Top Utility Bar */}
        <div className="flex items-center justify-end px-6 sm:px-15 py-4 border-b border-ivory-200/80 bg-ivory-50">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-heritage-950 transition-colors hover:text-heritage-800"
          >
            <ArrowLeft size={15} strokeWidth={2} />
            <span>Back to website</span>
          </Link>
        </div>

        {/* Main Workspace */}
        <main className="flex-1 px-6 sm:px-10 py-10 sm:py-12">
          <div className="mx-auto max-w-2xl space-y-7">
            {/* Mail Badge & Heading */}
            <div className="space-y-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-heritage-800/25 bg-[#fbf1f0] text-heritage-800">
                <Mail size={20} strokeWidth={2} />
              </div>

              <div className="space-y-1.5">
                <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
                  Confirm your email address
                </h1>
                <p className="text-sm sm:text-base text-ink-muted">
                  Open the link we sent to finish creating your account.
                </p>
              </div>
            </div>

            {/* Main Verification Guide & Resend Card */}
            <div className="rounded-2xl border border-ivory-300/80 bg-white p-6 sm:p-8 shadow-2xs space-y-6">
              {/* Sent-To Line + Status Pill */}
              <div className="space-y-3">
                <p className="text-sm sm:text-[15px] text-heritage-950">
                  We sent a link to{" "}
                  <span className="font-semibold">{displayEmail}</span>.
                </p>

                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-[#fcf5e8] px-3.5 py-1 text-xs font-semibold text-amber-900">
                    <Clock size={13} strokeWidth={2} />
                    <span>{statusLabel}</span>
                  </span>
                </div>
              </div>

              {/* Confirmed Status Link Card */}
              <Link
                to={statusRoute}
                className="flex items-center gap-2.5 rounded-xl border border-ivory-300/80 bg-[#fcfaf7] px-4 py-3.5 text-sm font-semibold text-heritage-950 transition-colors hover:bg-ivory-100"
              >
                <CheckCircle2
                  size={17}
                  strokeWidth={2}
                  className="shrink-0 text-emerald-700"
                />
                <span>Your email is confirmed: see your status</span>
              </Link>

              {/* Numbered Steps (1, 2, 3) */}
              <ol className="space-y-4 pt-1">
                <li className="flex items-start gap-3.5 text-sm text-heritage-950">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-heritage-800 text-xs font-semibold text-white">
                    1
                  </span>
                  <span className="pt-0.5 leading-relaxed">
                    Open the email from MOGSOSA. It may take a few minutes to
                    arrive.
                  </span>
                </li>

                <li className="flex items-start gap-3.5 text-sm text-heritage-950">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-heritage-800 text-xs font-semibold text-white">
                    2
                  </span>
                  <span className="pt-0.5 leading-relaxed">
                    Select the &ldquo;Confirm my email&rdquo; button in the
                    message.
                  </span>
                </li>

                <li className="flex items-start gap-3.5 text-sm text-heritage-950">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-heritage-800 text-xs font-semibold text-white">
                    3
                  </span>
                  <span className="pt-0.5 leading-relaxed">
                    Your application then goes to your graduating set&apos;s
                    verifier.
                  </span>
                </li>
              </ol>

              {/* Helper Callout */}
              <div className="rounded-xl border border-ivory-300/80 bg-[#f6f2ea] px-4 py-3.5 text-xs sm:text-sm leading-relaxed text-ink-muted">
                Cannot find it? Check your spam or junk folder, or ask for the
                email again below.
              </div>

              {/* Send Confirmation Email Again Form */}
              {/* Email Management Section */}
              {!isChangingEmail ? (
                <form
                  onSubmit={handleResendSubmit}
                  noValidate
                  className="space-y-4 pt-1"
                >
                  <h2 className="font-heading text-lg sm:text-xl font-semibold text-heritage-950">
                    Send the confirmation email again
                  </h2>

                  <div className="space-y-2">
                    <label
                      htmlFor="verify-email-input"
                      className="block text-sm font-semibold text-heritage-950"
                    >
                      Email address <span className="text-heritage-800">*</span>
                    </label>

                    <input
                      id="verify-email-input"
                      type="email"
                      value={emailInput}
                      onChange={(e) => {
                        setEmailInput(e.target.value);
                        if (errorMsg) setErrorMsg("");
                        if (feedback) setFeedback("");
                      }}
                      aria-invalid={Boolean(errorMsg)}
                      className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                    />

                    {errorMsg && (
                      <p className="text-xs font-medium text-red-700">{errorMsg}</p>
                    )}

                    {feedback && (
                      <p className="text-xs font-medium text-emerald-700">{feedback}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={resending || countdown > 0}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-heritage-800 px-5 py-3.5 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-900 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {resending ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : countdown > 0 ? (
                      <Clock size={16} />
                    ) : null}

                    <span>
                      {resending
                        ? "Sending..."
                        : countdown > 0
                          ? `Resend available in ${formattedCountdown}`
                          : "Send the confirmation email again"}
                    </span>
                  </button>

                  <div className="pt-1 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setIsChangingEmail(true);
                        setErrorMsg("");
                        setFeedback("");
                      }}
                      className="text-sm font-semibold text-heritage-950 transition-colors hover:text-heritage-800 cursor-pointer"
                    >
                      Use a different email address
                    </button>
                  </div>
                </form>
              ) : (
                <form
                  onSubmit={handleChangeEmail}
                  noValidate
                  className="space-y-4 pt-1"
                >
                  <div className="space-y-1">
                    <h2 className="font-heading text-lg sm:text-xl font-semibold text-heritage-950">
                      Change your email address
                    </h2>

                    <p className="text-sm text-ink-muted">
                      Enter your current email, account password and the new email address
                      you want to use.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="current-email"
                      className="block text-sm font-semibold text-heritage-950"
                    >
                      Current email address
                    </label>

                    <input
                      id="current-email"
                      type="email"
                      value={registrationEmail}
                      readOnly
                      className="w-full rounded-xl border border-ivory-300 bg-ivory-100 px-4 py-2.5 text-sm text-heritage-950 outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="change-email-password"
                      className="block text-sm font-semibold text-heritage-950"
                    >
                      Account password <span className="text-heritage-800">*</span>
                    </label>

                    <div className="relative">
                      <input
                        id="change-email-password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (changeError) setChangeError("");
                        }}
                        autoComplete="current-password"
                        placeholder="Enter your account password"
                        className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 pr-12 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute inset-y-0 right-3 flex items-center text-ink-muted transition-colors hover:text-heritage-800"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="new-email"
                      className="block text-sm font-semibold text-heritage-950"
                    >
                      New email address <span className="text-heritage-800">*</span>
                    </label>

                    <input
                      id="new-email"
                      type="email"
                      value={newEmail}
                      onChange={(e) => {
                        setNewEmail(e.target.value);
                        if (changeError) setChangeError("");
                      }}
                      autoComplete="email"
                      placeholder="Enter your new email address"
                      className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                    />
                  </div>

                  {changeError && (
                    <p className="text-xs font-medium text-red-700">
                      {changeError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={changingEmail}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-heritage-800 px-5 py-3.5 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-900 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {changingEmail && (
                      <Loader2 size={16} className="animate-spin" />
                    )}

                    {changingEmail ? "Updating email..." : "Change email address"}
                  </button>

                  <div className="pt-1 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setIsChangingEmail(false);
                        setNewEmail("");
                        setPassword("");
                        setChangeError("");
                      }}
                      disabled={changingEmail}
                      className="text-sm font-semibold text-heritage-950 transition-colors hover:text-heritage-800 cursor-pointer disabled:opacity-50"
                    >
                      Back to email verification
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Bottom Already Confirmed Link */}
            <p className="text-center text-sm text-ink-muted">
              Already confirmed?{" "}
              <Link
                to={statusRoute}
                className="font-semibold text-heritage-800 underline underline-offset-4 hover:text-heritage-950"
              >
                See your application status
              </Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}

export default VerifyEmail;