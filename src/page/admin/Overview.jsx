
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Clock,
  HelpCircle,
  BadgeCheck,
  UserX,
  Megaphone,
  Calendar,
  FileText,
  BarChart2,
  ArrowRight,
} from "lucide-react";
import { getAuditLogs } from "../../services/admin/auditLogService.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { getAdminOverview } from "../../services/admin/adminOverviewService.js";

const STAT_CARDS = [
  {
    id: "awaiting-review",
    label: "Awaiting review",
    key: "awaitingReview",
    icon: Clock,
    to: "/dashboard/admin/verification?status=awaiting-review",
  },
  {
    id: "awaiting-applicant",
    label: "Awaiting applicant",
    key: "awaitingApplicant",
    icon: HelpCircle,
    to: "/dashboard/admin/verification?status=awaiting-applicant",
  },
  {
    id: "verified-members",
    label: "Verified members",
    key: "verifiedMembers",
    icon: BadgeCheck,
    to: "/dashboard/admin/members",
  },
  {
    id: "suspended",
    label: "Suspended",
    key: "suspendedMembers",
    icon: UserX,
    to: "/dashboard/admin/members?status=suspended",
  },
];

const WAITING_FOR_YOU = [
  {
    label: "Review verification queue",
    description: "Approve or follow up on pending alumni applications.",
    to: "/dashboard/admin/verification",
    icon: BadgeCheck,
  },
  {
    label: "Manage approvals",
    description: "Review announcements and Class Set updates.",
    to: "/dashboard/admin/approvals",
    icon: Megaphone,
  },
  {
    label: "Manage events",
    description: "Manage association or Class Set events.",
    to: "/dashboard/admin/events",
    icon: Calendar,
  },
  {
    label: "Open reports",
    description: "View reports across members and Class Sets.",
    to: "/dashboard/admin/reports",
    icon: BarChart2,
  },
];

const PRO_RESPONSIBILITIES = [
  {
    label: "Manage announcements",
    description:
      "Review, publish and manage association and Class Set announcements.",
    to: "/dashboard/admin/announcement",
    icon: Megaphone,
  },
  {
    label: "Manage events",
    description:
      "Create and manage association and Class Set events.",
    to: "/dashboard/admin/events",
    icon: Calendar,
  },
];


