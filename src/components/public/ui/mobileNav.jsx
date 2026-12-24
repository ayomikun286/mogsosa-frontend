
import React, { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { LuX } from "react-icons/lu";

const NAV_SECTIONS = [
  {
    title: "ABOUT MOGSOSA",
    items: [
      { label: "The MOGSOSA", to: "/about" },
      { label: "Our History", to: "/history" },
      { label: "Our Leadership", to: "/leadership" },
      { label: "Our Heritage", to: "/heritage" },
    ],
  },
  {
    title: "COMMUNITY",
    items: [
      { label: "Year Sets", to: "/class-sets" },
      { label: "Our Projects", to: "/projects" },
      { label: "Social Media Directory", to: "/social-media" },
    ],
  },
  {
    title: "HELP",
    items: [
      { label: "FAQs", to: "/faqs" },
      { label: "Contact", to: "/contact" },
    ],
  },
  {
    title: "NEWS & EVENTS",
    items: [
      { label: "School News", to: "/news" },
      { label: "MOGSOSA Events", to: "/events" },
      { label: "Announcements", to: "/announcements" },
    ],
  },
];

function isPathActive(currentPathname, targetPath) {
  if (!currentPathname || !targetPath) return false;
  if (targetPath === "/") return currentPathname === "/";

  return (
    currentPathname === targetPath ||
    currentPathname.startsWith(`${targetPath}/`)
  );
}

const MobileNav = ({
  onClose,
  onJoin = "/register",
  onSignIn = "/login",
  isAuthenticated = false,
  onSignOut,
}) => {
  const drawerRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const handleBackdropClick = (event) => {
    if (drawerRef.current && !drawerRef.current.contains(event.target)) {
      onClose?.(false);
    }
  };

  const handleSignOut = async () => {
    await onSignOut?.();
    onClose?.(false);
  };

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex justify-end bg-black/20 backdrop-blur-[5px]"
    >
      <aside
        ref={drawerRef}
        aria-label="Mobile navigation"
        className="flex h-dvh w-full max-w-88 flex-col overflow-hidden bg-white shadow-xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-ivory-300/80 bg-white px-5 py-2">
          <h2 className="text-lg font-semibold text-ink-muted">
            Menu
          </h2>

          <button
            type="button"
            onClick={() => onClose?.(false)}
            aria-label="Close menu"
            className="cursor-pointer rounded-lg bg-white p-3 hover:bg-heritage-200/20"
          >
            <LuX size={18} />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-4 overflow-y-auto px-2 pt-3 pb-12">
          {NAV_SECTIONS.map((section) => (
            <div key={section.title} className="flex flex-col gap-1">
              <p className="px-3 text-[13px] font-semibold tracking-wider text-ink-muted">
                {section.title}
              </p>

              {section.items.map((item) => {
                const active = isPathActive(pathname, item.to);

                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? "page" : undefined}
                    onClick={() => onClose?.(false)}
                    className={`rounded-lg p-2 transition-colors ${
                      active
                        ? "bg-heritage-100/50 font-semibold text-heritage-900 ring-1 ring-heritage-800/15"
                        : "font-medium text-ink hover:bg-heritage-300/20"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          ))}

          <hr className="my-2" />

          <div className="flex flex-col items-center justify-center gap-2 p-2">
            <Link
              to={isAuthenticated ? "/dashboard/member" : onJoin}
              onClick={() => onClose?.(false)}
              className="w-full"
            >
              <span className="block w-full cursor-pointer rounded-lg bg-heritage-700 p-2 text-center font-semibold text-white hover:bg-heritage-800/85">
                {isAuthenticated ? "Back to Portal" : "Join MOGSOSA"}
              </span>
            </Link>

            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full cursor-pointer rounded-lg border border-gray-400/20 bg-heritage-100/40 p-2 font-semibold text-ink hover:bg-heritage-100/60"
              >
                Sign Out
              </button>
            ) : (
              <Link
                to={onSignIn}
                onClick={() => onClose?.(false)}
                className="w-full rounded-lg border border-gray-400/20 bg-heritage-100/40 p-2 text-center font-semibold text-ink hover:bg-heritage-100/60"
              >
                Sign in
              </Link>
            )}
          </div>
        </nav>
      </aside>
    </div>
  );
};

export default MobileNav;
