
import React from "react";
import {
  BadgeCheck,
  IdCard,
  Users,
  Calendar,
  UserCheck,
  CheckCircle2,
  Mail,
} from "lucide-react";

function AccountVerificationTab({
  isVerified = true,
  statusLabel = "Active member",
  membershipNumber = "DEMO-0001",
  graduatingSet = "Set of 1985",
  verifiedOn = "1 November 2026 (demo)",
  verifiedBy = "Set representative (demo)",
  responsibilities = "Verified alumni member",
  onGoToYourData = null,

  email = "",
  emailVerified = false,
  sendingVerification = false,
  verificationMessage = "",
  verificationError = "",
  onResendVerification = null,
  resendCooldown = 0,
}) {
  return (
    <div className="rounded-3xl border border-ivory-200 bg-white p-6 sm:p-8 shadow-2xs space-y-6">
      <dl className="divide-y divide-ivory-200/80 text-sm">
        {/* Row 1: Membership status */}
        <div className="flex items-center justify-between gap-4 py-4 first:pt-1">
          <dt className="flex items-center gap-3 text-ink-muted">
            <BadgeCheck
              size={18}
              strokeWidth={1.8}
              className="shrink-0 text-heritage-800"
            />
            <span>Membership status</span>
          </dt>
          <dd>
            {isVerified ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-[#edf8f1] px-3 py-1 text-xs font-semibold text-emerald-800">
                <CheckCircle2 size={13} />
                <span>{statusLabel}</span>
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full border border-amber-300/80 bg-[#fcf5e8] px-3 py-1 text-xs font-semibold text-amber-900">
                {statusLabel}
              </span>
            )}
          </dd>
        </div>

        {/* Row 2: Email address */}
        <div className="flex items-center justify-between gap-4 py-4">
          <dt className="flex items-center gap-3 text-ink-muted">
            <Mail
              size={18}
              strokeWidth={1.8}
              className="shrink-0 text-heritage-800"
            />
            <span>Email address</span>
          </dt>
          <dd className="text-right">
            <p className="font-semibold text-heritage-950 break-all">
              {email || "Not available"}
            </p>
            <span
              className={`text-xs font-medium ${emailVerified ? "text-emerald-700" : "text-amber-700"
                }`}
            >
              {emailVerified ? "Email verified" : "Email not verified"}
            </span>
          </dd>
        </div>

        {/* Row 3: Membership number */}
        <div className="flex items-center justify-between gap-4 py-4">
          <dt className="flex items-center gap-3 text-ink-muted">
            <IdCard
              size={18}
              strokeWidth={1.8}
              className="shrink-0 text-heritage-800"
            />
            <span>Membership number</span>
          </dt>
          <dd className="font-semibold text-heritage-950 text-right">
            {membershipNumber}
          </dd>
        </div>

        {/* Row 4: Graduating set */}
        <div className="flex items-center justify-between gap-4 py-4">
          <dt className="flex items-center gap-3 text-ink-muted">
            <Users
              size={18}
              strokeWidth={1.8}
              className="shrink-0 text-heritage-800"
            />
            <span>Graduating set</span>
          </dt>
          <dd className="font-semibold text-heritage-950 text-right">
            {graduatingSet}
          </dd>
        </div>

        {/* Row 5: Verified on */}
        <div className="flex items-center justify-between gap-4 py-4">
          <dt className="flex items-center gap-3 text-ink-muted">
            <Calendar
              size={18}
              strokeWidth={1.8}
              className="shrink-0 text-heritage-800"
            />
            <span>Verified on</span>
          </dt>
          <dd className="font-semibold text-heritage-950 text-right">
            {verifiedOn}
          </dd>
        </div>

        {/* Row 6: Verified by */}
        <div className="flex items-center justify-between gap-4 py-4">
          <dt className="flex items-center gap-3 text-ink-muted">
            <UserCheck
              size={18}
              strokeWidth={1.8}
              className="shrink-0 text-heritage-800"
            />
            <span>Verified by</span>
          </dt>
          <dd className="font-semibold text-heritage-950 text-right">
            {verifiedBy}
          </dd>
        </div>

        {/* Row 7: Responsibilities */}
        <div className="flex items-center justify-between gap-4 py-4 last:pb-2">
          <dt className="pl-[30px] text-ink-muted">Responsibilities</dt>
          <dd className="font-semibold text-heritage-950 text-right">
            {responsibilities}
          </dd>
        </div>
      </dl>

      {/* Email verification action */}
      {!emailVerified && (
        <div className="rounded-2xl border border-amber-200 bg-[#fcf5e8] p-4 space-y-3">
          <div>
            <p className="font-semibold text-amber-950">
              Verify your email address
            </p>
            <p className="mt-1 text-sm text-amber-900">
              Your membership is not affected, but you need to verify your
              email address to keep your contact information up to date.
            </p>
          </div>

          {verificationMessage && (
            <p className="text-sm text-emerald-800">
              {verificationMessage}
            </p>
          )}

          {verificationError && (
            <p className="text-sm text-red-700">
              {verificationError}
            </p>
          )}

          <button
            type="button"
            onClick={onResendVerification}
            disabled={
              sendingVerification ||
              resendCooldown > 0 ||
              !onResendVerification
            }
            className="inline-flex items-center justify-center rounded-xl bg-heritage-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-heritage-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {sendingVerification
              ? "Sending..."
              : resendCooldown > 0
                ? `Resend available in ${resendCooldown}s`
                : "Resend verification email"}
          </button>
        </div>
      )}

      {/* Footer Note */}
      <p className="pt-1 text-xs sm:text-sm text-ink-muted">
        To correct your graduating set or membership details, use{" "}
        {onGoToYourData ? (
          <button
            type="button"
            onClick={onGoToYourData}
            className="font-semibold text-heritage-950 hover:text-heritage-800 underline underline-offset-2 cursor-pointer"
          >
            &ldquo;Ask for a correction&rdquo;
          </button>
        ) : (
          <span className="font-semibold text-heritage-950">
            &ldquo;Ask for a correction&rdquo;
          </span>
        )}{" "}
        under Your data.
      </p>
    </div>
  );
}

export default AccountVerificationTab;
