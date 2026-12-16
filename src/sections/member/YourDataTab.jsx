
import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";

function RadioRequestCard({
  name,
  checked,
  onChange,
  title,
  description = "",
}) {
  return (
    <label
      className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 transition-colors cursor-pointer ${
        checked
          ? "border-heritage-800 bg-[#fdf7f6]"
          : "border-ivory-300/90 bg-white hover:border-ivory-300 hover:bg-ivory-50/50"
      }`}
    >
      <span
        aria-hidden="true"
        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
          checked ? "border-heritage-800" : "border-ivory-300 bg-white"
        }`}
      >
        {checked && (
          <span className="h-2 w-2 rounded-full bg-heritage-800" />
        )}
      </span>

      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="sr-only"
      />

      <div className="min-w-0 space-y-0.5">
        <p className="text-sm font-semibold text-heritage-950 leading-snug">
          {title}
        </p>
        {description && (
          <p className="text-xs leading-relaxed text-ink-muted">
            {description}
          </p>
        )}
      </div>
    </label>
  );
}

function YourDataTab({
  isLive = false,
  onDownloadCopy = null,
  onSubmitDataRequest = null,
}) {
  const [requestType, setRequestType] = useState("correct");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleDownload = async () => {
    if (downloading || !onDownloadCopy) return;

    try {
      setDownloading(true);
      setDownloadError("");

      await onDownloadCopy();
    } catch (err) {
      setDownloadError(
        err?.message || "Unable to download your information. Please try again."
      );
    } finally {
      setDownloading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (!details.trim()) {
      setErrorMessage(
        "Please tell us more about what you would like updated or removed."
      );
      return;
    }

    try {
      setSubmitting(true);
      setErrorMessage("");
      setSuccessMessage("");

      if (onSubmitDataRequest) {
        await onSubmitDataRequest({
          requestType,
          details: details.trim(),
        });
      }

      setDetails("");
      setSuccessMessage(
        requestType === "correct"
          ? "Your correction request has been sent to the association."
          : "Your removal request has been sent to the association for review."
      );
    } catch (err) {
      setErrorMessage(
        err?.message || "Could not send your request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-3xl border border-ivory-200 bg-white p-6 sm:p-8 shadow-2xs space-y-8">
      {/* Section 1: Download a copy of your information */}
      <section aria-labelledby="download-data-heading" className="space-y-3">
        <h2
          id="download-data-heading"
          className="font-heading text-2xl font-semibold tracking-tight text-heritage-950"
        >
          Download a copy of your information
        </h2>

        <p className="text-sm text-ink-muted leading-relaxed">
          A file with your profile, contact details, privacy choices, consents
          and application history.
        </p>

        {isLive && onDownloadCopy ? (
          <div className="space-y-3 pt-1">
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="rounded-xl border border-ivory-300 bg-white px-4 py-2 text-sm font-semibold text-heritage-950 hover:border-heritage-800 hover:text-heritage-800 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {downloading ? "Preparing download..." : "Download copy"}
            </button>

            {downloadError && (
              <p className="text-sm font-medium text-red-700">
                {downloadError}
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-ink-muted">
            Available once the live membership system is in use.
          </p>
        )}
      </section>

      <hr className="border-ivory-200" />

      {/* Section 2: Ask for a correction or removal */}
      <section aria-labelledby="data-request-heading" className="space-y-6">
        <div className="space-y-2.5">
          <h2
            id="data-request-heading"
            className="font-heading text-2xl font-semibold tracking-tight text-heritage-950"
          >
            Ask for a correction or removal
          </h2>

          <p className="text-sm text-ink-muted leading-relaxed">
            The association handles these requests. If you ask for removal, some
            records may be kept where the association must keep them: your
            membership number, verification decisions and the audit trail. You
            will be told what is kept and why.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-heritage-950">
              What would you like? <span className="text-heritage-800">*</span>
            </legend>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <RadioRequestCard
                name="dataRequestType"
                checked={requestType === "correct"}
                onChange={() => {
                  setRequestType("correct");
                  if (errorMessage) setErrorMessage("");
                  if (successMessage) setSuccessMessage("");
                }}
                title="Correct something"
                description="For example, the spelling of your name."
              />

              <RadioRequestCard
                name="dataRequestType"
                checked={requestType === "remove"}
                onChange={() => {
                  setRequestType("remove");
                  if (errorMessage) setErrorMessage("");
                  if (successMessage) setSuccessMessage("");
                }}
                title="Remove my information"
                description="Closes your account after review."
              />
            </div>
          </fieldset>

          <div className="space-y-2">
            <label
              htmlFor="your-data-details"
              className="block text-sm font-semibold text-heritage-950"
            >
              Tell us more <span className="text-heritage-800">*</span>
            </label>

            <textarea
              id="your-data-details"
              rows={4}
              value={details}
              onChange={(e) => {
                setDetails(e.target.value);
                if (errorMessage) setErrorMessage("");
                if (successMessage) setSuccessMessage("");
              }}
              className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-3 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
            />
          </div>

          {errorMessage && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm font-semibold text-red-800">
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div className="rounded-xl border border-emerald-200 bg-[#edf8f1] px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-900 flex items-center gap-2">
              <CheckCircle2 size={16} className="shrink-0 text-emerald-700" />
              <span>{successMessage}</span>
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-heritage-800 px-6 py-3 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-900 cursor-pointer disabled:bg-[#c59a9a] disabled:cursor-not-allowed"
            >
              {submitting ? "Sending..." : "Send request"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default YourDataTab;
