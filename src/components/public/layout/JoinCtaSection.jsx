import { Link } from "react-router-dom";
import { Users, HelpCircle } from "lucide-react";
import Container from "./Container.jsx";
import Button from "../ui/Button.jsx"

function JoinCtaSection({
  title = "Be part of the MOGSOSA story",
  primaryLabel = "Join MOGSOSA",
  primaryTo = "/register",
  secondaryLabel = "Read the FAQ",
  secondaryTo = "/faq",
}) {
  return (
    <section className="border-t border-gold-400/50 bg-[#f6f1ea] py-8 sm:py-10">
      <Container size="wide">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          {/* Left Icon + Heading */}
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-full bg-heritage-800 text-white shadow-2xs">
              <Users size={22} strokeWidth={2} />
            </div>

            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-heritage-900">
                {title}
              </h2>
            </div>
          </div>

          {/* Right Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={primaryTo}
              
            >
              <Button variant="primary" >
                {primaryLabel}
              </Button>

            </Link>

            <Link
              to={secondaryTo}
              className="inline-flex items-center justify-center gap-2  border border-gray-300 bg-white px-5 py-2.5 rounded-md text-sm sm:text-base font-semibold text-heritage-900 shadow-2xs transition-colors hover:bg-heritage-50"
            >
              <HelpCircle size={18} className="text-heritage-900" />
              <span>{secondaryLabel}</span>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default JoinCtaSection;