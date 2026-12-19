
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, LogOut, Repeat } from "lucide-react";

import { useAuth } from "../../../context/AuthContext";

function getInitials(name = "Demo Member") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function MemberProfileDropdown({
  memberName = "Demo Member",
  memberRole = "Verified alumni member",
  onNavigate = null,
  onSignOut = null,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const { user } = useAuth();

  // Roles permitted to access the management portal.
  const canAccessAdmin = user?.roles?.some((role) =>
    ["admin", "executive", "yearSetLeader", "pro"].includes(role)
  );

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const handleLinkClick = () => {
    setOpen(false);

    if (onNavigate) onNavigate();
  };

  const handleSignOutClick = () => {
    setOpen(false);

    if (onSignOut) {
      onSignOut();
    }
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Profile Trigger */}
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex items-center gap-2.5 rounded-full py-1 pl-1.5 pr-3 text-left transition-colors cursor-pointer ${
          open
            ? "bg-ivory-100/90 ring-1 ring-ivory-300"
            : "hover:bg-ivory-50"
        }`}
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f3dedc] text-xs font-semibold text-heritage-800">
          {getInitials(memberName)}
        </span>

        <span className="hidden sm:inline text-sm font-semibold text-heritage-950">
          {memberName}
        </span>

        <ChevronDown
          size={15}
          className={`text-ink-muted transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-64 rounded-2xl border border-ivory-200 bg-white py-2 shadow-lg z-30"
        >
          {/* Identity Summary */}
          <div className="border-b border-ivory-200/80 px-4 py-2.5">
            <p className="text-sm font-semibold text-heritage-950 truncate">
              {memberName}
            </p>

            {memberRole && (
              <p className="text-xs text-ink-muted truncate">
                {memberRole}
              </p>
            )}
          </div>

          {/* Primary Menu Links */}
          <div className="py-1.5">
           
            {/* Management Area - Authorized Roles Only */}
            {canAccessAdmin && (
              <Link
                to="/dashboard/admin"
                role="menuitem"
                onClick={handleLinkClick}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-heritage-950 hover:bg-ivory-50 transition-colors"
              >
                <Repeat size={16} strokeWidth={1.8} className="text-ink-muted" />
                <span>Management area</span>
              </Link>
            )}

            <Link
              to="/dashboard/member/profile"
              role="menuitem"
              onClick={handleLinkClick}
              className="block px-4 py-2.5 text-sm font-medium text-heritage-950 hover:bg-ivory-50 transition-colors"
            >
              Account settings
            </Link>

            <Link
              to="/"
              role="menuitem"
              onClick={handleLinkClick}
              className="block px-4 py-2.5 text-sm font-medium text-heritage-950 hover:bg-ivory-50 transition-colors"
            >
              Public website
            </Link>
          </div>

          {/* Sign Out */}
          <div className="border-t border-ivory-200/80 pt-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={handleSignOutClick}
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium text-heritage-950 hover:bg-ivory-50 transition-colors cursor-pointer"
            >
              <LogOut
                size={16}
                strokeWidth={1.8}
                className="text-ink-muted"
              />

              <span>Sign out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default MemberProfileDropdown;
