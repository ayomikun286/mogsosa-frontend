import { AlertTriangle, User, Circle } from "lucide-react";
import Container from "../../components/public/layout/Container.jsx";

const DEFAULT_OFFICERS = [
  {
    id: "president",
    role: "PRESIDENT",
    name: "Name to be confirmed",
    photo: null,
    responsibility: "Leads the association and chairs its meetings.",
    bioNote: "Biography to be supplied.",
    statusLabel: "Example position",
  },
  {
    id: "vice-president",
    role: "VICE-PRESIDENT",
    name: "Name to be confirmed",
    photo: null,
    responsibility: "Supports the President and deputises when needed.",
    bioNote: "Biography to be supplied.",
    statusLabel: "Example position",
  },
  {
    id: "general-secretary",
    role: "GENERAL SECRETARY",
    name: "Name to be confirmed",
    photo: null,
    responsibility:
      "Keeps the association's records, minutes and correspondence.",
    bioNote: "Biography to be supplied.",
    statusLabel: "Example position",
  },
  {
    id: "assistant-general-secretary",
    role: "ASSISTANT GENERAL SECRETARY",
    name: "Name to be confirmed",
    photo: null,
    responsibility:
      "Assists the General Secretary with documentation and secretariat duties.",
    bioNote: "Biography to be supplied.",
    statusLabel: "Example position",
  },
  {
    id: "treasurer",
    role: "TREASURER",
    name: "Name to be confirmed",
    photo: null,
    responsibility:
      "Safekeeps association funds and oversees financial disbursements.",
    bioNote: "Biography to be supplied.",
    statusLabel: "Example position",
  },
  {
    id: "financial-secretary",
    role: "FINANCIAL SECRETARY",
    name: "Name to be confirmed",
    photo: null,
    responsibility:
      "Maintains dues, levies and financial records for all sets.",
    bioNote: "Biography to be supplied.",
    statusLabel: "Example position",
  },
];

function ExecutiveOfficersSection({
  eyebrow = "NATIONAL EXECUTIVE",
  title = "Officers and their responsibilities",
  noticeTitle = "Officers not yet confirmed",
  noticeBody = "The positions below are examples showing how leadership profiles will appear. Names, photographs and biographies will only be published once supplied and approved by the association.",
  officers = DEFAULT_OFFICERS,
}) {
  return (
    <section className="py-12 lg:px-12 sm:py-16 bg-white">
      <Container size="wide">
        <div className="space-y-8 sm:space-y-10">
          {/* Section Header */}
          <div className="space-y-2.5">
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-heritage-800">
              {eyebrow}
            </p>

            <h2 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
              {title}
            </h2>
          </div>

          {/* Full-Width Confirmation Notice Banner */}
          {/* {noticeBody && (
            <div className="rounded-2xl border border-amber-300/80 bg-[#f6ebd3] px-5 py-4 sm:px-6 sm:py-5 shadow-2xs flex items-start gap-3">
              <AlertTriangle
                size={18}
                strokeWidth={2}
                className="mt-0.5 shrink-0 text-amber-800"
              />
              <div className="space-y-1">
                <h3 className="text-sm sm:text-base font-semibold text-amber-950 leading-snug">
                  {noticeTitle}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-amber-950/85">
                  {noticeBody}
                </p>
              </div>
            </div>
          )} */}

          {/* 3-Column Officers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {officers.map((officer) => (
              <article
                key={officer.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-ivory-300/80 bg-white shadow-2xs"
              >
                {/* Top Portrait Area / Placeholder */}
                <div className="flex h-56 sm:h-64 w-full items-center justify-center bg-[#ebe4d7]">
                  {officer.photo ? (
                    <img
                      src={officer.photo}
                      alt={officer.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-stone-300 bg-[#f9f6f0] text-stone-600">
                      <User size={30} strokeWidth={1.75} />
                    </div>
                  )}
                </div>

                {/* Bottom Details Body */}
                <div className="flex flex-1 flex-col justify-between p-6 sm:p-7 space-y-5">
                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-heritage-800">
                      {officer.role}
                    </p>

                    <h3 className="font-heading text-xl sm:text-[1.35rem] font-semibold text-heritage-950 leading-snug">
                      {officer.name}
                    </h3>

                    <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                      {officer.responsibility}
                    </p>
                  </div>

                  {/* Bio Note & Status Pill */}
                  <div className="space-y-3 pt-1">
                    {officer.bioNote && (
                      <p className="text-xs sm:text-sm italic leading-relaxed text-ink-muted/90">
                        {officer.bioNote}
                      </p>
                    )}

                    {officer.statusLabel && (
                      <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-ivory-300 bg-ivory-100/80 px-3 py-1 text-xs font-semibold text-ink-muted">
                          <Circle size={11} strokeWidth={2} />
                          <span>{officer.statusLabel}</span>
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

export default ExecutiveOfficersSection;