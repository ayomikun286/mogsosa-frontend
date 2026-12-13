import { Link } from "react-router-dom";
import {
  FileText,
  Camera,
  Archive,
  MessageSquareQuote,
} from "lucide-react";

const RECORD_METHODS = [
  {
    id: "verified-facts",
    icon: FileText,
    title: "Verified facts",
    description:
      "Dates and events confirmed by the association or reliable records.",
  },
  {
    id: "photographs",
    icon: Camera,
    title: "Photographs",
    description: "Approved images with captions, years and permission.",
  },
  {
    id: "documents",
    icon: Archive,
    title: "Documents",
    description: "Programmes, letters and reports, shared by their owners.",
  },
  {
    id: "memories",
    icon: MessageSquareQuote,
    title: "Memories",
    description: "Recollections from old students and former staff.",
  },
];

function HistoryRecordedCard({
  heading = "How our history is recorded",
  items = RECORD_METHODS,
  ctaLabel = "Visit the heritage archive",
  ctaTo = "/about/heritage",
}) {
  return (
    <aside className="rounded-2xl border border-ivory-300/80 bg-white p-6 sm:p-8 shadow-2xs space-y-6">
      {/* Card Heading */}
      <h3 className="font-heading text-xl sm:text-2xl font-semibold text-heritage-950 tracking-tight">
        {heading}
      </h3>

      {/* Recording Methods List */}
      <ul className="space-y-5">
        {items.map((item) => {
          const IconComponent = item.icon;

          return (
            <li key={item.id} className="flex items-start gap-3.5">
              <span className="mt-0.5 shrink-0 text-heritage-800">
                <IconComponent size={19} strokeWidth={2} />
              </span>

              <div className="space-y-1">
                <h4 className="text-sm sm:text-base font-semibold text-heritage-950 leading-snug">
                  {item.title}
                </h4>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {item.description}
                </p>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Bottom CTA Button */}
      <div className="pt-1">
        <Link
          to={ctaTo}
          className="flex w-full items-center justify-center rounded-xl border border-ivory-300 bg-ivory-100/80 px-5 py-2.5 text-sm sm:text-base font-semibold text-heritage-950 transition-colors hover:bg-ivory-200/80"
        >
          {ctaLabel}
        </Link>
      </div>
    </aside>
  );
}

export default HistoryRecordedCard;