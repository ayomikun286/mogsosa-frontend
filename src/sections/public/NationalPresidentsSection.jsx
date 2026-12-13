import { Landmark, HelpCircle } from "lucide-react";
import Container from "../../components/public/layout/Container.jsx";

const DEFAULT_NATIONAL_PRESIDENTS = [
  {
    id: "abdul-lateef-bamigbade",
    period: "REPORTED 2018 TO 2019",
    name: "Alhaji Abdul Lateef Bamigbade",
    description:
      "Led the association at its founding and at the 2019 Golden Jubilee.",
    source: "Source: Nigerian Tribune, November 2019",
    badgeLabel: "From public records",
  },
  {
    id: "mojeed-adeleke",
    period: "REPORTED UNTIL NOVEMBER 2024",
    name: "Alhaji Mojeed Adeleke",
    description:
      "Named as the outgoing president at the 2024 Annual General Meeting.",
    source: "Source: Western Daily News, November 2024",
    badgeLabel: "From public records",
  },
  {
    id: "olalekan-lukman",
    period: "REPORTED FROM NOVEMBER 2024",
    name: "Rotarian Otunba Olalekan Lukman",
    description:
      "Inaugurated as president at the 2024 Annual General Meeting.",
    source: "Source: Western Daily News, November 2024",
    badgeLabel: "From public records",
  },
];

function NationalPresidentsSection({
  eyebrow = "FROM PUBLIC REPORTS",
  title = "National presidents",
  subtitleLines = [
    "Presidents named in newspaper reports since the association was established in 2018.",
    "Each period is when the person was reported in office, not a full term of office.",
  ],
  presidents = DEFAULT_NATIONAL_PRESIDENTS,
}) {
  return (
    <section className="py-12 lg:px-12 sm:py-16 bg-ivory-50 border">
      <Container size="wide">
        <div className="space-y-8  sm:space-y-10">
          {/* Section Header */}
          <div className="max-w-3xl space-y-2.5">
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-heritage-800">
              {eyebrow}
            </p>

            <h2 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
              {title}
            </h2>

           
          </div>

          {/* 3-Column Presidents Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {presidents.map((president) => (
              <article
                key={president.id}
                className="flex flex-col justify-between rounded-2xl border border-ivory-300/80 bg-white p-6 sm:p-7 shadow-2xs space-y-5"
              >
                <div className="space-y-3.5">
                  {/* Circular Soft Maroon Icon Badge */}
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-heritage-50 text-heritage-800">
                    <Landmark size={19} strokeWidth={1.9} />
                  </div>

                  {/* Period Eyebrow */}
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-heritage-800 pt-1">
                    {president.period}
                  </p>

                  {/* President Name */}
                  <h3 className="font-heading text-xl sm:text-[1.35rem] font-semibold text-heritage-950 leading-snug">
                    {president.name}
                  </h3>

                  {/* Role / Event Summary */}
                  <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                    {president.description}
                  </p>
                </div>

                {/* Footer Citation & Public Records Pill */}
                <div className="pt-2 space-y-3">
                  {president.source && (
                    <p className="text-xs sm:text-sm italic leading-relaxed text-ink-muted/90">
                      {president.source}
                    </p>
                  )}

                  {president.badgeLabel && (
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800">
                        <HelpCircle size={13} />
                        <span>{president.badgeLabel}</span>
                      </span>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

export default NationalPresidentsSection;