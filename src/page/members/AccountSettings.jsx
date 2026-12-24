import React, { useState } from "react";
import {
  KeyRound,
  Eye,
  EyeOff,
  ShieldCheck,
  Lock,
  Bell,
  UserCog,
  Download,
  Trash2,
  CheckCircle2,
} from "lucide-react";

import {changePassword} from "../../services/member/accountService.js";

function PasswordInput({
  id,
  label,
  required = false,
  value,
  onChange,
  helperText = "",
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-heritage-950"
      >
        {label}{" "}
        {required && <span className="text-heritage-800">*</span>}
      </label>

      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          className="w-full rounded-xl border border-ivory-300 bg-white py-2.5 pl-4 pr-11 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Hide ${label}` : `Show ${label}`}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-heritage-950 transition-colors cursor-pointer"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {helperText && (
        <p className="text-xs text-ink-muted">{helperText}</p>
      )}
    </div>
  );
}

function ToggleSwitch({ checked, onChange, label, disabled = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${
        checked ? "bg-heritage-800" : "bg-ivory-300"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-2xs transition-transform ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

function AccountSettings({
  onUpdatePassword = changePassword,
  onChangeNotifications = null,
  onRequestDataCopy = null,
  onCloseAccount = null,
}) {
  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  // Notifications state
  const [notifications, setNotifications] = useState({
    officialAnnouncements: true,
    graduatingSetNews: true,
    eventReminders: true,
    whatsappMessages: false,
  });

  // Data / Close account state
  const [dataNotice, setDataNotice] = useState("");
  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (updatingPassword) return;

    const hasLetter = /[A-Za-z]/.test(newPassword);
    const hasNumber = /\d/.test(newPassword);

    if (!currentPassword.trim()) {
      setPasswordError("Please enter your current password.");
      return;
    }

    if (newPassword.length < 10 || !hasLetter || !hasNumber) {
      setPasswordError(
        "New password must be at least 10 characters and include a letter and a number."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("The new passwords do not match.");
      return;
    }

    try {
      setUpdatingPassword(true);
      setPasswordError("");
      setPasswordSuccess("");

      if (onUpdatePassword) {
        await onUpdatePassword({ currentPassword, newPassword });
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSuccess("Your password has been updated.");
    } catch (err) {
      setPasswordError(
        err?.message || "Could not update your password. Please try again."
      );
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleNotificationToggle = async (key, nextValue) => {
    const updated = { ...notifications, [key]: nextValue };
    setNotifications(updated);
    if (onChangeNotifications) {
      await onChangeNotifications(updated);
    }
  };

  const handleRequestCopy = async () => {
    if (onRequestDataCopy) {
      await onRequestDataCopy();
    }
    setDataNotice(
      "Data export request noted. Full self-serve downloads will be available once the live membership system launches."
    );
  };

  const handleConfirmCloseAccount = async () => {
    if (onCloseAccount) {
      await onCloseAccount();
    }
    setConfirmCloseOpen(false);
    setDataNotice(
      "Account closure request noted for review. Your membership number and required audit records remain preserved as stated."
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="space-y-2 pb-6 border-b border-ivory-200">
        <p className="text-xs font-semibold tracking-[0.14em] uppercase text-heritage-800">
          Account
        </p>

        <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
          Account settings
        </h1>

        <p className="text-sm sm:text-base text-ink-muted">
          Sign-in details, notifications and your data.
        </p>
      </div>

      {/* Section 1: Password */}
      <section
        aria-labelledby="password-heading"
        className="rounded-3xl border border-ivory-200 bg-white p-6 sm:p-8 shadow-2xs"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-2">
            <KeyRound
              size={20}
              strokeWidth={1.8}
              className="text-heritage-800"
            />
            <h2
              id="password-heading"
              className="font-heading text-xl font-semibold text-heritage-950"
            >
              Password
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed">
              Change the password you use to sign in.
            </p>
          </div>

          <form
            onSubmit={handlePasswordSubmit}
            noValidate
            className="lg:col-span-8 max-w-xl space-y-5"
          >
            <PasswordInput
              id="current-password"
              label="Current password"
              required
              value={currentPassword}
              onChange={(e) => {
                setCurrentPassword(e.target.value);
                if (passwordError) setPasswordError("");
                if (passwordSuccess) setPasswordSuccess("");
              }}
            />

            <PasswordInput
              id="new-password"
              label="New password"
              required
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (passwordError) setPasswordError("");
                if (passwordSuccess) setPasswordSuccess("");
              }}
              helperText="At least 10 characters, including a letter and a number."
            />

            <PasswordInput
              id="confirm-new-password"
              label="Type the new password again"
              required
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (passwordError) setPasswordError("");
                if (passwordSuccess) setPasswordSuccess("");
              }}
            />

            {passwordError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm font-semibold text-red-800">
                {passwordError}
              </div>
            )}

            {passwordSuccess && (
              <div className="rounded-xl border border-emerald-200 bg-[#edf8f1] px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-900 flex items-center gap-2">
                <CheckCircle2
                  size={16}
                  className="shrink-0 text-emerald-700"
                />
                <span>{passwordSuccess}</span>
              </div>
            )}

            <div className="pt-1">
              <button
                type="submit"
                disabled={updatingPassword}
                className="rounded-xl bg-heritage-800 px-6 py-3 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-900 cursor-pointer disabled:bg-[#c59a9a] disabled:cursor-not-allowed"
              >
                {updatingPassword ? "Updating..." : "Update password"}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Section 2: Two-step sign-in */}
      {/* <section
        aria-labelledby="two-step-heading"
        className="rounded-3xl border border-ivory-200 bg-white p-6 sm:p-8 shadow-2xs"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-2">
            <ShieldCheck
              size={20}
              strokeWidth={1.8}
              className="text-heritage-800"
            />
            <h2
              id="two-step-heading"
              className="font-heading text-xl font-semibold text-heritage-950"
            >
              Two-step sign-in
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed">
              Extra protection for your account.
            </p>
          </div>

          <div className="lg:col-span-8 space-y-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-[#fcf5e8] px-3 py-1 text-xs font-semibold text-amber-900">
                <Lock size={12} />
                <span>Planned</span>
              </span>
            </div>

            <p className="text-sm text-ink-muted leading-relaxed">
              Two-step sign-in will be required for officers and optional for
              members when member accounts launch.
            </p>
          </div>
        </div>
      </section> */}

      {/* Section 3: Notifications */}
      <section
        aria-labelledby="notifications-heading"
        className="rounded-3xl border border-ivory-200 bg-white p-6 sm:p-8 shadow-2xs"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-2">
            <Bell size={20} strokeWidth={1.8} className="text-heritage-800" />
            <h2
              id="notifications-heading"
              className="font-heading text-xl font-semibold text-heritage-950"
            >
              Notifications
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed">
              Choose which messages you receive.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-ivory-200/80">
            <div className="flex items-center justify-between gap-4 py-4 first:pt-0">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-heritage-950">
                  Official announcements
                </p>
                <p className="text-xs sm:text-sm text-ink-muted">
                  Formal notices from the association. Recommended.
                </p>
              </div>
              <ToggleSwitch
                label="Official announcements"
                checked={notifications.officialAnnouncements}
                onChange={(val) =>
                  handleNotificationToggle("officialAnnouncements", val)
                }
              />
            </div>

            <div className="flex items-center justify-between gap-4 py-4">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-heritage-950">
                  News from my graduating set
                </p>
                <p className="text-xs sm:text-sm text-ink-muted">
                  Reunions and notices for your set.
                </p>
              </div>
              <ToggleSwitch
                label="News from my graduating set"
                checked={notifications.graduatingSetNews}
                onChange={(val) =>
                  handleNotificationToggle("graduatingSetNews", val)
                }
              />
            </div>

            <div className="flex items-center justify-between gap-4 py-4">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-heritage-950">
                  Event reminders
                </p>
                <p className="text-xs sm:text-sm text-ink-muted">
                  A reminder before events you are attending.
                </p>
              </div>
              <ToggleSwitch
                label="Event reminders"
                checked={notifications.eventReminders}
                onChange={(val) =>
                  handleNotificationToggle("eventReminders", val)
                }
              />
            </div>

            <div className="flex items-center justify-between gap-4 py-4 last:pb-0">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-heritage-950">
                  WhatsApp messages
                </p>
                <p className="text-xs sm:text-sm text-ink-muted">
                  Planned for a later phase.
                </p>
              </div>
              <ToggleSwitch
                label="WhatsApp messages"
                checked={notifications.whatsappMessages}
                onChange={(val) =>
                  handleNotificationToggle("whatsappMessages", val)
                }
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Your data */}
      <section
        aria-labelledby="account-your-data-heading"
        className="rounded-3xl border border-ivory-200 bg-white p-6 sm:p-8 shadow-2xs"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-2">
            <UserCog
              size={20}
              strokeWidth={1.8}
              className="text-heritage-800"
            />
            <h2
              id="account-your-data-heading"
              className="font-heading text-xl font-semibold text-heritage-950"
            >
              Your data
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed">
              Get a copy of your information or close your account.
            </p>
          </div>

          <div className="lg:col-span-8 space-y-5">
            {/* Download my information */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-heritage-950">
                  Download my information
                </p>
                <p className="text-xs sm:text-sm text-ink-muted">
                  A copy of the details the association holds about you.
                </p>
              </div>

              <button
                type="button"
                onClick={handleRequestCopy}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-ivory-300 bg-[#faf8f4] px-4 py-2.5 text-sm font-semibold text-heritage-950 hover:border-heritage-800/40 hover:bg-white transition-colors cursor-pointer"
              >
                <Download size={15} />
                <span>Request a copy</span>
              </button>
            </div>

            {/* Close my account box */}
            <div className="rounded-2xl border border-red-200/80 bg-[#fdf7f6] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5 max-w-lg">
                  <p className="text-sm font-semibold text-red-800">
                    Close my account
                  </p>
                  <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                    Removes you from the directory and member area. The
                    association may keep limited records it is required to hold.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setConfirmCloseOpen((prev) => !prev)}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-red-200/90 bg-[#f9e7e6] px-4 py-2.5 text-sm font-semibold text-red-800 hover:bg-[#f5d7d5] transition-colors cursor-pointer"
                >
                  <Trash2 size={15} />
                  <span>Close account</span>
                </button>
              </div>

              {confirmCloseOpen && (
                <div className="border-t border-red-200/70 pt-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs sm:text-sm font-semibold text-heritage-950">
                    Confirm that you want to request account closure?
                  </p>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setConfirmCloseOpen(false)}
                      className="rounded-xl border border-ivory-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-heritage-950 hover:bg-ivory-50 cursor-pointer"
                    >
                      Keep account
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmCloseAccount}
                      className="rounded-xl bg-red-800 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-red-900 cursor-pointer"
                    >
                      Confirm closure
                    </button>
                  </div>
                </div>
              )}
            </div>

            {dataNotice && (
              <div className="rounded-xl border border-sky-200 bg-[#f2f7fc] px-4 py-3 text-xs sm:text-sm font-semibold text-sky-950">
                {dataNotice}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default AccountSettings;