import React, { useEffect, useState } from "react";
import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx";
import HeroReuse from "../../components/public/layout/heroReuse.jsx";
import PageTitle from "../../components/public/ui/PageTittle.jsx";

const SECTIONS = [
  { id: "about-these-terms", number: "1", title: "About these terms" },
  { id: "member-accounts", number: "2", title: "Member accounts" },
  { id: "respectful-use", number: "3", title: "Respectful use" },
  { id: "content-and-the-crest", number: "4", title: "Content and the crest" },
  { id: "availability-and-changes", number: "5", title: "Availability and changes" },
  { id: "suspension", number: "6", title: "Suspension" },
];

const Terms = () => {
  const [activeId, setActiveId] = useState(SECTIONS[0].id);
  const [showTopBtn, setShowTopBtn] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowTopBtn(window.scrollY > 300);

      const offsets = SECTIONS.map(({ id }) => {
        const el = document.getElementById(id);
        if (!el) return { id, top: Infinity };
        return { id, top: Math.abs(el.getBoundingClientRect().top - 140) };
      });

      offsets.sort((a, b) => a.top - b.top);
      if (offsets[0]) {
        setActiveId(offsets[0].id);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveId(id);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#221D1A] antialiased">
      <PageTitle title="Website Terms | MOGSOSA" />

      <SiteHeader />

      <HeroReuse
        pageTitle="Terms of Use"
        eyeBrow="WEBSITE RULES"
        description="The rules for using the MOGSOSA website and member directory."
        breadcrumbLabel="Terms"
      />

      <main className="mx-auto max-w-6xl px-6 py-14 md:px-10 md:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-[240px_minmax(0,1fr)] md:gap-16">
          {/* Left Sticky Table of Contents */}
          <aside className="md:sticky md:top-24 md:self-start">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#7A6F67]">
              Contents
            </p>
            <nav aria-label="Terms of use sections" className="border-l border-[#E5DDD2]">
              <ul className="space-y-3">
                {SECTIONS.map((section) => {
                  const isActive = activeId === section.id;
                  return (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        onClick={(e) => scrollToSection(e, section.id)}
                        className={`-ml-px block border-l-2 pl-4 text-sm transition-colors ${
                          isActive
                            ? "border-[#7A1C1C] font-medium text-[#221D1A]"
                            : "border-transparent text-[#6E645D] hover:text-[#221D1A]"
                        }`}
                      >
                        {section.number}. {section.title}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>

          {/* Main Terms Content */}
          <article className="max-w-3xl space-y-14">
            <section id="about-these-terms" className="scroll-mt-24">
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#221D1A] md:text-[34px]">
                1. About these terms
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-[#2D2622]">
                These terms explain the rules for using the MOGSOSA website. By
                using the website, you agree to follow them.
              </p>
            </section>

            <section id="member-accounts" className="scroll-mt-24">
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#221D1A] md:text-[34px]">
                2. Member accounts
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-[#2D2622]">
                If you register:
              </p>
              <ul className="mt-5 list-disc space-y-3 pl-6 text-lg leading-relaxed text-[#2D2622] marker:text-[#8E2424]">
                <li>Give accurate information about yourself and your graduating set.</li>
                <li>
                  Keep your password private and tell the association if you think
                  your account has been misused.
                </li>
                <li>
                  Use your own account only. Accounts are personal and cannot be
                  shared.
                </li>
              </ul>
            </section>

            <section id="respectful-use" className="scroll-mt-24">
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#221D1A] md:text-[34px]">
                3. Respectful use
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-[#2D2622]">
                Members must not use the website or its directory to:
              </p>
              <ul className="mt-5 list-disc space-y-3 pl-6 text-lg leading-relaxed text-[#2D2622] marker:text-[#8E2424]">
                <li>Send unsolicited advertising or bulk messages.</li>
                <li>
                  Collect other members&apos; details for any purpose outside the
                  association.
                </li>
              </ul>
            </section>

            <section id="content-and-the-crest" className="scroll-mt-24">
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#221D1A] md:text-[34px]">
                4. Content and the crest
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-[#2D2622]">
                The association&apos;s name, crest and official content belong to
                MOGSOSA. Items shared for the heritage archive remain the property
                of their owners, who grant the association permission to publish
                them.
              </p>
            </section>

            <section id="availability-and-changes" className="scroll-mt-24">
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#221D1A] md:text-[34px]">
                5. Availability and changes
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-[#2D2622]">
                The association will try to keep the website available and
                accurate, but cannot guarantee it will always be uninterrupted.
                These terms may be updated, and the latest version will always be
                published here.
              </p>
            </section>

            <section id="suspension" className="scroll-mt-24">
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#221D1A] md:text-[34px]">
                6. Suspension
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-[#2D2622]">
                The association may suspend an account that breaks these terms,
                following its own procedures.
              </p>
            </section>
          </article>
        </div>
      </main>

      {/* Scroll to Top Button */}
      {showTopBtn && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll to top"
          className="fixed bottom-6 right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#7A1C1C] text-white shadow-md transition hover:bg-[#611414] focus:outline-none focus:ring-2 focus:ring-[#7A1C1C] focus:ring-offset-2"
        >
          <span aria-hidden="true" className="text-xl leading-none">
            &uarr;
          </span>
        </button>
      )}

      <SiteFooter />
    </div>
  );
};

export default Terms;