
import React from "react";
import { NavLink, Link } from "react-router-dom";
import {
  LayoutGrid,
  User,
  Users,
  UserCheck,
  Bell,
  Calendar,
  FolderOpen,
  Briefcase,
  Building2,
  Globe,
  Settings,
  Repeat,
  X,
  Store
} from "lucide-react";

import { useAuth } from "../../../context/AuthContext";

const MEMBERSHIP_NAV = [
  {
    label: "Dashboard",
    to: "/dashboard/member",
    icon: LayoutGrid,
    end: true,
  },
  {
    label: "My profile",
    to: "/dashboard/member/profile",
    icon: User,
  },
  {
    label: "My class set ",
    to: "/dashboard/member/my-set",
    icon: Users,
  },
  {
    label: "Mogsosa directory",
    to: "/dashboard/member/directory",
    icon: UserCheck,
  },
  {
    label: "Information centre",
    to: "/dashboard/member/announcements",
    icon: Bell,
  },
  {
    label: "Events",
    to: "/dashboard/member/events",
    icon: Calendar,
  },
  {
    label: "Business Hub",
    to: "/dashboard/member/business-hub",
    icon: Store,
  },
  {
    label: "Documents",
    to: "/dashboard/member/documents",
    icon: FolderOpen,
  },
  {
    label: "Settings",
    to: "/dashboard/member/settings",
    icon: Settings,
  },
];

const LATER_PHASE_NAV = [
  {
    label: "Opportunities",
    to: "/dashboard/member/opportunities",
    icon: Briefcase,
    badge: "Planned",
  },
  {
    label: "Business",
    to: "/dashboard/member/business",
    icon: Building2,
    badge: "Planned",
  },
];

function SidebarBody({
  crestSrc,
  onNavigate,
  canAccessAdmin,
}) {
  return (
    <div className="flex h-full flex-col bg-white">

      {/* Fixed Brand / Crest Header */}
      <div className="shrink-0 z-10 flex items-center justify-between px-5 py-4 border-b border-ivory-200 bg-white">
        <Link
          to="/dashboard/member"
          onClick={onNavigate}
          className="flex items-center gap-3"
        >
          <img
            src={crestSrc}
            alt="MOGSOSA crest"
            className="h-9 w-9 rounded-full object-contain"
          />

          <span className="font-heading text-lg font-bold tracking-wide text-heritage-950">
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

      {/* Scrollable Navigation Links Area */}
      <div className="flex-1 min-h-0 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">

        {/* My Membership */}
        <div className="px-3 pt-5 pb-3">
          <p className="px-3 pb-2 text-[11px] font-semibold tracking-wider uppercase text-ink-muted">
            My membership
          </p>

          <nav className="space-y-1">
            {MEMBERSHIP_NAV.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${isActive
                      ? "bg-[#f8f0ef] font-semibold text-heritage-800"
                      : "font-medium text-heritage-950/85 hover:bg-ivory-50 hover:text-heritage-950"
                    }`
                  }
                >
                  <Icon size={17} strokeWidth={1.8} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Coming in a Later Phase */}
        {/* <div className="px-3 pt-4 pb-4 border-t border-ivory-200/70">
          <p className="px-3 pb-2 text-[11px] font-semibold tracking-wider uppercase text-ink-muted">
            Coming in a later phase
          </p>

          <nav className="space-y-1">
            {LATER_PHASE_NAV.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onNavigate}
                  className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-heritage-950/75 hover:bg-ivory-50"
                >
                  <span className="flex items-center gap-3">
                    <Icon size={17} strokeWidth={1.8} />
                    <span>{item.label}</span>
                  </span>

                  {item.badge && (
                    <span className="rounded-full border border-amber-300/80 bg-[#fcf5e8] px-2 py-0.5 text-[11px] font-medium text-amber-900">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div> */}
      </div>

      {/* Fixed Bottom Links */}
      <div className="shrink-0 border-t border-ivory-200 bg-white p-3 space-y-1">

        {/* Switch to Admin Area */}
        {canAccessAdmin && (
          <Link
            to="/dashboard/admin"
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-xl border border-dashed border-ivory-300 px-3 py-2.5 text-sm font-medium text-ink-muted transition-colors hover:border-heritage-800/40 hover:bg-ivory-50 hover:text-heritage-950"
          >
            <Repeat size={17} strokeWidth={1.8} />
            <span>Management area</span>
          </Link>
        )}

        {/* Public Website */}
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-heritage-950/85 transition-colors hover:bg-ivory-50"
        >
          <Globe size={17} strokeWidth={1.8} />
          <span>Public website</span>
        </Link>
      </div>
    </div>
  );
}

function MemberSidebar({
  crestSrc = "/images/mogsosa-crest.png",
  mobileOpen = false,
  onCloseMobile = () => { },
}) {
  const { user } = useAuth();

  // Roles permitted to access the management portal.
  const canAccessAdmin = user?.roles?.some((role) =>
    ["admin", "executive", "yearSetLeader", "pro"].includes(role)
  );

  return (
    <>
      {/* Desktop Sidebar Container */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 border-r border-ivory-200 bg-white">
        <div className="sticky top-0 h-screen">
          <SidebarBody
            crestSrc={crestSrc}
            canAccessAdmin={canAccessAdmin}
          />
        </div>
      </aside>

      {/* Mobile Drawer Container */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/35"
            onClick={onCloseMobile}
          />

          <aside className="relative z-10 w-64 max-w-[80vw] h-full bg-white shadow-lg">
            <SidebarBody
              crestSrc={crestSrc}
              onNavigate={onCloseMobile}
              canAccessAdmin={canAccessAdmin}
            />
          </aside>
        </div>
      )}
    </>
  );
}

export default MemberSidebar;
