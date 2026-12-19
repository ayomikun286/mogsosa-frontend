import React, { useEffect, useMemo, useState } from "react";
import {
    FlaskConical,
    CheckCircle2,
    UserCheck,
    Database,
} from "lucide-react";
import DirectoryVisibilityTab from "../../sections/member/DirectoryVisibilityTab";
import AccountVerificationTab from "../../sections/member/AccountVerificationTab";
import YourDataTab from "../../sections/member/YourDataTab";
import { useAuth } from "../../context/AuthContext.jsx";
import {
    updateMemberProfile,
    resendMemberVerification,
} from "../../services/member/profileService.js";

import { updateDirectoryVisibility } from "../../services/member/directoryService.js";
import { downloadMemberData } from "../../services/member/downloadMemberData.js";

const TABS = [
    { id: "details", label: "Profile details" },
    { id: "visibility", label: "Directory visibility" },
    { id: "account", label: "Account and verification" },
    { id: "data", label: "Your data" },
];



const COUNTRIES = [
    "Nigeria",
    "United Kingdom",
    "United States",
    "Canada",
    "Ghana",
    "South Africa",
    "United Arab Emirates",
    "Other",
];

function MyProfile({
    isDemo = false,
    onSaveVisibility = null,
}) {
    const { user, checkAuth } = useAuth();

    const initialProfile = useMemo(() => ({
        firstName: user?.firstName || "",
        lastName: user?.lastName || "",
        otherNames: user?.otherNames || "",
        phoneNumber: user?.phone || "",
        townOrCity: user?.stateOrRegion || "",
        countryOfResidence: user?.country || "",
        profession: user?.profession || "",
        email: user?.email || "",
        bio: user?.bio || "",
    }), [user]);

    const initialVisibility = useMemo(() => ({
        listedInDirectory: user?.directoryVisibility?.listedInDirectory ?? true,
        townAndCountry: user?.directoryVisibility?.townAndCountry ?? "all",
        profession: user?.directoryVisibility?.profession ?? "all",
        shortBio: user?.directoryVisibility?.shortBio ?? "set",
    }), [user]);

    const [activeTab, setActiveTab] = useState("details");
    const [savedValues, setSavedValues] = useState(initialProfile);
    const [form, setForm] = useState(initialProfile);
    const [saving, setSaving] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const [sendingVerification, setSendingVerification] = useState(false);
    const [verificationMessage, setVerificationMessage] = useState("");
    const [verificationError, setVerificationError] = useState("");
    const [resendCooldown, setResendCooldown] = useState(0);

    useEffect(() => {
        setForm(initialProfile);
        setSavedValues(initialProfile);
    }, [initialProfile]);

    useEffect(() => {
    if (resendCooldown <= 0) return;

    const timer = setInterval(() => {
        setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
}, [resendCooldown]);

    const isDirty = useMemo(() => {
        return JSON.stringify(form) !== JSON.stringify(savedValues);
    }, [form, savedValues]);

    const handleFieldChange = (field) => (e) => {
        const value = e.target.value;
        setForm((prev) => ({ ...prev, [field]: value }));

        if (statusMessage) setStatusMessage("");
        if (errorMessage) setErrorMessage("");
    };

    const handleDiscard = () => {
        setForm(savedValues);
        setErrorMessage("");
        setStatusMessage("");
    };


    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!isDirty || saving) return;

        if (!form.firstName.trim() || !form.lastName.trim()) {
            setErrorMessage("First name and last name are required.");
            return;
        }

        if (!form.email.trim()) {
            setErrorMessage("Email address is required.");
            return;
        }

        try {
            setSaving(true);
            setErrorMessage("");
            setStatusMessage("");

            const profileData = {
                firstName: form.firstName.trim(),
                lastName: form.lastName.trim(),
                otherNames: form.otherNames.trim(),
                email: form.email.trim(),
                phone: form.phoneNumber,
                country: form.countryOfResidence,
                stateOrRegion: form.townOrCity,
                profession: form.profession,
                bio: form.bio,
            };
            await updateMemberProfile(profileData);

            await checkAuth();

            setStatusMessage("Your profile changes have been saved.");
        } catch (err) {
            setErrorMessage(
                err?.message ||
                "Could not save your profile changes. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };



   const handleResendVerification = async () => {
    if (sendingVerification || resendCooldown > 0) return;

    try {
        setSendingVerification(true);
        setVerificationMessage("");
        setVerificationError("");

        const result = await resendMemberVerification();

        setVerificationMessage(
            result.message || "Verification email sent. Please check your inbox."
        );

        setResendCooldown(60);
    } catch (error) {
        setVerificationError(
            error.message || "Unable to send verification email."
        );
    } finally {
        setSendingVerification(false);
    }
};

    const setName = user?.yearSetId?.name || "Year Set not available";

    const fullName =
        `${form.firstName} ${form.lastName}`.trim() || "Member";


    return (
        <div className="space-y-7">
            {/* Page Header */}
            <div className="space-y-2 pb-6 border-b border-ivory-200">
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-heritage-800">
                    Member area
                </p>

                <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
                    My profile
                </h1>

                <p className="text-sm sm:text-base text-ink-muted">
                    Your details and what other members are allowed to see.
                </p>

                {isDemo && (
                    <div className="pt-1">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-[#f2f7fc] px-3 py-1 text-xs font-medium text-sky-900">
                            <FlaskConical size={12} />
                            <span>Demo</span>
                        </span>
                    </div>
                )}
            </div>

            {/* Horizontal Sub-Navigation Tabs */}
            <div
                role="tablist"
                aria-label="Profile sections"
                className="flex flex-wrap items-center gap-1 sm:gap-2 border-b border-ivory-200 pb-2"
            >
                {TABS.map((tab) => {
                    const active = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setActiveTab(tab.id)}
                            className={`rounded-xl px-4 py-2 text-xs sm:text-sm transition-colors cursor-pointer ${active
                                ? "bg-white font-semibold text-heritage-950 shadow-2xs border border-ivory-200"
                                : "font-medium text-ink-muted hover:text-heritage-950 hover:bg-white/60"
                                }`}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Tab 1: Profile Details */}
            {activeTab === "details" && (
                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="rounded-3xl border border-ivory-200 bg-white p-6 sm:p-8 shadow-2xs space-y-6"
                >
                    {/* First Name & Last Name */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                            <label
                                htmlFor="profile-first-name"
                                className="block text-sm font-semibold text-heritage-950"
                            >
                                First name <span className="text-heritage-800">*</span>
                            </label>
                            <input
                                id="profile-first-name"
                                type="text"
                                value={form.firstName}
                                onChange={handleFieldChange("firstName")}
                                className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                            />
                        </div>

                        <div className="space-y-2">
                            <label
                                htmlFor="profile-last-name"
                                className="block text-sm font-semibold text-heritage-950"
                            >
                                Last name <span className="text-heritage-800">*</span>
                            </label>
                            <input
                                id="profile-last-name"
                                type="text"
                                value={form.lastName}
                                onChange={handleFieldChange("lastName")}
                                className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                            />
                        </div>
                    </div>

                    {/* Other Names (optional) */}
                    <div className="space-y-2">
                        <label
                            htmlFor="profile-other-names"
                            className="block text-sm font-semibold text-heritage-950"
                        >
                            Other names (optional)
                        </label>
                        <input
                            id="profile-other-names"
                            type="text"
                            value={form.otherNames}
                            onChange={handleFieldChange("otherNames")}
                            className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                        />
                    </div>
                    {/* Email Address */}
                    <div className="space-y-2">
                        <label
                            htmlFor="profile-email"
                            className="block text-sm font-semibold text-heritage-950"
                        >
                            Email address <span className="text-heritage-800">*</span>
                        </label>

                        <input
                            id="profile-email"
                            type="email"
                            required
                            value={form.email}
                            onChange={handleFieldChange("email")}
                            className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                        />

                        <p className="text-xs text-ink-muted">
                            If you change your email address, you will need to verify the new address.
                        </p>
                    </div>

                    {/* Phone Number */}
                    <div className="space-y-1.5">
                        <label
                            htmlFor="profile-phone"
                            className="block text-sm font-semibold text-heritage-950"
                        >
                            Phone number <span className="text-heritage-800">*</span>
                        </label>
                        <input
                            id="profile-phone"
                            type="tel"
                            value={form.phoneNumber}
                            onChange={handleFieldChange("phoneNumber")}
                            className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                        />
                        <p className="text-xs text-ink-muted">
                            Used by the association only. Never shown to other members.
                        </p>
                    </div>

                    {/* Town or City & Country of Residence */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                            <label
                                htmlFor="profile-town"
                                className="block text-sm font-semibold text-heritage-950"
                            >
                                Town or city (optional)
                            </label>
                            <input
                                id="profile-town"
                                type="text"
                                value={form.townOrCity}
                                onChange={handleFieldChange("townOrCity")}
                                className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                            />
                        </div>

                        <div className="space-y-2">
                            <label
                                htmlFor="profile-country"
                                className="block text-sm font-semibold text-heritage-950"
                            >
                                Country of residence{" "}
                                <span className="text-heritage-800">*</span>
                            </label>
                            <select
                                id="profile-country"
                                value={form.countryOfResidence}
                                onChange={handleFieldChange("countryOfResidence")}
                                className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                            >
                                {COUNTRIES.map((country) => (
                                    <option key={country} value={country}>
                                        {country}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Profession or Occupation */}
                    <div className="space-y-2">
                        <label
                            htmlFor="profile-profession"
                            className="block text-sm font-semibold text-heritage-950"
                        >
                            Profession or occupation (optional)
                        </label>
                        <input
                            id="profile-profession"
                            type="text"
                            value={form.profession}
                            onChange={handleFieldChange("profession")}
                            className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                        />
                    </div>

                    {/* A Few Words About You */}
                    <div className="space-y-1.5">
                        <label
                            htmlFor="profile-bio"
                            className="block text-sm font-semibold text-heritage-950"
                        >
                            A few words about you (optional)
                        </label>
                        <textarea
                            id="profile-bio"
                            rows={4}
                            maxLength={400}
                            value={form.bio}
                            onChange={handleFieldChange("bio")}
                            className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-3 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                        />
                        <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                            <span>
                                For example, what you have done since school. Up to 400
                                characters.
                            </span>
                            <span>{form.bio.length}/400</span>
                        </div>
                    </div>

                    {/* Feedback Banners */}
                    {errorMessage && (
                        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm font-semibold text-red-800">
                            {errorMessage}
                        </div>
                    )}

                    {statusMessage && (
                        <div className="rounded-xl border border-emerald-200 bg-[#edf8f1] px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-900 flex items-center gap-2">
                            <CheckCircle2 size={16} className="shrink-0 text-emerald-700" />
                            <span>{statusMessage}</span>
                        </div>
                    )}

                    {/* Action Buttons & Helper Note */}
                    <div className="space-y-2.5 pt-1">
                        <div className="flex flex-wrap items-center gap-4">
                            <button
                                type="submit"
                                disabled={!isDirty || saving}
                                className="rounded-xl bg-heritage-800 px-6 py-3 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-900 cursor-pointer disabled:bg-[#c59a9a] disabled:cursor-not-allowed"
                            >
                                {saving ? "Saving..." : "Save changes"}
                            </button>

                            <button
                                type="button"
                                onClick={handleDiscard}
                                disabled={!isDirty || saving}
                                className="text-sm font-semibold text-heritage-950 hover:text-heritage-800 transition-colors cursor-pointer disabled:text-ink-muted/60 disabled:cursor-not-allowed"
                            >
                                Discard changes
                            </button>
                        </div>

                        <p className="text-xs text-ink-muted">
                            {isDirty
                                ? "You have unsaved changes."
                                : "Make a change to enable saving."}
                        </p>
                    </div>
                </form>
            )}

            {/* Tab 2: Directory Visibility */}
            {activeTab === "visibility" && (
                <DirectoryVisibilityTab
                    memberName={fullName}
                    setName={setName}
                    townOrCity={form.townOrCity}
                    countryOfResidence={form.countryOfResidence}
                    profession={form.profession}
                    bio={form.bio}
                    initialSettings={initialVisibility}
                    onSaveVisibility={async (settings) => {
                        const result = await updateDirectoryVisibility(settings);
                        await checkAuth();
                        return result;
                    }}
                />
            )}

            {/* Tab 3: Account and Verification */}
            {activeTab === "account" && (
  <AccountVerificationTab
    isVerified={user?.status === "active"}
    statusLabel={
      user?.status === "active"
        ? "Active member"
        : user?.status || "Not verified"
    }
    email={user?.email || ""}
    emailVerified={user?.emailVerified}
    sendingVerification={sendingVerification}
    verificationMessage={verificationMessage}
    verificationError={verificationError}
    onResendVerification={handleResendVerification}
    membershipNumber={user?.alumniId || "Not assigned"}
    graduatingSet={setName}
    verifiedOn={
      user?.approval?.reviewedAt
        ? new Date(user.approval.reviewedAt).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })
        : "Not available"
    }
    resendCooldown={resendCooldown}
    verifiedBy={
      user?.approval?.reviewedBy
        ? `${user.approval.reviewedBy.firstName || ""} ${
            user.approval.reviewedBy.lastName || ""
          }`.trim() +
          (user.approval.reviewedBy.roles?.includes("yearSetLeader")
            ? " — Year Set Leader"
            : user.approval.reviewedBy.roles?.includes("admin")
              ? " — Admin"
              : "")
        : "Not available"
    }
  />
)}


            {/* Tab 4: Your Data */}
            {activeTab === "data" && (
                <YourDataTab
                    isLive={true}
                    onDownloadCopy={downloadMemberData}
                />
            )}
        </div>
    );
}

export default MyProfile;