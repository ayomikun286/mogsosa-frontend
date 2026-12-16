
import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  getVerificationStatus,
  upgradeApplicantSession,
  submitInformationResponse,
} from "../../services/public/authService.js";

import PageTitle from "../../components/public/ui/PageTittle.jsx";

import {
  ArrowLeft,
  ArrowRight,
  Users,
  ShieldCheck,
  Lock,
  Clock,
  Mail,
  Check,
  CheckCircle2,
  IdCard,
  AlertCircle,
  HelpCircle,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

function maskEmail(email = "") {
  const [localPart, domain] = email.split("@");

  if (!localPart || !domain) return email;

  if (localPart.length <= 2) {
    return `${localPart[0] || ""}••@${domain}`;
  }

  return `${localPart[0]}••••${localPart[localPart.length - 1]}@${domain}`;
}

// Status values match the backend User model.
const STATUS_META = {
  pending_email_verification: {
    pillLabel: "Pending email verification",
    pillIcon: Clock,
    pillClasses: "border-amber-300/80 bg-[#fcf5e8] text-amber-900",
    stepIndex: 1,
    activeStepNote: "in progress",
    activeNodeClasses:
      "border-2 border-amber-600/80 bg-[#fcf5e8] text-amber-800",
    activeStepIcon: Mail,
  },

  pending_approval: {
    pillLabel: "Pending class-set verification",
    pillIcon: Clock,
    pillClasses: "border-amber-300/80 bg-[#fcf5e8] text-amber-900",
    stepIndex: 2,
    activeStepNote: "in progress",
    activeNodeClasses:
      "border-2 border-amber-600/80 bg-[#fcf5e8] text-amber-800",
    activeStepIcon: Clock,
  },

  more_information_requested: {
    pillLabel: "Additional information required",
    pillIcon: HelpCircle,
    pillClasses: "border-sky-300/90 bg-[#f2f7fc] text-sky-900",
    stepIndex: 2,
    activeStepNote: "needs your reply",
    activeNodeClasses:
      "border-2 border-sky-700/80 bg-[#f2f7fc] text-sky-800",
    activeStepIcon: HelpCircle,
  },

  active: {
    pillLabel: "Approved",
    pillIcon: CheckCircle2,
    pillClasses: "border-emerald-300/90 bg-[#edf8f1] text-emerald-800",
    stepIndex: 4,
    activeStepNote: "",
    activeNodeClasses: "",
    activeStepIcon: Check,
  },

  rejected: {
    pillLabel: "Application declined",
    pillIcon: AlertCircle,
    pillClasses: "border-red-300 bg-red-50 text-red-800",
    stepIndex: 3,
    activeStepNote: "",
    activeNodeClasses: "border-2 border-red-600 bg-red-50 text-red-700",
    activeStepIcon: IdCard,
  },
};

function PendingVerification({
  crestSrc = "/images/mogsosa-crest.png",
  backgroundImage = "/images/aerial-courtyard.webp",
  memberAreaTo = "/dashboard/member",
  onSubmitVerifierReply = submitInformationResponse,
}) {
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [portalLoading, setPortalLoading] = useState(false);
  const [portalError, setPortalError] = useState("");

  const [verifierReply, setVerifierReply] = useState("");
  const [replySubmitting, setReplySubmitting] = useState(false);
  const [replyFeedback, setReplyFeedback] = useState("");
  const [replyError, setReplyError] = useState("");

  // Fetch the currently authenticated applicant's information.
  const loadApplication = useCallback(
    async (showLoader = true) => {
      try {
        if (showLoader) {
          setLoading(true);
        }

        setLoadError("");

        const data = await getVerificationStatus();

        // Supports either { application: {...} } or a direct application object.
        const applicationData = data?.application || data;

        if (!applicationData?.status) {
          throw new Error(
            "Your application details could not be retrieved. Please try again."
          );
        }

        setApplication(applicationData);
      } catch (error) {
        if (error?.status === 401 || error?.status === 403) {
          navigate("/login", { replace: true });
          return;
        }

        setLoadError(
          error?.message ||
          "Unable to retrieve your application details. Please try again."
        );
      } finally {
        if (showLoader) {
          setLoading(false);
        }
      }
    },
    [navigate]
  );

  // Initial load and automatic status polling.
  useEffect(() => {
    loadApplication(true);

    const pollingInterval = setInterval(() => {
      loadApplication(false);
    }, 10000);

    return () => clearInterval(pollingInterval);
  }, [loadApplication, retryCount]);

  const handleRetry = () => {
    setRetryCount((previous) => previous + 1);
  };

  // Upgrade approved applicant session.
  const handleGoToPortal = async () => {
    if (portalLoading) return;

    try {
      setPortalLoading(true);
      setPortalError("");

      await upgradeApplicantSession();

      navigate(memberAreaTo, { replace: true });
    } catch (err) {
      if (err?.status === 401) {
        navigate("/login", { replace: true });
        return;
      }

      setPortalError(
        err?.message ||
        "Could not open the portal right now. Please try again."
      );
    } finally {
      setPortalLoading(false);
    }
  };

  // Loading screen.
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ivory-50 px-6">
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <LoaderCircle
              size={38}
              className="animate-spin text-heritage-800"
            />
          </div>

          <div className="space-y-1">
            <h1 className="font-heading text-xl font-semibold text-heritage-950">
              Loading your application
            </h1>

            <p className="text-sm text-ink-muted">
              Please wait while we retrieve your registration details.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Error screen.
  if (loadError || !application) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ivory-50 px-6">
        <div className="w-full max-w-md rounded-2xl border border-ivory-300 bg-white p-7 sm:p-9 text-center shadow-2xs space-y-5">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-700">
            <AlertCircle size={23} />
          </div>

          <div className="space-y-2">
            <h1 className="font-heading text-2xl font-semibold text-heritage-950">
              Unable to load your application
            </h1>

            <p className="text-sm leading-relaxed text-ink-muted">
              {loadError ||
                "We could not retrieve your registration details."}
            </p>
          </div>

          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-heritage-800 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-heritage-900 cursor-pointer"
          >
            <RefreshCw size={16} />
            Try again
          </button>

          <div>
            <Link
              to="/"
              className="text-sm font-semibold text-heritage-950 hover:text-heritage-800"
            >
              Return to website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Resolve status safely.
  const statusKey = STATUS_META[application.status]
    ? application.status
    : "pending_email_verification";

  const currentMeta = STATUS_META[statusKey];
  const PillIcon = currentMeta.pillIcon;
  const activeStepIndex = currentMeta.stepIndex;

  // Find pending and answered information requests.
  const pendingInformationRequest = application?.informationRequests?.find(
    (request) => request.status === "pending"
  );

  const latestAnsweredInformationRequest = [
    ...(application?.informationRequests || []),
  ]
    .filter((request) => request.status === "answered")
    .sort(
      (a, b) =>
        new Date(b.respondedAt || 0) - new Date(a.respondedAt || 0)
    )[0];

  const setTitle = application?.yearSet?.name || "Graduating class";

  const isApproved = statusKey === "active";
  const isRejected = statusKey === "rejected";

  const timelineSteps = [
    {
      id: "submitted",
      label: "Application submitted",
      icon: Check,
    },
    {
      id: "email",
      label: "Email address confirmed",
      icon: Mail,
    },
    {
      id: "set_verification",
      label: "Verification by your graduating class",
      icon: Clock,
    },
    {
      id: "decision",
      label: "Membership decision",
      icon: IdCard,
    },
  ];

  // Submit applicant's response.
  const handleReplySubmit = async (e) => {
    e.preventDefault();

    if (
      !verifierReply.trim() ||
      replySubmitting ||
      !onSubmitVerifierReply ||
      !pendingInformationRequest
    ) {
      return;
    }

    try {
      setReplySubmitting(true);
      setReplyError("");
      setReplyFeedback("");

      await onSubmitVerifierReply(verifierReply.trim());

      setVerifierReply("");

      // Refresh application so the answered request is displayed.
      await loadApplication(false);

      setReplyFeedback(
        "Your response has been submitted successfully."
      );
    } catch (err) {
      setReplyError(
        err?.message ||
        "Could not send your reply right now. Please try again."
      );
    } finally {
      setReplySubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-ivory-50">
      <PageTitle title={"Pending verification | MOGSOSA"} />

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

      {/* Right Status Area */}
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
        <main className="flex-1 px-6 sm:px-15 py-10 sm:py-12">
          <div className="mx-auto max-w-2xl space-y-7">
            {/* Top Status Badge & Page Heading */}
            <div className="space-y-4">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-full border ${isApproved
                    ? "border-emerald-300/90 bg-[#edf8f1] text-emerald-700"
                    : isRejected
                      ? "border-red-300 bg-red-50 text-red-700"
                      : "border-heritage-800/25 bg-[#fbf1f0] text-heritage-800"
                  }`}
              >
                {isApproved ? (
                  <CheckCircle2 size={21} strokeWidth={2} />
                ) : isRejected ? (
                  <AlertCircle size={21} strokeWidth={2} />
                ) : (
                  <Clock size={21} strokeWidth={2} />
                )}
              </div>

              <div className="space-y-1.5">
                <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
                  Your application status
                </h1>

                <p className="text-sm sm:text-base text-ink-muted">
                  See where your membership application is, and answer any
                  question from your set&apos;s verifier.
                </p>
              </div>
            </div>

            {/* Application Status Card */}
            <div className="rounded-2xl border border-ivory-300/80 bg-white p-6 sm:p-8 shadow-2xs space-y-6">
              {/* Card Header */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-heading text-xl sm:text-2xl font-semibold text-heritage-950">
                  {setTitle} application
                </h2>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold ${currentMeta.pillClasses}`}
                >
                  <PillIcon size={13} strokeWidth={2} />
                  <span>{currentMeta.pillLabel}</span>
                </span>
              </div>

              {/* Status: Approved */}
              {isApproved && (
                <div className="space-y-5">

                  <div className="rounded-2xl border border-emerald-200/90 bg-[#edf8f1] p-5 sm:p-6 space-y-4">
                    <div className="flex items-start gap-3.5">
                      <CheckCircle2
                        size={20}
                        strokeWidth={2}
                        className="mt-0.5 shrink-0 text-emerald-700"
                      />

                      <div className="space-y-1">
                        <p className="text-sm sm:text-base font-semibold text-emerald-900 leading-snug">
                          Welcome to MOGSOSA. You are now a verified member.
                        </p>

                        <p className="text-xs sm:text-sm text-emerald-800">
                          Your membership application has been approved successfully.
                        </p>
                      </div>
                    </div>

                    {application?.applicant?.alumniId && (
                      <div className="rounded-xl border border-emerald-200 bg-white/80 p-4">
                        <div className="flex items-center gap-2 text-emerald-800">
                          <IdCard size={18} />

                          <p className="text-xs font-semibold uppercase tracking-wide">
                            Your MOGSOSA Alumni ID
                          </p>
                        </div>

                        <p className="mt-2 text-xl sm:text-2xl font-bold tracking-wider text-heritage-950">
                          {application.applicant.alumniId}
                        </p>

                        <p className="mt-1 text-xs text-ink-muted">
                          Keep this ID safe. It uniquely identifies your alumni membership.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={handleGoToPortal}
                      disabled={portalLoading}
                      className="inline-flex items-center gap-2 rounded-xl bg-heritage-800 px-6 py-3.5 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-900 cursor-pointer disabled:opacity-60"
                    >
                      {portalLoading && (
                        <LoaderCircle size={16} className="animate-spin" />
                      )}

                      <span>
                        {portalLoading ? "Opening portal..." : "Go to portal"}
                      </span>

                      {!portalLoading && (
                        <ArrowRight size={16} strokeWidth={2} />
                      )}
                    </button>

                    {portalError && (
                      <p className="text-xs font-medium text-red-700">
                        {portalError}
                      </p>
                    )}
                  </div>

                </div>
              )}

              {/* Status: Rejected */}
              {isRejected && (
                <div className="flex items-start gap-3 text-sm sm:text-[15px] leading-relaxed text-red-800">
                  <AlertCircle size={18} className="mt-1 shrink-0" />
                  <p>
                    Your membership application has been declined. Please
                    contact the association for further information.
                  </p>
                </div>
              )}

              {/* Status: Pending email verification */}
              {statusKey === "pending_email_verification" && (
                <div className="space-y-4">
                  <div className="flex items-start gap-3 text-sm sm:text-[15px] leading-relaxed text-heritage-950">
                    <Mail
                      size={18}
                      strokeWidth={1.9}
                      className="mt-1 shrink-0 text-amber-800"
                    />

                    <p>
                      Please open the confirmation link we sent to{" "}
                      <span className="font-semibold">
                        {maskEmail(application?.applicant?.email || "")}
                      </span>
                      . Your set&apos;s verifier will only see your application
                      after that.
                    </p>
                  </div>

                  <div>
                    <Link
                      to={`/verify-email?email=${encodeURIComponent(
                        application?.applicant?.email || ""
                      )}`}
                      className="inline-flex items-center gap-2 rounded-xl border border-ivory-300 bg-[#f6f1e7] px-4 py-2.5 text-xs sm:text-sm font-semibold text-heritage-950 transition-colors hover:bg-[#ede6d7]"
                    >
                      <span>Email confirmation help</span>
                    </Link>
                  </div>
                </div>
              )}

              {/* Status: Pending class-set verification */}
              {statusKey === "pending_approval" && (
                <div className="flex items-start gap-3 text-sm sm:text-[15px] leading-relaxed text-heritage-950">
                  <ShieldCheck
                    size={18}
                    strokeWidth={1.9}
                    className="mt-1 shrink-0 text-amber-800"
                  />

                  <p>
                    Your email is confirmed. Your application is now with the{" "}
                    <span className="font-semibold">{setTitle}</span> verifier
                    for review. We will notify you once a decision is made.
                  </p>
                </div>
              )}

              {/* Status: Additional information required */}
              {statusKey === "more_information_requested" && (
                <div className="space-y-5">
                  {/* Show the question and reply form only while a request is pending. */}
                  {pendingInformationRequest && (
                    <>
                      <div className="rounded-2xl border border-sky-200/90 bg-[#f2f7fc] p-5 sm:p-6 space-y-3">
                        <div className="flex items-center gap-2 text-sm font-semibold text-sky-900">
                          <HelpCircle
                            size={17}
                            strokeWidth={2}
                            className="shrink-0 text-sky-800"
                          />

                          <span>
                            Your set&apos;s verifier has asked a question
                          </span>
                        </div>

                        <blockquote className="ml-1.5 border-l-2 border-sky-300 pl-3.5 text-sm sm:text-[15px] leading-relaxed text-heritage-950">
                          {pendingInformationRequest.message}
                        </blockquote>
                      </div>

                      <form onSubmit={handleReplySubmit} className="space-y-3">
                        <label
                          htmlFor="verifier-reply-input"
                          className="block text-sm font-semibold text-heritage-950"
                        >
                          Your reply
                        </label>

                        <textarea
                          id="verifier-reply-input"
                          rows={3}
                          maxLength={500}
                          placeholder="Write your answer for your graduating class's verifier..."
                          value={verifierReply}
                          disabled={replySubmitting}
                          onChange={(e) => {
                            setVerifierReply(e.target.value);

                            if (replyError) {
                              setReplyError("");
                            }
                          }}
                          className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-3 text-sm text-heritage-950 placeholder:text-ink-muted focus:border-heritage-800 focus:outline-none disabled:opacity-60"
                        />

                        <div className="text-right text-xs text-ink-muted">
                          {verifierReply.length}/500 characters
                        </div>

                        {replyError && (
                          <p className="text-xs font-medium text-red-700">
                            {replyError}
                          </p>
                        )}

                        {replyFeedback && (
                          <p className="text-xs font-medium text-emerald-700">
                            {replyFeedback}
                          </p>
                        )}

                        <div>
                          <button
                            type="submit"
                            disabled={
                              replySubmitting ||
                              !verifierReply.trim() ||
                              !onSubmitVerifierReply
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-heritage-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-heritage-900 cursor-pointer disabled:opacity-50"
                          >
                            {replySubmitting && (
                              <LoaderCircle
                                size={15}
                                className="animate-spin"
                              />
                            )}

                            {replySubmitting
                              ? "Sending reply..."
                              : "Send reply"}
                          </button>
                        </div>
                      </form>
                    </>
                  )}

                  {/* Show confirmation after the backend marks the request answered. */}
                  {!pendingInformationRequest &&
                    latestAnsweredInformationRequest && (
                      <div className="rounded-2xl border border-emerald-200 bg-[#edf8f1] p-5 sm:p-6 space-y-4">
                        <div className="flex items-start gap-3">
                          <CheckCircle2
                            size={21}
                            className="mt-0.5 shrink-0 text-emerald-700"
                          />

                          <div className="space-y-1">
                            <h3 className="text-sm sm:text-base font-semibold text-emerald-900">
                              Response submitted successfully
                            </h3>

                            <p className="text-sm leading-relaxed text-emerald-800">
                              Your response has been received and is awaiting
                              review by your graduating class&apos;s verifier.
                            </p>
                          </div>
                        </div>

                        <div className="space-y-2 border-t border-emerald-200 pt-4">
                          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-900">
                            Verifier&apos;s question
                          </p>

                          <p className="text-sm leading-relaxed text-heritage-950">
                            {latestAnsweredInformationRequest.message}
                          </p>
                        </div>

                        <div className="space-y-2">
                          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-900">
                            Your submitted response
                          </p>

                          <blockquote className="rounded-xl border border-emerald-200 bg-white/80 p-4 text-sm leading-relaxed text-heritage-950">
                            {latestAnsweredInformationRequest.response}
                          </blockquote>
                        </div>

                        <p className="text-xs text-emerald-800">
                          You do not need to submit another response. Please
                          wait while your application is reviewed.
                        </p>
                      </div>
                    )}

                  {/* Fallback when neither request is available. */}
                  {!pendingInformationRequest &&
                    !latestAnsweredInformationRequest && (
                      <div className="rounded-xl border border-sky-200 bg-[#f2f7fc] p-5">
                        <p className="text-sm leading-relaxed text-sky-900">
                          Your application requires additional information.
                          Please refresh your application details shortly.
                        </p>
                      </div>
                    )}
                </div>
              )}

              {/* Divider & Vertical 4-Step Verification Timeline */}
              <div className="border-t border-ivory-200/90 pt-6">
                <ol className="relative space-y-6">
                  {timelineSteps.map((step, index) => {
                    const isCompleted = isApproved || index < activeStepIndex;

                    const isCurrent =
                      !isApproved && !isRejected && index === activeStepIndex;

                    const IconComponent = isCurrent
                      ? currentMeta.activeStepIcon
                      : step.icon;

                    const isLast = index === timelineSteps.length - 1;

                    return (
                      <li
                        key={step.id}
                        className="relative flex items-center gap-4"
                      >
                        {!isLast && (
                          <span
                            aria-hidden="true"
                            className={`absolute left-[17px] top-9 h-6 w-px ${isCompleted ? "bg-heritage-800" : "bg-ivory-300"
                              }`}
                          />
                        )}

                        <span
                          className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${isCompleted
                              ? "bg-heritage-800 text-white"
                              : isCurrent
                                ? currentMeta.activeNodeClasses
                                : "border border-ivory-300 bg-white text-ink-muted"
                            }`}
                        >
                          {isCompleted ? (
                            <Check size={15} strokeWidth={2.5} />
                          ) : (
                            <IconComponent size={15} strokeWidth={2} />
                          )}
                        </span>

                        <div className="flex flex-wrap items-baseline gap-2">
                          <span
                            className={`text-sm sm:text-[15px] ${isCompleted || isCurrent
                                ? "font-semibold text-heritage-950"
                                : "font-medium text-ink-muted"
                              }`}
                          >
                            {step.label}
                          </span>

                          {isCurrent && currentMeta.activeStepNote && (
                            <span className="text-xs font-medium text-ink-muted">
                              {currentMeta.activeStepNote}
                            </span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Verification Disclaimer Callout */}
              {!isApproved && !isRejected && (
                <div className="rounded-xl border border-ivory-300/80 bg-[#f6f2ea] px-4 py-3.5 sm:px-5 sm:py-4 flex items-start gap-3 text-xs sm:text-sm leading-relaxed text-ink-muted">
                  <AlertCircle
                    size={17}
                    strokeWidth={2}
                    className="mt-0.5 shrink-0 text-heritage-800"
                  />

                  <p>
                    Submitting an application does not make you a verified
                    member. Only your graduating class&apos;s verifier can
                    approve your membership.
                  </p>
                </div>
              )}
            </div>

            {/* Bottom Actions Row */}
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/faqs"
                className="inline-flex items-center justify-center rounded-xl border border-ivory-300 bg-[#f6f1e7] px-5 py-3 text-sm font-semibold text-heritage-950 transition-colors hover:bg-[#ede6d7]"
              >
                Questions about verification
              </Link>

              <Link
                to="/"
                className="text-sm font-semibold text-heritage-950 transition-colors hover:text-heritage-800"
              >
                Return to the website
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default PendingVerification;
