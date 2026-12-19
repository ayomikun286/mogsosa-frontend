
import React, { useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";

function RequestInfoModal({
  isOpen = false,
  applicantName = "",
  onClose = () => {},
  onSend = () => {},
  isSending = false,
  requestError = "",
}) {
  const [question, setQuestion] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) {
      setQuestion("");
      setError("");
      return;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isSending) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, isSending]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmed = question.trim();

    if (!trimmed) {
      setError("Please enter a question for the applicant.");
      return;
    }

    setError("");

    const result = await onSend(trimmed);

    if (result !== false) {
      setQuestion("");
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-info-modal-title"
    >
      <div
        className="fixed inset-0 bg-black/20 backdrop-blur-[3px] transition-opacity"
        onClick={isSending ? undefined : onClose}
      />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-ivory-200 bg-white shadow-2xl"
      >
        <div className="p-6 sm:p-7 space-y-5">
          <div className="space-y-2">
            <h2
              id="request-info-modal-title"
              className="font-heading text-2xl font-semibold leading-snug tracking-tight text-heritage-950"
            >
              Ask the applicant for more information
            </h2>

            <p className="text-sm leading-relaxed text-ink-muted">
              The application stays open until they answer. They will see your
              question exactly as written.
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="applicant-question"
              className="block text-sm font-semibold text-heritage-950"
            >
              Your question <span className="text-heritage-800">*</span>
            </label>

            <textarea
              id="applicant-question"
              rows={4}
              autoFocus
              disabled={isSending}
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value);
                if (error) setError("");
              }}
              aria-label={
                applicantName
                  ? `Your question for ${applicantName}`
                  : "Your question"
              }
              className="w-full resize-y rounded-xl border border-ivory-300 bg-white px-4 py-3 text-sm text-heritage-950 placeholder:text-ink-muted/70 focus:border-heritage-800 focus:outline-none disabled:opacity-60"
            />

            <p className="text-xs leading-relaxed text-ink-muted">
              For example: the name of a teacher or classmate, or your house.
            </p>

            {(error || requestError) && (
              <p className="text-xs font-semibold text-red-700">
                {error || requestError}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-ivory-200/80 bg-[#faf8f4] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isSending}
            className="rounded-xl border border-ivory-300 bg-white px-5 py-2.5 text-sm font-semibold text-heritage-950 hover:bg-ivory-100 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSending}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-heritage-800 px-5 py-2.5 text-sm font-semibold text-white shadow-2xs hover:bg-heritage-900 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSending && (
              <LoaderCircle size={15} className="animate-spin" />
            )}
            {isSending ? "Sending..." : "Send question"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default RequestInfoModal;
