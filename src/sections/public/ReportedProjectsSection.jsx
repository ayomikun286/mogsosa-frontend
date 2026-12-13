import { CheckCircle2, HelpCircle, Circle } from "lucide-react";
import Container from "../../components/public/layout/Container.jsx";

const DEFAULT_REPORTED_PROJECTS = [
  {
    id: "desks-and-chairs-2016",
    year: "2016",
    title: "Desks and chairs",
    sponsor: "1981 SET",
    summary: "The 1981 graduating set donated desks and chairs to the school.",
    status: "completed", // "completed" | "underway" | "announced"
    statusLabel: "Completed (reported)",
    source: "Source: Nigerian Tribune",
  },
  {
    id: "classroom-renovation-2019",
    year: "2019",
    title: "Classroom renovation",
    sponsor: "MOGSOSA",
    summary: "The association reported that classroom renovation was under way.",
    status: "underway",
    statusLabel: "Under way (2019 report)",
    source: "Source: Nigerian Tribune, November 2019",
  },
  {
    id: "perimeter-fence-2019",
    year: "2019",
    title: "Perimeter fence",
    sponsor: "MOGSOSA",
    summary:
      "Plans were announced for a fence around the school to improve security. Completion has not been confirmed.",
    status: "announced",
    statusLabel: "Announced",
    source: "Source: Nigerian Tribune, November 2019",
  },
  {
    id: "science-laboratory-2019",
    year: "2019",
    title: "Science laboratory",
    sponsor: "OLD STUDENTS ABROAD",
    summary:
      "Old students living abroad were reported to be gathering support to build a laboratory. Completion has not been confirmed.",
    status: "announced",
    statusLabel: "Announced",
    source: "Source: Nigerian Tribune, November 2019",
  },
];

function ProjectStatusBadge({ status, label }) {
  if (status === "completed") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-800">
        <CheckCircle2 size={13} strokeWidth={2} />
        <span>{label}</span>
      </span>
    );
  }

  if (status === "underway") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-0.5 text-xs font-semibold text-sky-800">
        <HelpCircle size={13} strokeWidth={2} />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-100 px-3 py-0.5 text-xs font-semibold text-stone-700">
      <Circle size={11} strokeWidth={2} />
      <span>{label}</span>
    </span>
  );
}

function ReportedProjectsSection({
  eyebrow = "FROM PUBLIC REPORTS",
  title = "What has been done so far",
  subtitle = "Support for the school reported in newspapers and public records since 2016. Each status says only what the report said; amounts and individual donors are not shown.",
  projects = DEFAULT_REPORTED_PROJECTS,
}) {
  return (
    <section className="py-12 lg:px-12 sm:py-16 bg-ivory-50">
      <Container size="wide">
        <div className="space-y-8 sm:space-y-10">
          {/* Section Header */}
          <div className="max-w-4xl space-y-2.5">
            {eyebrow && (
              <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-heritage-800">
                {eyebrow}
              </p>
            )}

            <h2 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
              {title}
            </h2>

            {subtitle && (
              <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                {subtitle}
              </p>
            )}
          </div>

          {/* 2-Column Reported Projects Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {projects.map((project) => (
              <article
                key={project.id}
                className="rounded-2xl border border-ivory-300/80 bg-white p-6 sm:p-7 shadow-2xs flex items-start gap-4 sm:gap-6"
              >
                {/* Left Year Label */}
                <div className="shrink-0 pt-0.5">
                  <span className="font-heading text-xl sm:text-2xl font-semibold text-heritage-800">
                    {project.year}
                  </span>
                </div>

                {/* Right Project Details */}
                <div className="min-w-0 flex-1 space-y-2">
                  <h3 className="font-heading text-xl sm:text-[1.35rem] font-semibold text-heritage-950 leading-snug">
                    {project.title}
                  </h3>

                  {project.sponsor && (
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-heritage-800">
                      {project.sponsor}
                    </p>
                  )}

                  <p className="text-sm sm:text-base leading-relaxed text-ink-muted pt-0.5">
                    {project.summary}
                  </p>

                  {/* Status Badge & Source Citation */}
                  <div className="flex flex-wrap items-center gap-3 pt-2.5">
                    {project.statusLabel && (
                      <ProjectStatusBadge
                        status={project.status}
                        label={project.statusLabel}
                      />
                    )}

                    {project.source && (
                      <span className="text-xs sm:text-sm italic text-ink-muted/90">
                        {project.source}
                      </span>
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

export default ReportedProjectsSection;