import React from "react";
import { Link } from "react-router-dom";
import {
  User,
  Users,
  FolderOpen,
  Newspaper,
  BadgeCheck,
  ArrowUpRight,
} from "lucide-react";

const DEFAULT_QUICK_LINKS = [
  {
    id: "update-profile",
    label: "Update my profile",
    to: "/dashboard/member/profile",
    icon: User,
  },
  {
    id: "find-classmates",
    label: "Find classmates",
    to: "/dashboard/member/classmates",
    icon: Users,
  },
  {
    id: "my-set",
    label: "My graduating set",
    to: "/dashboard/member/my-set",
    icon: Users,
  },
  {
    id: "documents",
    label: "Documents",
    to: "/dashboard/member/documents",
    icon: FolderOpen,
  },
  {
    id: "news-and-stories",
    label: "News and stories",
    to: "/news",
    icon: Newspaper,
  },
  {
    id: "verification-status",
    label: "Verification status",
    to: "/pending-verification",
    icon: BadgeCheck,
  },
];

function QuickLinksSection({
  title = "Quick links",
  links = DEFAULT_QUICK_LINKS,
  onLinkClick = null,
}) {
  return (
    <section aria-labelledby="quick-links-heading" className="space-y-4">
      <h2
        id="quick-links-heading"
        className="font-heading text-2xl font-semibold tracking-tight text-heritage-950"
      >
        {title}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {links.map((item) => {
          const Icon = item.icon || ArrowUpRight;

          const cardClasses =
            "group rounded-2xl border border-ivory-200/90 bg-white px-6 py-5 text-left shadow-2xs transition-all hover:border-heritage-800/40 hover:bg-[#fffdfb]";

          const inner = (
            <div className="space-y-3.5">
              <Icon
                size={22}
                strokeWidth={1.75}
                className="text-heritage-800 transition-transform group-hover:scale-105"
              />
              <p className=" text-[16px] font-semibold text-heritage-950 group-hover:text-heritage-800 transition-colors">
                {item.label}
              </p>
            </div>
          );

          if (item.onClick) {
            return (
              <button
                key={item.id || item.label}
                type="button"
                onClick={() => {
                  item.onClick(item);
                  if (onLinkClick) onLinkClick(item);
                }}
                className={`${cardClasses} w-full cursor-pointer`}
              >
                {inner}
              </button>
            );
          }

          if (item.external) {
            return (
              <a
                key={item.id || item.label}
                href={item.to}
                target="_blank"
                rel="noreferrer"
                onClick={() => onLinkClick && onLinkClick(item)}
                className={cardClasses}
              >
                {inner}
              </a>
            );
          }

          return (
            <Link
              key={item.id || item.label}
              to={item.to}
              onClick={() => onLinkClick && onLinkClick(item)}
              className={cardClasses}
            >
              {inner}
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export default QuickLinksSection;