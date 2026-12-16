import React from "react";
import { Menu } from "lucide-react";
import { Link } from "react-router-dom";
import MemberProfileDropdown from "./MemberProfileDropdown.jsx";

function MemberNavbar({
  title = "Member area",
  memberName = "Demo Member",
  memberRole = "Verified alumni member",
  crestSrc,
  onNavigate,
  onSignOut,
  onOpenMobileMenu = () => {},
}) {
  return (
    <div className="sticky top-0 z-20">
      {/* Top Navbar Container */}
      <header className="flex items-center justify-between gap-4 bg-white border-b border-ivory-200 px-4 sm:px-8 py-3.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden rounded-lg border border-ivory-300 p-3 text-heritage-950 bg-ivory-100 hover:bg-ivory-200 cursor-pointer"
          >
            <Menu size={18} />
          </button>

          <div>
            <Link
              to="/dashboard/member"
              onClick={onNavigate}
              className="flex lg:hidden items-center gap-3"
            >
              <img
                src={crestSrc}
                alt="MOGSOSA crest"
                className="h-9 w-9 rounded-full object-contain"
              />
              <span className="font-heading text-lg font-semibold tracking-wide text-heritage-950">
                MOGSOSA
              </span>
            </Link>

            <span className="hidden lg:flex font-heading text-lg sm:text-xl font-semibold text-heritage-950">
              {title}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <MemberProfileDropdown
            memberName={memberName}
            memberRole={memberRole}
            onNavigate={onNavigate}
            onSignOut={onSignOut}
          />
        </div>
      </header>
    </div>
  );
}

export default MemberNavbar;