
import React from "react";
import { NavLink, Link } from "react-router-dom";
import {
  LayoutGrid,
  BadgeCheck,
  Users,
  UserRound,
  Megaphone,
  Archive,
  Calendar,
  Sprout,
  FileText,
  BarChart2,
  Repeat,
  Globe,
  X,
  Key,
   Share2,
} from "lucide-react";

import { useAuth } from "../../../context/AuthContext.jsx";

// Each navigation item declares which roles can see it.
const TOP_NAV = [
  {
    label: "Overview",
    to: "/dashboard/admin",
    icon: LayoutGrid,
    end: true,
    roles: ["admin", "executive", "yearSetLeader","pro"],
  },
];

const MEMBERS_NAV = [
  {
    label: "Verification",
    to: "/dashboard/admin/verification",
    icon: BadgeCheck,
    roles: ["admin", "executive", "yearSetLeader"],
  },
  {
    label: "Members",
    to: "/dashboard/admin/members",
    icon: Users,
    roles: ["admin", "executive", "yearSetLeader"],
  },
  {
    label: "Class sets",
    to: "/dashboard/admin/class-sets",
    icon: UserRound,
    roles: ["admin", "executive"],
  },
];

const CONTENT_NAV = [
  {
    label: "Set updates",
    to: "/dashboard/admin/set-update",
    icon: Megaphone,
    roles: ["yearSetLeader"],
  },

  {
    label: "Announcement",
    to: "/dashboard/admin/announcement",
    icon: Megaphone,
    roles: ["pro"],
  },
   {
    label: "approvals",
    to: "/dashboard/admin/approvals",
    icon: Megaphone,
    roles: ["executive"],
  },
  {
  label: "Social Media",
  to: "/dashboard/admin/social-media",
  icon: Share2,
  roles: ["pro", "executive", "yearSetLeader"],
},
  {
    label: "Media",
    to: "/dashboard/admin/media",
    icon: Archive,
    roles: [ "executive", "pro", "yearSetLeader"],
  },
  {
    label: "Events",
    to: "/dashboard/admin/events",
    icon: Calendar,
    roles: ["executive", "pro", "yearSetLeader"],
  },
  // {
  //   label: "Projects",
  //   to: "/dashboard/admin/projects",
  //   icon: Sprout,
  //   badge: "Planned",
  //   roles: ["executive"],
  // },
  {
    label: "Heritage",
    to: "/dashboard/admin/heritage-archive",
    icon: Archive,
    roles: ["executive", "pro", "yearSetLeader"],
  },
  {
    label: "Documents",
    to: "/dashboard/admin/documents",
    icon: FileText,
    roles: ["pro", "executive"],
},
];

const GOVERNANCE_NAV = [
   {
    label: "Role and access",
    to: "/dashboard/admin/role",
    icon: Key,
    roles: ["admin",],
  },
  {
    label: "Audit log",
    to: "/dashboard/admin/audit-log",
    icon: FileText,
    roles: ["admin", "executive"],
  },
  // {
  //   label: "Reports",
  //   to: "/dashboard/admin/reports",
  //   icon: BarChart2,
  //   roles: ["executive",],
  // },
];

