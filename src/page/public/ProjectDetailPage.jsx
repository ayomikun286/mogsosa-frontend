import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Share2, Lock, Check } from "lucide-react";
import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx";
import HeroReuse from "../../components/public/layout/heroReuse.jsx";
import Container from "../../components/public/layout/Container.jsx";
import PageTitle from "../../components/public/ui/PageTittle.jsx";

const EXAMPLE_PROJECTS_BY_SLUG = {
  "science-laboratory-renewal": {
    slug: "science-laboratory-renewal",
    eyebrow: "SCHOOL PROJECT",
    title: "Example: Science laboratory renewal",
    description:
      "An example of how an approved project will be presented: purpose, objectives and progress.",
    badges: [
      { id: "status", label: "Awaiting approval", variant: "rep" },
      { id: "demo", label: "Demo", variant: "demo" },
    ],
    aboutParagraphs: [
      "This is a demonstration project. It does not describe a real MOGSOSA project.",
      "Real project pages will only show budgets, funds received and expenditure once approved figures are supplied by the association's finance officers.",
    ],
    updates: [
      {
        id: "update-1",
        date: "1 November 2026",
        title: "Example update",
        summary: "Shows how dated progress updates will appear.",
      },
    ],
    fundingTitle: "Funding information",
    fundingBody:
      "Budget, funds received and expenditure will be shown here once approved figures are supplied by the association.",
    givingTitle: "Online giving",
    givingBody:
      "Not available yet. Contributions will open in a later phase, through an approved payment provider.",
  },
  "library-and-reading-corner": {
    slug: "library-and-reading-corner",
    eyebrow: "SCHOOL PROJECT",
    title: "Example: Library and reading corner",
    description: "An example project page for learning resources.",
    badges: [
      { id: "status", label: "Proposal", variant: "rep" },
      { id: "demo", label: "Demo", variant: "demo" },
    ],
    aboutParagraphs: [
      "This is a demonstration project. It does not describe a real MOGSOSA project.",
      "Real project pages will only show budgets, funds received and expenditure once approved figures are supplied by the association's finance officers.",
    ],
    updates: [
      {
        id: "update-1",
        date: "1 November 2026",
        title: "Example update",
        summary: "Shows how dated progress updates will appear.",
      },
    ],
    fundingTitle: "Funding information",
    fundingBody:
      "Budget, funds received and expenditure will be shown here once approved figures are supplied by the association.",
    givingTitle: "Online giving",
    givingBody:
      "Not available yet. Contributions will open in a later phase, through an approved payment provider.",
  },
  "classroom-furniture": {
    slug: "classroom-furniture",
    eyebrow: "SCHOOL PROJECT",
    title: "Example: Classroom furniture",
    description: "An example project page for classroom improvements.",
    badges: [
      { id: "status", label: "In planning", variant: "rep" },
      { id: "demo", label: "Demo", variant: "demo" },
    ],
    aboutParagraphs: [
      "This is a demonstration project. It does not describe a real MOGSOSA project.",
      "Real project pages will only show budgets, funds received and expenditure once approved figures are supplied by the association's finance officers.",
    ],
    updates: [
      {
        id: "update-1",
        date: "1 November 2026",
        title: "Example update",
        summary: "Shows how dated progress updates will appear.",
      },
    ],
    fundingTitle: "Funding information",
    fundingBody:
      "Budget, funds received and expenditure will be shown here once approved figures are supplied by the association.",
    givingTitle: "Online giving",
    givingBody:
      "Not available yet. Contributions will open in a later phase, through an approved payment provider.",
  },
};

