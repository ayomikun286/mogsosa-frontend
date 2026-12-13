import {
  CheckCircle2,
  Clock,
  HelpCircle,
  AlertTriangle,
} from "lucide-react";
import HistoryRecordedCard from "../../components/public/layout/HistoryRecordedCard.jsx";
import Container from "../../components/public/layout/Container.jsx";

const DEFAULT_TIMELINE_ENTRIES = [
  {
    id: "established-1969",
    year: "1969",
    status: "verified",
    statusLabel: "Verified",
    title: "Moslem Grammar School is established",
    body: "The school opened in Odinjo, Ibadan (Oluyole Local Government Area), to widen access to secondary education for children from less privileged homes. It was first supported privately by its founder and later became a public school. An old student's account gives the date as 17 January 1969.",
    source:
      "Source: Year: confirmed, and recorded in an academic thesis. Date, purpose and early funding: a 2020 appeal by a member of the 1976 set (School Development).",
  },
  {
    id: "founder-1969",
    year: "1969",
    status: "awaiting",
    statusLabel: "Awaiting verification",
    title: "The school's founder",
    body: "Sources credit the founding to Alhaji Animasahun but give his name differently: Toheeb Kosemani Animasahun (a 2020 appeal by old students), T. K. Animasahun (an academic thesis) and Jaibu Kosemani Animasaun (Nigerian Tribune, 15 November 2019). The association will confirm his full name from the school's registration documents or his family's records.",
    source: "Source: Three published sources that differ on his first names",
  },
  {
    id: "entrance-1972",
    year: "1972",
    status: "public",
    statusLabel: "From public records",
    title: "Entrance examination advertised in the Daily Times",
    body: 'Three years after opening, the school invited boys and girls to sit its entrance examination on 1 July 1972, in English and Arithmetic, at centres in Ibadan and Lagos, for admission in 1973. The school\'s address was then P.O. Box 5313, Ibadan, and the advertisement spells the town "Odunjo".',
    source:
      "Source: Public newspaper notice in the Daily Times (1972); awaiting confirmation by the association.",
  },
  {
    id: "pioneer-set-1973",
    year: "1973",
    status: "awaiting",
    statusLabel: "Awaiting verification",
    title: "Pioneer graduating sets take shape",
    body: "Early cohorts completed their secondary school education at Odinjo and laid the foundation for set-by-set alumni bonds across Ibadan, Lagos, and beyond.",
    source:
      "Source: Oral accounts from early graduating sets; full cohort roll awaiting confirmation.",
  },
  {
    id: "mogsosa-formed-2018",
    year: "2018",
    status: "public",
    statusLabel: "From public records",
    title: "MOGSOSA formally organised across sets",
    body: "Old students came together under the Moslem Grammar School Old Students Association (MOGSOSA) umbrella to coordinate welfare, set representation, and school support initiatives.",
    source: "Source: Public reports and association founding records.",
  },
  {
    id: "golden-jubilee-2019",
    year: "2019",
    status: "public",
    statusLabel: "From public records",
    title: "Golden Jubilee milestone marked",
    body: "Fifty years after opening its doors in January 1969, old students and the school community commemorated the Golden Jubilee and launched renewed school development appeals.",
    source:
      "Source: Nigerian Tribune (15 November 2019) and 2020 School Development appeal.",
  },
  {
    id: "golden-jubilee-2019",
    year: "2020",
    status: "public",
    statusLabel: "From public records",
    title: "Old students appeal after storm damage",
    body: "Fifty years after opening its doors in January 1969, old students and the school community commemorated the Golden Jubilee and launched renewed school development appeals.",
    source:
      "Source: Nigerian Tribune (15 November 2019) and 2020 School Development appeal.",
  },
  {
    id: "golden-jubilee-2019",
    year: "2019",
    status: "public",
    statusLabel: "From public records",
    title: "Golden Jubilee milestone marked",
    body: "Fifty years after opening its doors in January 1969, old students and the school community commemorated the Golden Jubilee and launched renewed school development appeals.",
    source:
      "Source: Nigerian Tribune (15 November 2019) and 2020 School Development appeal.",
  },
];

const DEFAULT_HIGHLIGHTS = [
  { label: "ESTABLISHED", value: "1969" },
  { label: "LOCATION", value: "Odinjo, Ibadan" },
  { label: "MOGSOSA", value: "2018" },
  { label: "GOLDEN JUBILEE", value: "2019" },
];

function StatusBadge({ status, label }) {
  if (status === "verified") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-800">
        <CheckCircle2 size={13} />
        <span>{label}</span>
      </span>
    );
  }

  if (status === "public") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-0.5 text-xs font-semibold text-sky-800">
        <HelpCircle size={13} />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-0.5 text-xs font-semibold text-amber-800">
      <Clock size={13} />
      <span>{label}</span>
    </span>
  );
}

