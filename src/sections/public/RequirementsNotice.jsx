import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, ArrowRight } from "lucide-react";

function RequirementsNotice({
  title = "What you will need (5 details)",
  description = "Your full name, an email address, a phone number, your graduating year, your country of residence.",
  extraDetails = "We never ask for your date of birth or home address. Having these ready makes graduating set verification faster once you submit.",
  faqLabel = "More questions? Read the FAQ",
  faqTo = "/faqs",
  defaultOpen = false,
  className = "",
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div
      className={`border-t border-white/15 pt-4 text-white ${className}`}
    >
      {/* Clickable Toggle Header */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-4 py-1 text-left cursor-pointer group"
      >
        <span className="text-base sm:text-lg font-semibold leading-snug text-white group-hover:text-gold-300 transition-colors">
          {title}
        </span>

        <ChevronDown
          size={20}
          strokeWidth={2}
          className={`shrink-0 text-white/80 transition-transform duration-300 group-hover:text-white ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Collapsible Details Panel */}
      <div
        className={`grid transition-all duration-300 ease-out ${
          isOpen
            ? "grid-rows-[1fr] opacity-100 pt-3"
            : "grid-rows-[0fr] opacity-0 pointer-events-none"
        }`}
      >
        <div className="overflow-hidden space-y-3">
          <p className="text-sm sm:text-base leading-relaxed text-white/90">
            {description}
          </p>

          

          <div className="pt-1 pb-1">
            <Link
              to={faqTo}
              className="group/link inline-flex items-center gap-2 border-b border-white/80 pb-0.5 text-sm sm:text-base font-medium text-gold-100 transition-colors hover:border-white hover:text-white"
            >
              <span>{faqLabel}</span>
              <ArrowRight
                size={17}
                strokeWidth={2}
                className="transition-transform duration-200 group-hover/link:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RequirementsNotice;