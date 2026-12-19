import React from "react";
import { Link } from "react-router-dom";
import {
  BadgeCheck,
  Users,
  UsersRound,
  Megaphone,
  Archive,
  Calendar,
  Sprout,
  FileText,
  BarChart2,
  Lock,
  ArrowRight,
} from "lucide-react";

const DEFAULT_AREAS = [
  {
    id: "verification",
    title: "Verification",
    description:
      "Review membership applications for the graduating sets you are responsible for.",
    icon: BadgeCheck,
    to: "/dashboard/admin/verification",
  },
  {
    id: "members",
    title: "Members",
    description: "Verified member records you are permitted to view.",
    icon: Users,
    to: "/dashboard/admin/members",
  },
  {
    id: "class-sets",
    title: "Class sets",
    description: "Set records and their appointed representatives.",
    icon: UsersRound,
    to: "/dashboard/admin/class-sets",
  },
  {
    id: "approvals",
    title: "Approvals",
    description:
      "Sensitive notices that need an executive officer's approval before publication.",
    icon: Megaphone,
    to: "/dashboard/admin/approvals",
  },
  {
    id: "media",
    title: "Media",
    description:
      "Upload files, record copyright, and approve them for use in posts and heritage records.",
    icon: Archive,
    to: "/dashboard/admin/media",
  },
  {
    id: "events",
    title: "Events",
    description:
      "Create and publish events and meetings, manage replies and export attendee lists.",
    icon: Calendar,
    to: "/dashboard/admin/events",
  },
  {
    id: "projects",
    title: "Projects",
    description: "Approved school-development projects and their updates.",
    icon: Sprout,
    badge: "Planned",
    to: "/dashboard/admin/projects",
  },
  {
    id: "heritage",
    title: "Heritage",
    description:
      "Add photographs and milestones, review submissions and publish verified records.",
    icon: Archive,
    to: "/dashboard/admin/heritage",
  },
  {
    id: "audit-log",
    title: "Audit log",
    description:
      "A permanent record of sensitive actions taken in the administration area.",
    icon: FileText,
    to: "/dashboard/admin/audit-log",
  },
  {
    id: "reports",
    title: "Reports",
    description: "Membership and verification reports.",
    icon: BarChart2,
    to: "/dashboard/admin/reports",
  },
];

function YourAreasSection({ title = "Your areas", areas = DEFAULT_AREAS }) {
  return (
    <section aria-labelledby="your-areas-heading" className="space-y-4">
      <h2
        id="your-areas-heading"
        className="font-heading text-xl sm:text-2xl font-semibold tracking-tight text-heritage-950"
      >
        {title}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {areas.map((area) => {
          const Icon = area.icon;
          return (
            <Link
              key={area.id}
              to={area.to}
              className="group rounded-2xl border border-ivory-200/90 bg-white p-5 sm:p-6 shadow-2xs transition-colors hover:border-heritage-800/35 hover:bg-[#fffdfb] space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <Icon
                  size={22}
                  strokeWidth={1.8}
                  className="text-heritage-800"
                />

                {area.badge && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/80 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-950">
                    <Lock size={12} strokeWidth={2} />
                    {area.badge}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <h3 className="font-heading text-lg sm:text-xl font-semibold leading-snug text-heritage-950 group-hover:text-heritage-800 transition-colors">
                  {area.title}
                </h3>
                <ArrowRight
                  size={18}
                  strokeWidth={1.8}
                  className="shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-heritage-800"
                />
              </div>

              <p className="text-xs sm:text-sm leading-relaxed text-ink-muted">
                {area.description}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export default YourAreasSection;