function ProjectDetailPage({ projectsBySlug = EXAMPLE_PROJECTS_BY_SLUG }) {
  const { slug } = useParams();
  const [copied, setCopied] = useState(false);

  const project =
    projectsBySlug[slug] ||
    projectsBySlug["science-laboratory-renewal"] ||
    Object.values(projectsBySlug)[0];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setCopied(false);
  }, [slug]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareData = {
      title: project.title,
      text: project.description,
      url: shareUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Ignore share cancellation
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-ivory-50">
      <PageTitle title={"School Projects | MOGSOSA"} />

      <SiteHeader />

      <HeroReuse
        breadcrumbs={[
          { label: "Home", to: "/" },
          { label: "Projects", to: "/projects" },
          { label: project.title, to: null },
        ]}
        eyeBrow={project.eyebrow}
        pageTitle={project.title}
        description={project.description}
        badges={project.badges}
      />

      <main className="flex-1 py-12  lg:px-12 sm:py-16">
        <Container size="wide">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column (7 cols): About, Updates, Footer Actions */}
            <div className="lg:col-span-7 space-y-10">
              {/* About the project */}
              <section className="space-y-4">
                <h2 className="font-heading text-2xl sm:text-3xl font-semibold tracking-tight text-heritage-950">
                  About the project
                </h2>

                <div className="space-y-4 text-sm sm:text-base leading-relaxed text-ink-muted">
                  {project.aboutParagraphs?.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </section>

              {/* Updates */}
              <section className="space-y-5">
                <h2 className="font-heading text-2xl sm:text-3xl font-semibold tracking-tight text-heritage-950">
                  Updates
                </h2>

                {project.updates?.length > 0 ? (
                  <div className="relative pl-6 space-y-6">
                    {/* Vertical Timeline Line */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-2 bottom-2 left-[5px] w-px bg-rose-200"
                    />

                    {project.updates.map((update) => (
                      <div key={update.id} className="relative space-y-1">
                        {/* Maroon Dot */}
                        <span
                          aria-hidden="true"
                          className="absolute -left-6 top-1.5 h-2.5 w-2.5 rounded-full bg-heritage-800"
                        />

                        <p className="text-xs sm:text-sm font-semibold text-heritage-800">
                          {update.date}
                        </p>

                        <h3 className="font-heading text-lg sm:text-xl font-semibold text-heritage-950 leading-snug">
                          {update.title}
                        </h3>

                        <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                          {update.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm sm:text-base text-ink-muted">
                    No progress updates published yet.
                  </p>
                )}
              </section>

              {/* Bottom Divider + Back & Share Row */}
              <div className="border-t border-ivory-300/80 pt-6 flex items-center justify-between gap-4">
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-heritage-950 transition-colors hover:text-heritage-800"
                >
                  <ArrowLeft size={16} strokeWidth={2} />
                  <span>All projects</span>
                </Link>

                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-2 rounded-xl border border-ivory-300 bg-white px-4 py-2 text-sm font-semibold text-heritage-950 shadow-2xs transition-colors hover:bg-ivory-100 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check size={15} strokeWidth={2} className="text-emerald-700" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Share2 size={15} strokeWidth={2} />
                      <span>Share</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right Column (5 cols): Funding Information & Online Giving */}
            <aside className="lg:col-span-5 space-y-6">
              {/* Funding information card */}
              <div className="rounded-2xl border border-ivory-300/80 bg-white p-6 sm:p-7 shadow-2xs space-y-2.5">
                <h2 className="font-heading text-xl font-semibold text-heritage-950">
                  {project.fundingTitle || "Funding information"}
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                  {project.fundingBody}
                </p>
              </div>

              {/* Online giving card */}
              <div className="rounded-2xl border border-amber-200/80 bg-[#f8f3e3] p-6 sm:p-7 shadow-2xs space-y-2.5">
                <div className="flex items-center gap-2 text-heritage-950">
                  <Lock size={17} strokeWidth={2} className="text-[#7c5a14]" />
                  <h2 className="font-heading text-xl font-semibold">
                    {project.givingTitle || "Online giving"}
                  </h2>
                </div>
                <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                  {project.givingBody}
                </p>
              </div>
            </aside>
          </div>
        </Container>
      </main>

      <SiteFooter />
    </div>
  );
}

export default ProjectDetailPage;