function HistoryTimelineSection({
  title = "Timeline",
  subtitle = 'Every entry shows where it comes from. Entries marked "From public records" come from newspapers, government records or publications and are still to be confirmed by the association.',
  entries = DEFAULT_TIMELINE_ENTRIES,
  highlights = DEFAULT_HIGHLIGHTS,
  highlightsNote = 'MOGSOSA and Golden Jubilee years from public reports. Also written "Muslim Grammar School" in some records.',
  reviewHeading = "Founding history under review",
  reviewBody = "Published sources credit the founding to Alhaji Animasahun but give his first names differently (Toheeb Kosemani; T. K.; Jaibu Kosemani, spelt Animasuun). The association will confirm his full name from the school's registration documents or his family's records.",
}) {
  return (
    <section className="py-12 lg:px-12 sm:py-16 bg-ivory-50">
      <Container size="wide">
        {/* Top Heading & Intro */}
        <div className="mb-10 space-y-3">
          <h2 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
            {title}
          </h2>
          {/* <p className="max-w-4xl text-sm sm:text-base leading-relaxed text-ink-muted">
            {subtitle}
          </p> */}
        </div>

        {/* 12-Column Split: Left scrolls with the page while Right stays pinned until Left finishes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Taller timeline column */}
          <div className="lg:col-span-7 relative pl-7 sm:pl-9 space-y-6">
            {/* Vertical Connecting Line */}
            <div
              className="pointer-events-none absolute top-3 bottom-6 left-2.5 sm:left-3 w-px bg-heritage-200/90"
              aria-hidden="true"
            />

            {entries.map((entry) => {
              const isVerified = entry.status === "verified";

              return (
                <div key={entry.id} className="relative">
                  {/* Timeline Node Dot */}
                  <span
                    className={`absolute -left-7 sm:-left-7.2 top-5 h-3 w-3 rounded-full ring-4 ring-ivory-50 ${
                      isVerified ? "bg-heritage-800" : "bg-stone-300"
                    }`}
                    aria-hidden="true"
                  />

                  <article className="rounded-2xl border border-heritage-200/80 bg-white p-6 sm:p-7 shadow-2xs space-y-3">
                    {/* Year & Verification Pill */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-heading text-xl sm:text-2xl font-semibold text-heritage-800">
                        {entry.year}
                      </span>

                      <StatusBadge
                        status={entry.status}
                        label={entry.statusLabel}
                      />
                    </div>

                    {/* Entry Title */}
                    <h3 className="font-heading text-lg sm:text-xl font-semibold text-heritage-950 leading-snug">
                      {entry.title}
                    </h3>

                    {/* Narrative Body */}
                    <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                      {entry.body}
                    </p>

                    {/* Source Citation Line */}
                    {entry.source && (
                      <p className="pt-1 text-xs sm:text-sm italic leading-relaxed text-ink-muted/90">
                        {entry.source}
                      </p>
                    )}
                  </article>
                </div>
              );
            })}
          </div>



          {/* Right Column: Pinned while left timeline scrolls, then moves with the rest of the page */}
          <aside className="lg:col-span-5 lg:sticky lg:top-28 self-start space-y-4">
            {/* 2x2 Key Facts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {highlights.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-gray-200/80 bg-white p-4 sm:p-5 shadow-2xs space-y-1"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                    {stat.label}
                  </p>
                  <p className="font-heading text-xl sm:text-2xl font-semibold text-heritage-800 tracking-tight">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Key Facts Footnote */}
            {highlightsNote && (
              <p className="text-xs leading-relaxed text-ink-muted">
                {highlightsNote}
              </p>
            )}

            {/* Founding History Under Review Card */}
            {/* {reviewBody && (
              <div className="rounded-2xl border border-amber-300/80 bg-[#f6ebd3] p-5 shadow-2xs space-y-2">
                <div className="flex items-center gap-2 text-amber-950">
                  <AlertTriangle size={17} className="shrink-0 text-amber-800" />
                  <h3 className="font-heading text-sm sm:text-base font-semibold leading-snug">
                    {reviewHeading}
                  </h3>
                </div>

                <p className="text-xs leading-relaxed text-amber-950/85">
                  {reviewBody}
                </p>
              </div>
            )} */}

            {/* How Our History Is Recorded Card */}
            <HistoryRecordedCard ctaTo="/heritage" />
          </aside>
        </div>
      </Container>
    </section>
  );
}

export default HistoryTimelineSection;