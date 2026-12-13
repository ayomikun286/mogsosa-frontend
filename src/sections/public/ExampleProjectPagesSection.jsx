import { Link } from "react-router-dom";
import {
  FlaskConical,
  Sprout,
  Clock,
  Circle,
  HelpCircle,
  ArrowRight,
} from "lucide-react";
import Container from "../../components/public/layout/Container.jsx";

const DEFAULT_EXAMPLE_PROJECTS = [
  {
    id: "example-science-lab",
    slug: "science-laboratory-renewal",
    headerBadge: "SCHOOL PROJECT",
    status: "awaiting", // "awaiting" | "proposal" | "planning"
    statusLabel: "Awaiting approval",
    demoLabel: "Demo",
    title: "Example: Science laboratory renewal",
    description:
      "An example of how an approved project will be presented: purpose, objectives and progress.",
    ctaLabel: "View project",
    to: "/projects/example-science-laboratory-renewal",
    image: null,
  },
  {
    id: "example-library",
    slug: "library-and-reading-corner",
    headerBadge: "SCHOOL PROJECT",
    status: "proposal",
    statusLabel: "Proposal",
    demoLabel: "Demo",
    title: "Example: Library and reading corner",
    description: "An example project page for learning resources.",
    ctaLabel: "View project",
    to: "/projects/example-library-and-reading-corner",
    image: null,
  },
  {
    id: "example-furniture",
    slug: "classroom-furniture",
    headerBadge: "SCHOOL PROJECT",
    status: "planning",
    statusLabel: "In planning",
    demoLabel: "Demo",
    title: "Example: Classroom furniture",
    description: "An example project page for classroom improvements.",
    ctaLabel: "View project",
    to: "/projects/example-classroom-furniture",
    image: null,
  },
];

function ProjectStatusPill({ status, label }) {
  if (status === "awaiting") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-[#f8f1df] px-3 py-0.5 text-xs font-semibold text-amber-900">
        <Clock size={12} strokeWidth={2} />
        <span>{label}</span>
      </span>
    );
  }

  if (status === "planning") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-0.5 text-xs font-semibold text-sky-800">
        <HelpCircle size={12} strokeWidth={2} />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-100 px-3 py-0.5 text-xs font-semibold text-stone-700">
      <Circle size={10} strokeWidth={2} />
      <span>{label}</span>
    </span>
  );
}

function ExampleProjectPagesSection({
  eyebrow = "HOW PROJECTS WILL BE PRESENTED",
  title = "Example project pages",
  subtitle = "Approved projects will each have a page like these, with objectives, progress and reports.",
  noticeTitle = "Example projects only",
  noticeBody = "These pages show how approved school-development projects will be presented. They are not real MOGSOSA projects. Online giving is not available, and no figures are shown until the association supplies approved ones.",
  projects = DEFAULT_EXAMPLE_PROJECTS,
  onSelectProject = null,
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

          {/* Example Projects Notice Banner */}
          {noticeBody && (
            <div className="rounded-2xl border border-sky-200/90 bg-[#edf5fa] px-5 py-4 sm:px-6 sm:py-5 shadow-2xs flex items-start gap-3">
              <FlaskConical
                size={18}
                strokeWidth={2}
                className="mt-0.5 shrink-0 text-sky-800"
              />
              <div className="space-y-1">
                <h3 className="text-sm sm:text-base font-semibold text-sky-950 leading-snug">
                  {noticeTitle}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-sky-950/85">
                  {noticeBody}
                </p>
              </div>
            </div>
          )}

          {/* 3-Column Example Projects Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <article
                key={project.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-ivory-300/80 bg-white shadow-2xs"
              >
                {/* Top Diagonal-Striped Cream Banner or Image */}
                {project.image ? (
                  <div className="h-52 sm:h-56 w-full overflow-hidden bg-[#fbf5e6]">
                    <img
                      src={project.image}
                      alt={project.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div
                    className="flex h-52 sm:h-56 w-full flex-col items-center justify-center gap-3 bg-[#fcf7eb] px-4 text-center"
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(135deg, rgba(161, 128, 34, 0.08) 0px, rgba(161, 128, 34, 0.08) 2px, transparent 2px, transparent 14px)",
                    }}
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border border-amber-200/80 bg-white/95 text-[#7a5a12] shadow-2xs">
                      <Sprout size={23} strokeWidth={1.9} />
                    </div>

                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7a5a12]">
                      {project.headerBadge || "SCHOOL PROJECT"}
                    </p>
                  </div>
                )}

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-6 space-y-5">
                  <div className="space-y-3">
                    {/* Status & Demo Pills */}
                    <div className="flex flex-wrap items-center gap-2">
                      {project.statusLabel && (
                        <ProjectStatusPill
                          status={project.status}
                          label={project.statusLabel}
                        />
                      )}

                      {project.demoLabel && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-800">
                          <FlaskConical size={12} strokeWidth={2} />
                          <span>{project.demoLabel}</span>
                        </span>
                      )}
                    </div>

                    {/* Project Title */}
                    <h3 className="font-heading text-xl font-semibold text-heritage-950 leading-snug">
                      {project.title}
                    </h3>

                    {/* Summary */}
                    <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                      {project.description}
                    </p>
                  </div>

                  {/* View Project Action */}
                  <div className="pt-1">
                    {onSelectProject ? (
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="group inline-flex items-center gap-1.5 text-sm font-semibold text-heritage-800 transition-colors hover:text-heritage-950 cursor-pointer"
                      >
                        <span>{project.ctaLabel || "View project"}</span>
                        <ArrowRight
                          size={15}
                          strokeWidth={2}
                          className="transition-transform duration-200 group-hover:translate-x-1"
                        />
                      </button>
                    ) : (
                      <Link
                        to={project.to || `/projects/${project.slug || project.id}`}
                        className="group inline-flex items-center gap-1.5 text-sm font-semibold text-heritage-800 transition-colors hover:text-heritage-950"
                      >
                        <span>{project.ctaLabel || "View project"}</span>
                        <ArrowRight
                          size={15}
                          strokeWidth={2}
                          className="transition-transform duration-200 group-hover:translate-x-1"
                        />
                      </Link>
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

export default ExampleProjectPagesSection;