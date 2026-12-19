
import React, { useEffect, useState } from "react";
import {
  X,
  Clock,
  Users,
  School,
  MapPin,
  FileText,
  Check,
  HelpCircle,
  History,
  LoaderCircle,
} from "lucide-react";

import RequestInfoModal from "./RequestInfoModal.jsx";

function ApplicantReviewDrawer({
  applicant,
  onClose = () => {},
  onApprove = () => {},
  onRequestInfo = () => {},
  onReject = () => {},
  actionLoading = null,
}) {
  const [infoModalOpen, setInfoModalOpen] = useState(false);

  useEffect(() => {
    setInfoModalOpen(false);
  }, [applicant?.id]);

  useEffect(() => {
    if (!applicant) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        if (infoModalOpen) {
          setInfoModalOpen(false);
        } else {
          onClose();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [applicant, infoModalOpen, onClose]);

  if (!applicant) return null;

  const isBusy = Boolean(actionLoading);

  const isPendingApproval = applicant.status === "to_review";
  const isWaitingApplicant = applicant.status === "waiting_applicant";
  const isAwaitingEmail = applicant.status === "awaiting_email";

  const isApproved =
    applicant.status === "completed" &&
    applicant.statusLabel === "Approved";

  const isRejected =
    applicant.status === "completed" &&
    applicant.statusLabel === "Rejected";

  const historyItems = applicant.history || [
    {
      id: "hist-submitted",
      title: "Application submitted",
      actor: applicant.name,
      timestamp: applicant.submitted || "",
    },
  ];

  const informationRequests = applicant.informationRequests || [];

  const statusText =
    applicant.status === "to_review"
      ? "Pending class-set verification"
      : applicant.statusLabel || "Pending class-set verification";

  const handleSendQuestion = async (questionText) => {
    const result = await onRequestInfo(applicant, questionText);

    if (result !== false) {
      setInfoModalOpen(false);
    }
  };

  const renderLoader = () => (
    <LoaderCircle size={16} className="animate-spin" />
  );

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleString("en-NG", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const getRequesterName = (request) => {
    const requester = request.requestedBy;

    if (!requester) return "Association reviewer";
    if (typeof requester === "string") return "Association reviewer";

    return (
      requester.name ||
      [requester.firstName, requester.lastName].filter(Boolean).join(" ") ||
      "Association reviewer"
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-drawer-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/15 backdrop-blur-[3px] transition-opacity"
        onClick={isBusy ? undefined : onClose}
      />

      {/* Drawer */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-ivory-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-ivory-200/80 px-6 py-5">
          <div className="space-y-1.5">
            <h2
              id="review-drawer-title"
              className="font-heading text-2xl font-semibold tracking-tight text-heritage-950"
            >
              {applicant.name}
            </h2>

            <p className="text-xs text-ink-muted sm:text-sm">
              Submitted{" "}
              {applicant.submittedFull || applicant.submitted || "—"}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                  isApproved
                    ? "border-green-200 bg-green-50 text-green-800"
                    : isRejected
                    ? "border-red-200 bg-red-50 text-red-800"
                    : "border-amber-300/90 bg-[#fcf5e8] text-amber-900"
                }`}
              >
                <Clock size={12} />
                <span>{statusText}</span>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            aria-label="Close review panel"
            className="cursor-pointer rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-ivory-100 hover:text-heritage-950 disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {/* Applicant Details */}
          <div className="divide-y divide-ivory-200/80 rounded-2xl border border-ivory-200 bg-white">
            <div className="flex items-start gap-3 p-4">
              <Users
                size={17}
                strokeWidth={1.8}
                className="mt-0.5 shrink-0 text-heritage-800"
              />
              <div className="space-y-0.5">
                <p className="text-xs text-ink-muted">Graduating set</p>
                <p className="text-sm font-semibold text-heritage-950">
                  {applicant.setName || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4">
              <School
                size={17}
                strokeWidth={1.8}
                className="mt-0.5 shrink-0 text-heritage-800"
              />
              <div className="space-y-0.5">
                <p className="text-xs text-ink-muted">Years at school</p>
                <p className="text-sm font-semibold text-heritage-950">
                  {applicant.yearsAtSchool || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4">
              <MapPin
                size={17}
                strokeWidth={1.8}
                className="mt-0.5 shrink-0 text-heritage-800"
              />
              <div className="space-y-0.5">
                <p className="text-xs text-ink-muted">Lives in</p>
                <p className="text-sm font-semibold text-heritage-950">
                  {applicant.livesIn || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4">
              <FileText
                size={17}
                strokeWidth={1.8}
                className="mt-0.5 shrink-0 text-heritage-800"
              />
              <div className="space-y-0.5">
                <p className="text-xs text-ink-muted">
                  To help you recognise them
                </p>
                <p className="text-sm font-semibold leading-relaxed text-heritage-950">
                  {applicant.recognitionNote ||
                    "No recognition note provided."}
                </p>
              </div>
            </div>
          </div>

          {/* Privacy Note */}
          <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
            Contact details are hidden from verifiers. Questions go to the
            applicant through the association.
          </p>

          {/* Decision Section */}
          <section className="space-y-3">
            <h3 className="font-heading text-lg font-semibold text-heritage-950">
              Decision
            </h3>

            <div className="space-y-2.5">
              {isPendingApproval && (
                <>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onApprove(applicant)}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-heritage-800 px-4 py-3 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-900 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {actionLoading === "approve" ? (
                      renderLoader()
                    ) : (
                      <Check size={16} strokeWidth={2.2} />
                    )}
                    <span>
                      {actionLoading === "approve" ? "Approving..." : "Approve"}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setInfoModalOpen(true)}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-ivory-300 bg-[#faf7f2] px-4 py-3 text-sm font-semibold text-heritage-950 transition-colors hover:border-heritage-800/40 hover:bg-ivory-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <HelpCircle size={16} strokeWidth={1.8} />
                    <span>Request more information</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onReject(applicant)}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-200/80 bg-[#fdf7f6] px-4 py-3 text-sm font-semibold text-red-800 transition-colors hover:bg-[#f9e7e6] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {actionLoading === "reject" ? (
                      renderLoader()
                    ) : (
                      <X size={16} strokeWidth={2} />
                    )}
                    <span>
                      {actionLoading === "reject" ? "Rejecting..." : "Reject"}
                    </span>
                  </button>
                </>
              )}

              {isWaitingApplicant && (
                <p className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
                  Waiting for the applicant to provide the requested information.
                </p>
              )}

              {isAwaitingEmail && (
                <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                  This applicant has not completed email verification.
                </p>
              )}

              {isApproved && (
                <p className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
                  This application has been approved. Member management is
                  available from the Members page.
                </p>
              )}

              {isRejected && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                  This application was rejected.
                </p>
              )}
            </div>
          </section>

          {/* Information Requests */}
          <section className="space-y-3 border-t border-ivory-200/80 pt-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-heritage-950">
                <HelpCircle size={16} className="text-ink-muted" />
                Information Requests
              </h3>

              <span className="rounded-full bg-ivory-100 px-2.5 py-1 text-xs font-semibold text-ink-muted">
                {informationRequests.length}
              </span>
            </div>

            {informationRequests.length > 0 ? (
              <div className="space-y-3">
                {informationRequests.map((request, index) => {
                  const isAnswered = request.status === "answered";

                  return (
                    <div
                      key={request._id || request.id || index}
                      className="space-y-3 rounded-xl border border-ivory-200 bg-[#faf8f4] p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold text-heritage-950">
                            Request from {getRequesterName(request)}
                          </p>
                          <p className="mt-1 text-[11px] text-ink-muted">
                            {formatDate(request.requestedAt)}
                          </p>
                        </div>

                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                            isAnswered
                              ? "bg-green-50 text-green-800"
                              : "bg-amber-50 text-amber-800"
                          }`}
                        >
                          {isAnswered ? "Answered" : "Pending"}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                          Question
                        </p>
                        <p className="whitespace-pre-wrap text-sm leading-relaxed text-heritage-950">
                          {request.message}
                        </p>
                      </div>

                      {isAnswered && (
                        <div className="space-y-1 border-t border-ivory-200 pt-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                            Applicant's response
                          </p>
                          <p className="whitespace-pre-wrap text-sm leading-relaxed text-heritage-950">
                            {request.response ||
                              "No response message provided."}
                          </p>
                          {request.respondedAt && (
                            <p className="pt-1 text-[11px] text-ink-muted">
                              Responded {formatDate(request.respondedAt)}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-ivory-300 px-4 py-5 text-center text-sm text-ink-muted">
                No additional information has been requested.
              </p>
            )}
          </section>

          {/* History Timeline */}
          <section className="space-y-3 border-t border-ivory-200/80 pt-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-heritage-950">
              <History size={16} className="text-ink-muted" />
              <span>History</span>
            </h3>

            <div className="space-y-4 pl-1">
              {historyItems.length > 0 ? (
                historyItems.map((entry, index) => (
                  <div key={entry.id || index} className="space-y-1">
                    <p className="text-sm font-semibold text-heritage-950">
                      {entry.title}
                    </p>

                    <p className="text-xs text-ink-muted">
                      {entry.actor} · {entry.timestamp}
                    </p>

                    {entry.message && (
                      <div className="mt-2 rounded-lg border border-ivory-200 bg-[#faf8f4] px-3 py-2.5">
                        <p className="whitespace-pre-wrap text-xs leading-relaxed text-heritage-950">
                          {entry.message}
                        </p>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-sm text-ink-muted">
                  No application activity recorded yet.
                </p>
              )}
            </div>
          </section>
        </div>
      </aside>

      <RequestInfoModal
        key={applicant.id}
        isOpen={infoModalOpen}
        applicantName={applicant.name}
        onClose={() => setInfoModalOpen(false)}
        onSend={handleSendQuestion}
        isSending={actionLoading === "requestInfo"}
      />
    </div>
  );
}

export default ApplicantReviewDrawer;