const formatActivityAction = (action = "") => {
  return action
    .replace(/\./g, " ")
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const getActivityActor = (log) => {
  const actor = log.actor;

  if (!actor) return "System";

  return `${actor.firstName || ""} ${actor.lastName || ""}`.trim() ||
    "Unknown user";
};

const getActivityRecord = (log) => {
  const target = log.targetUser;

  if (target) {
    const name = `${target.firstName || ""} ${target.lastName || ""}`.trim();

    if (name) return name;
  }

  const details = log.details || {};

  return (
    details.after?.name ||
    details.before?.name ||
    details.name ||
    log.resource ||
    "Record"
  );
};

const formatActivityDate = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function AdminOverview() {
  const { user } = useAuth();

  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [recentActivity, setRecentActivity] = useState([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityError, setActivityError] = useState("");
  const userRoles = user?.roles || [];

  const isAdmin = userRoles.includes("admin");
  const isExecutive = userRoles.includes("executive");
  const isPro = userRoles.includes("pro");
  const isYearSetLeader = userRoles.includes("yearSetLeader");

  // Role-based dashboard visibility
  const canSeeWaitingForYou =
    isAdmin || isExecutive || isYearSetLeader;

  const showRecentActivity =
    (isAdmin || isExecutive) && !isPro && !isYearSetLeader;

  const showStats = showRecentActivity;

  // Dashboard heading
  const dashboardTitle = isAdmin
    ? "Administration"
    : isExecutive
      ? "Executive Dashboard"
      : isPro
        ? "PRO Dashboard"
        : isYearSetLeader
          ? "Class Set Dashboard"
          : "Dashboard";

  const dashboardLabel = isAdmin
    ? "Administration"
    : isExecutive
      ? "Executive"
      : isPro
        ? "Public Relations"
        : isYearSetLeader
          ? "Class Set Management"
          : "Dashboard";

  // Dashboard responsibilities
  const responsibilities = isAdmin
    ? "Association-wide administration"
    : isExecutive
      ? "Association-wide executive oversight"
      : isPro
        ? "Public Relations and announcement management"
        : isYearSetLeader
          ? `Class Set Leader · ${overview?.yearSet?.name || "Your Class Set"
          }`
          : "Member responsibilities";

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAdminOverview();
        setOverview(data);
      } catch (error) {
        setError(
          error.message || "Unable to load dashboard overview."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOverview();
  }, []);


  useEffect(() => {
    if (!showRecentActivity) return;

    let cancelled = false;

    const fetchRecentActivity = async () => {
      try {
        setActivityLoading(true);
        setActivityError("");

        const data = await getAuditLogs({
          page: 1,
          limit: 6,
          area: "all",
        });

        if (!cancelled) {
          setRecentActivity(data.logs || []);
        }
      } catch (error) {
        if (!cancelled) {
          setActivityError(
            error.message || "Unable to load recent activity."
          );
        }
      } finally {
        if (!cancelled) {
          setActivityLoading(false);
        }
      }
    };

    fetchRecentActivity();

    return () => {
      cancelled = true;
    };
  }, [showRecentActivity]);

  const stats = overview?.stats;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <header className="space-y-2 pb-6 border-b border-ivory-200">
        <p className="text-xs font-semibold tracking-[0.14em] uppercase text-heritage-800">
          {dashboardLabel}
        </p>

        <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
          {dashboardTitle}
        </h1>

        <p className="text-sm sm:text-base text-ink-muted">
          Tasks waiting for you, based on your responsibilities.
        </p>

        <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs sm:text-sm text-ink-muted">
          <span>Your responsibilities: {responsibilities}</span>
        </div>
      </header>

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Summary Statistics: Admin and Executive only */}
      {showStats && (
        <section
          aria-label="Key figures"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
        >
          {STAT_CARDS.map((stat) => {
            const Icon = stat.icon;

            return (
              <Link
                key={stat.id}
                to={stat.to}
                className="group rounded-2xl border border-ivory-200/90 bg-white p-5 shadow-2xs transition-colors hover:border-heritage-800/35 hover:bg-[#fffdfb] space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-ink-muted">
                    {stat.label}
                  </span>

                  <Icon
                    size={20}
                    strokeWidth={1.8}
                    className="shrink-0 text-heritage-800"
                  />
                </div>

                <div className="space-y-2.5">
                  <p className="font-heading text-3xl sm:text-4xl font-semibold text-heritage-950">
                    {loading
                      ? "—"
                      : (stats?.[stat.key] ?? 0).toLocaleString()}
                  </p>
                </div>
              </Link>
            );
          })}
        </section>
      )}

      {/* Dashboard Responsibility Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

        {/* Waiting for You: Admin, Executive and Year Set Leader */}
        {canSeeWaitingForYou && (
          <section
            aria-labelledby="waiting-for-you-heading"
            className="rounded-2xl border border-ivory-200/90 bg-white p-5 sm:p-6 shadow-2xs space-y-4"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h2
                id="waiting-for-you-heading"
                className="font-heading text-xl font-semibold tracking-tight text-heritage-950"
              >
                Waiting for you
              </h2>

              <Link
                to="/dashboard/admin/verification"
                className="text-xs sm:text-sm font-semibold text-heritage-800 hover:underline underline-offset-4"
              >
                Open queue
              </Link>
            </div>

            <div className="divide-y divide-ivory-200/80">
              {WAITING_FOR_YOU
                .filter((item) => {
                  if (item.label === "Open reports") return isExecutive;
                  if (item.label === "Manage events") return isExecutive;

                  return true;
                })
                .map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="group flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <Icon
                          size={18}
                          strokeWidth={1.8}
                          className="mt-0.5 shrink-0 text-heritage-800"
                        />

                        <div className="min-w-0 space-y-0.5">
                          <p className="text-sm font-semibold text-heritage-950 group-hover:text-heritage-800 transition-colors">
                            {item.label}
                          </p>

                          <p className="text-xs text-ink-muted">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <ArrowRight
                        size={16}
                        className="shrink-0 text-ink-muted group-hover:text-heritage-800 transition-colors"
                      />
                    </Link>
                  );
                })}
            </div>
          </section>
        )}

        {/* PRO Responsibilities: PRO only */}
        {isPro && (
          <section
            aria-labelledby="pro-responsibilities-heading"
            className="rounded-2xl border border-ivory-200/90 bg-white p-5 sm:p-6 shadow-2xs space-y-4"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h2
                id="pro-responsibilities-heading"
                className="font-heading text-xl font-semibold tracking-tight text-heritage-950"
              >
                Public Relations
              </h2>

              <span className="text-xs sm:text-sm font-semibold text-heritage-800">
                PRO
              </span>
            </div>

            <div className="divide-y divide-ivory-200/80">
              {PRO_RESPONSIBILITIES.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="group flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <Icon
                        size={18}
                        strokeWidth={1.8}
                        className="mt-0.5 shrink-0 text-heritage-800"
                      />

                      <div className="min-w-0 space-y-0.5">
                        <p className="text-sm font-semibold text-heritage-950 group-hover:text-heritage-800 transition-colors">
                          {item.label}
                        </p>

                        <p className="text-xs text-ink-muted">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <ArrowRight
                      size={16}
                      className="shrink-0 text-ink-muted group-hover:text-heritage-800 transition-colors"
                    />
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Recent Activity: Admin and Executive only */}
        {showRecentActivity && (
          <section
            aria-labelledby="recent-activity-heading"
            className="rounded-2xl border border-ivory-200/90 bg-white p-5 sm:p-6 shadow-2xs space-y-4"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h2
                id="recent-activity-heading"
                className="font-heading text-xl font-semibold tracking-tight text-heritage-950"
              >
                Recent activity
              </h2>

              <Link
                to="/dashboard/admin/audit-log"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-heritage-800 hover:underline underline-offset-4"
              >
                <FileText size={13} />
                <span>Audit log</span>
              </Link>
            </div>

            <div className="divide-y divide-ivory-200/80">
              {activityLoading ? (
                <div className="py-6 text-center text-sm text-ink-muted">
                  Loading recent activity...
                </div>
              ) : activityError ? (
                <div className="py-6 text-center text-sm text-red-600">
                  {activityError}
                </div>
              ) : recentActivity.length === 0 ? (
                <div className="py-6 text-center text-sm text-ink-muted">
                  No recent activity found.
                </div>
              ) : (
                recentActivity.map((log) => (
                  <div key={log._id} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-heritage-800" />

                      <div className="min-w-0 space-y-1">
                        <p className="text-sm font-semibold text-heritage-950">
                          {formatActivityAction(log.action)}
                        </p>

                        <p className="text-sm text-ink-muted">
                          {getActivityRecord(log)}
                        </p>

                        <p className="text-xs text-ink-muted">
                          {getActivityActor(log)} ·{" "}
                          {formatActivityDate(log.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default AdminOverview;
