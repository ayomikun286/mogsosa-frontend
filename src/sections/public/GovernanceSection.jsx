import { Link } from "react-router-dom";
import { FileText, Landmark, Users, BookCheck, ArrowRight } from "lucide-react";
import Container from "../../components/public/layout/Container.jsx";
import Button from "../../components/public/ui/Button.jsx"
const GOVERNANCE_ITEMS = [
  {
    id: "constitution",
    icon: FileText,
    title: "Constitution",
    description:
      "The association's constitution and rules will be published here once supplied by the executive.",
    linkLabel: null,
    to: null,
  },
  {
    id: "national-executive",
    icon: Landmark,
    title: "National executive",
    description:
      "Officers, their responsibilities and terms of office. See the leadership page.",
    linkLabel: "Leadership",
    to: "/leadership",
  },
  {
    id: "graduating-sets",
    icon: Users,
    title: "Graduating sets",
    description:
      "Each set is represented by a chairman or appointed verifier who confirms new members.",
    linkLabel: "Graduating sets",
    to: "/class-sets",
  },
  {
    id: "general-meetings",
    icon: BookCheck,
    title: "General meetings",
    description:
      "How decisions are made, and where approved minutes and reports can be found.",
    linkLabel: null,
    to: null,
  },
];

function GovernanceSection({
  eyebrow = "GOVERNANCE",
  title = "How MOGSOSA is organised",
  subtitle = "This section will hold the association's official governance information once it is supplied.",
  items = GOVERNANCE_ITEMS,
}) {
  return (
    <section className="py-12 lg:px-12 sm:py-16">
      <Container size="wide">
        <div className="space-y-8 sm:space-y-10  lg:p-20">
          {/* Section Header */}
          <div className="space-y-2.5">
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-heritage-800">
              {eyebrow}
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-900">
              {title}
            </h2>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
              {subtitle}
            </p>
          </div>

          {/* 2x2 Governance Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {items.map((item) => {
              const IconComponent = item.icon;

              return (
                <article
                  key={item.id}
                  className="rounded-2xl bg-white border border-dashed border-gray-200/80 bg-white p-6 sm:p-7 shadow-2xs flex items-start gap-4 sm:gap-5"
                >
                  {/* Circular Soft Maroon Icon Badge */}
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-heritage-50 text-heritage-800">
                    <IconComponent size={20} strokeWidth={1.9} />
                  </div>

                  {/* Card Content */}
                  <div className="min-w-0 flex-1 space-y-2">
                    <h3 className="font-heading text-lg sm:text-xl font-semibold text-heritage-900 leading-snug">
                      {item.title}
                    </h3>

                    <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                      {item.description}
                    </p>

                    {item.linkLabel && item.to && (
                      <div className="pt-1.5">
                        <Link
                          to={item.to}
                          className="group inline-flex items-center gap-1.5 text-sm sm:text-base font-semibold text-heritage-800 transition-colors hover:text-heritage-950"
                        >
                          <span>{item.linkLabel}</span>
                          <ArrowRight
                            size={16}
                            className="transition-transform duration-200 group-hover:translate-x-1"
                          />
                        </Link>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <div className="flex gap-3 items-center">
            <a href="/register">
              <Button variant="primary">
                join MOGSOSA
            </Button>
            </a>

            <a href="/contact">
              <Button variant="white" className="border bg-white/50">
                Contact the association 
            </Button>
            </a>

          </div>
        </div>
      </Container>
    </section>
  );
}

export default GovernanceSection;