function NavSection({ title, items, onNavigate }) {
  if (!items?.length) return null;

  return (
    <div className="space-y-1.5">
      {title && (
        <p className="px-3.5 pb-1 text-[11px] font-semibold tracking-[0.14em] uppercase text-ink-muted">
          {title}
        </p>
      )}

      <nav className="space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isPlanned = item.badge === "Planned";

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `group flex items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm transition-colors ${
                  isActive
                    ? "bg-[#f3efea] font-semibold text-heritage-950"
                    : "font-medium text-heritage-950 hover:bg-ivory-50"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3.5 min-w-0">
                    <Icon
                      size={18}
                      strokeWidth={1.8}
                      className={
                        isPlanned
                          ? "shrink-0 text-[#7d8a3e]"
                          : "shrink-0 text-heritage-800"
                      }
                    />
                    <span className="truncate">{item.label}</span>
                  </span>

                  {item.badge && (
                    <span className="shrink-0 rounded-full border border-amber-300/90 bg-[#fcf5e8] px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}

function SidebarBody({
  crestSrc,
  onNavigate,
  onSwitchToMemberArea,
  topNav,
  membersNav,
  contentNav,
  governanceNav,
}) {
  return (
    <div className="flex h-full flex-col bg-white">
      {/* Brand */}
      <div className="shrink-0 z-10 flex items-center justify-between px-5 py-4 border-b border-ivory-200 bg-white">
        <Link
          to="/dashboard/admin"
          onClick={onNavigate}
          className="flex items-center gap-3.5"
        >
          <img
            src={crestSrc}
            alt="MOGSOSA crest"
            className="h-10 w-10 rounded-full object-contain"
          />

          <span className="font-heading text-2xl font-semibold tracking-tight text-heritage-950">
            MOGSOSA
          </span>
        </Link>

        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close navigation menu"
            className="lg:hidden rounded-lg p-1.5 text-ink-muted hover:bg-ivory-100 hover:text-heritage-950 cursor-pointer"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3 py-4 space-y-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <NavSection items={topNav} onNavigate={onNavigate} />

        <NavSection
          title="Members"
          items={membersNav}
          onNavigate={onNavigate}
        />

        <NavSection
          title="Content"
          items={contentNav}
          onNavigate={onNavigate}
        />

        <NavSection
          title="Governance"
          items={governanceNav}
          onNavigate={onNavigate}
        />

        {/* Switch to member area */}
        <div className="pt-1">
          {onSwitchToMemberArea ? (
            <button
              type="button"
              onClick={() => {
                onNavigate?.();
                onSwitchToMemberArea();
              }}
              className="flex w-full items-center gap-3 rounded-xl border border-dashed border-ivory-300 px-3.5 py-3 text-left text-sm font-medium text-ink-muted hover:border-heritage-800/40 hover:bg-ivory-50 hover:text-heritage-950 transition-colors cursor-pointer"
            >
              <Repeat size={18} strokeWidth={1.8} />
              <span>Switch to member area</span>
            </button>
          ) : (
            <Link
              to="/dashboard/member"
              onClick={onNavigate}
              className="flex w-full items-center gap-3 rounded-xl border border-dashed border-ivory-300 px-3.5 py-3 text-left text-sm font-medium text-ink-muted hover:border-heritage-800/40 hover:bg-ivory-50 hover:text-heritage-950 transition-colors"
            >
              <Repeat size={18} strokeWidth={1.8} />
              <span>Switch to member area</span>
            </Link>
          )}
        </div>
      </div>

      {/* Public website */}
      <div className="shrink-0 border-t border-ivory-200 bg-white px-3 py-3">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink-muted transition-colors hover:bg-ivory-50 hover:text-heritage-950"
        >
          <Globe size={18} strokeWidth={1.8} />
          <span>Public website</span>
        </Link>
      </div>
    </div>
  );
}

function AdminSidebar({
  crestSrc = "/images/mogsosa-crest.png",
  mobileOpen = false,
  onCloseMobile = () => {},
  onSwitchToMemberArea = null,
}) {
  const { user } = useAuth();

  const userRoles = user?.roles || [];

  // Keep an item when the user has at least one permitted role.
  const filterNavigation = (items) =>
    items.filter((item) =>
      item.roles.some((role) => userRoles.includes(role))
    );

  const sidebarProps = {
    crestSrc,
    topNav: filterNavigation(TOP_NAV),
    membersNav: filterNavigation(MEMBERS_NAV),
    contentNav: filterNavigation(CONTENT_NAV),
    governanceNav: filterNavigation(GOVERNANCE_NAV),
  };

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 border-r border-ivory-200 bg-white">
        <div className="sticky top-0 h-screen">
          <SidebarBody
            {...sidebarProps}
            onSwitchToMemberArea={onSwitchToMemberArea}
          />
        </div>
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/35"
            onClick={onCloseMobile}
          />

          <aside className="relative z-10 w-64 max-w-[80vw] h-full bg-white shadow-lg">
            <SidebarBody
              {...sidebarProps}
              onNavigate={onCloseMobile}
              onSwitchToMemberArea={onSwitchToMemberArea}
            />
          </aside>
        </div>
      )}
    </>
  );
}

export default AdminSidebar;
