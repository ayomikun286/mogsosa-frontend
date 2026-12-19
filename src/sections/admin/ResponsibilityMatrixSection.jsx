import React from "react";
import { Clock, HelpCircle, Lock } from "lucide-react";

const RESPONSIBILITY_CARDS = [
  {
    id: "registration-applicant",
    title: "Registration applicant",
    description:
      "Has submitted a membership application that is awaiting verification by their graduating set.",
    badges: [],
    permissions: [
      "application.own.submit",
      "application.own.view",
      "profile.own.read",
    ],
  },
  {
    id: "verified-alumni-member",
    title: "Verified alumni member",
    description:
      "An old student whose membership has been verified. Can use the member area and privacy-controlled directory.",
    badges: [],
    permissions: [
      "member.dashboard.view",
      "profile.own.read",
      "profile.own.update",
      "directory.view",
      "classset.own.view",
      "announcements.members.view",
    ],
  },
  {
    id: "class-set-chairman-verifier",
    title: "Class-set chairman or appointed verifier",
    description:
      "Confirms that applicants genuinely belong to their graduating set. Sees only their own set.",
    badges: [{ type: "scope", label: "One set only" }],
    permissions: [
      "admin.access",
      "applications.review.set",
      "members.view.set",
    ],
  },
  {
    id: "class-set-editor",
    title: "Class-set editor",
    description:
      "Writes updates for their own graduating set. The PRO reviews them before publication unless the association decides otherwise.",
    badges: [
      { type: "proposed", label: "Proposed" },
      { type: "scope", label: "One set only" },
    ],
    permissions: [
      "admin.access",
      "content.submit.set",
      "heritage.submit",
    ],
  },
  {
    id: "national-pro-content-editor",
    title: "National PRO / content editor",
    description:
      "Prepares and publishes news, announcements and event information.",
    badges: [],
    permissions: [
      "admin.access",
      "content.manage",
      "content.publish",
      "heritage.manage",
      "heritage.submit",
      "events.manage",
      "events.attendees.view",
    ],
  },
  {
    id: "executive-officer",
    title: "Executive officer",
    description:
      "National executive with oversight of membership and reports. Can resolve escalated applications.",
    badges: [{ type: "proposed", label: "Proposed" }],
    permissions: [
      "admin.access",
      "applications.review.all",
      "members.view.all",
      "classsets.manage",
      "projects.manage",
      "reports.view",
      "audit.view",
      "content.approve",
      "content.view.executive",
      "events.manage",
      "events.attendees.view",
      "heritage.manage",
      "heritage.submit",
    ],
  },
  {
    id: "welfare-officer",
    title: "Welfare officer",
    description:
      "Handles confidential welfare enquiries under approved association policy.",
    badges: [
      { type: "future", label: "Future role" },
      { type: "proposed", label: "Proposed" },
    ],
    permissions: ["admin.access", "welfare.manage"],
  },
  {
    id: "finance-officer",
    title: "Finance officer",
    description:
      "Reconciles approved payments and prepares financial reports.",
    badges: [
      { type: "future", label: "Future role" },
      { type: "proposed", label: "Proposed" },
    ],
    permissions: ["admin.access", "finance.manage", "reports.view"],
  },
  {
    id: "platform-administrator",
    title: "Platform administrator",
    description:
      "Technical administrator. Manages accounts, role assignments and settings. All actions are audited.",
    badges: [{ type: "proposed", label: "Proposed" }],
    permissions: [
      "admin.access",
      "members.view.all",
      "members.manage",
      "classsets.manage",
      "applications.review.all",
      "roles.assign",
      "settings.manage",
      "audit.view",
    ],
  },
];

function ResponsibilityBadge({ type, label }) {
  if (type === "proposed") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-950">
        <Clock size={12} strokeWidth={2} />
        {label}
      </span>
    );
  }

  if (type === "future") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-950">
        <Lock size={12} strokeWidth={2} />
        {label}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50/90 px-2.5 py-0.5 text-xs font-medium text-sky-900">
      <HelpCircle size={12} strokeWidth={2} />
      {label}
    </span>
  );
}

function ResponsibilityMatrixSection({ items = RESPONSIBILITY_CARDS }) {
  return (
    <section
      aria-labelledby="responsibility-matrix-heading"
      className="space-y-5 pt-4"
    >
      <header className="space-y-1.5">
        <h2
          id="responsibility-matrix-heading"
          className="font-heading text-2xl sm:text-3xl font-semibold tracking-tight text-heritage-950"
        >
          What each responsibility allows
        </h2>
        <p className="text-sm text-ink-muted">
          Defined in one place and enforced on the server. Mappings marked
          &ldquo;proposed&rdquo; await confirmation by the association.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {items.map((role) => (
          <article
            key={role.id}
            className="rounded-2xl border border-ivory-200/90 bg-white p-6 shadow-2xs space-y-3"
          >
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-heading text-lg sm:text-xl font-semibold text-heritage-950">
                {role.title}
              </h3>

              {role.badges.map((badge) => (
                <ResponsibilityBadge
                  key={`${role.id}-${badge.label}`}
                  type={badge.type}
                  label={badge.label}
                />
              ))}
            </div>

            <p className="text-sm text-ink-muted leading-relaxed">
              {role.description}
            </p>

            <p className="text-xs sm:text-sm text-ink-muted/90 leading-relaxed pt-1">
              {role.permissions.length} permissions:{" "}
              {role.permissions.join(", ")}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default ResponsibilityMatrixSection;