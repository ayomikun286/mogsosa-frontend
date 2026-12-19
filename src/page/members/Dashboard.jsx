
import React from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Circle,
  ArrowRight,
  UserRound,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import QuickLinksSection from "../../sections/member/QuickLinksSection.jsx";
import DashboardFeedSection from "../../sections/member/DashboardFeedSection.jsx";
import MemberServicesSection from "../../sections/member/MemberServicesSection.jsx";
function MemberDashboard() {
  const { user } = useAuth();

  const firstName = user?.firstName || "Member";
  const alumniId = user?.alumniId || "Not assigned";
  const isApproved = user?.status === "active";

  const yearSet = user?.yearSetId;

  const profileFields = [
  user?.firstName,
  user?.lastName,
  user?.email,
  user?.phone,
  user?.country,
  user?.stateOrRegion,
  user?.profession,
  user?.bio,
];

const completedProfileFields = profileFields.filter(
  (field) => String(field || "").trim()
).length;

const profileCompletion = Math.round(
  (completedProfileFields / profileFields.length) * 100
);

  const setName = yearSet?.name || "Year Set not available";
  const graduationYear = yearSet?.graduationYear;

const reviewer = user?.approval?.reviewedBy;

const reviewerName = reviewer
  ? `${reviewer.firstName || ""} ${reviewer.lastName || ""}`.trim()
  : "";

const reviewerRoles = reviewer?.roles || [];

const reviewerAuthority = reviewerRoles.includes("yearSetLeader")
  ? "Year Set Leader"
  : reviewerRoles.some((role) =>
      ["admin", "superAdmin"].includes(role)
    )
  ? "Admin"
  : "";

const verifiedBy = reviewer
  ? `${reviewerName}${reviewerAuthority ? ` — ${reviewerAuthority}` : ""}`
  : "Not recorded";
    
  return (
    <div className="space-y-10">
      {/* Page Intro */}
      <div className="space-y-2 pb-6 border-b border-ivory-200">
        <p className="text-xs font-semibold tracking-[0.14em] uppercase text-heritage-800">
          Member area
        </p>

        <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
          Welcome back, {firstName}
        </h1>

        <p className="text-sm sm:text-base text-ink-muted">
          Your membership at a glance.
        </p>
      </div>

      {/* 3-Card Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        {/* Card 1: Membership */}
        <div className="rounded-2xl border border-ivory-200 bg-white p-6 flex flex-col justify-between space-y-6 shadow-2xs">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-semibold text-heritage-950">
                Membership
              </h2>

              {isApproved && (
                <CheckCircle2 size={20} className="text-emerald-700" />
              )}
            </div>

            {isApproved && (
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-[#edf8f1] px-3 py-1 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 size={13} />
                  <span>Verified member</span>
                </span>
              </div>
            )}
          </div>

          <dl className="space-y-3 border-t border-ivory-200/80 pt-4 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-muted">Alumni ID</dt>
              <dd className="font-semibold text-heritage-950 text-right">
                {alumniId}
              </dd>
            </div>

            <div className="flex items-start justify-between gap-3">
              <dt className="text-ink-muted">Approved by</dt>
              <dd className="text-right font-semibold text-heritage-950">
                {verifiedBy}
              </dd>
            </div>
          </dl>
        </div>

        {/* Card 2: My Graduating Set */}
        <div className="rounded-2xl bg-[#340909] p-6 text-white flex flex-col justify-between space-y-6 shadow-2xs">
          <div className="space-y-4">
            <p className="text-xs font-medium text-white/75">
              My graduating set
            </p>

            <h2 className="font-heading text-2xl sm:text-3xl font-bold leading-snug text-white">
              {setName}
            </h2>

            {graduationYear && (
              <p className="text-sm text-white/75">
                Graduation year: {graduationYear}
              </p>
            )}
          </div>

          <div>
            <Link
              to="/dashboard/member/my-set"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#e6b35a] hover:text-[#f2c677] transition-colors"
            >
              <span>Open my set</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>

      
{/* Card 3: Profile Completion */}
<div className="rounded-2xl border border-ivory-200 bg-white p-6 flex flex-col justify-between space-y-5 shadow-2xs">
  <div className="space-y-4">
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <UserRound size={19} className="text-heritage-800" />

        <h2 className="font-heading text-lg font-semibold text-heritage-950">
          Complete your profile
        </h2>
      </div>

      <span className="text-sm font-bold text-heritage-800">
        {profileCompletion}%
      </span>
    </div>

    <div className="h-2.5 w-full overflow-hidden rounded-full bg-ivory-200">
      <div
        className="h-full rounded-full bg-heritage-800 transition-all duration-500"
        style={{ width: `${profileCompletion}%` }}
      />
    </div>

    <p className="text-sm text-ink-muted">
      {profileCompletion === 100
        ? "Your profile information is complete."
        : `${completedProfileFields} of ${profileFields.length} profile details completed. Add the missing information to complete your profile.`}
    </p>
  </div>

  <div className="border-t border-ivory-200/80 pt-4">
    <Link
      to="/dashboard/member/profile"
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-heritage-800 hover:text-heritage-950 transition-colors"
    >
      <span>Update profile</span>
      <ArrowRight size={15} />
    </Link>
  </div>
</div>

      </div>

      <QuickLinksSection />

      <DashboardFeedSection />

      {/* <MemberServicesSection /> */}
    </div>
  );
}

export default MemberDashboard;
