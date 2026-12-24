import React, { useEffect, useState } from "react";
import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx";
import HeroReuse from "../../components/public/layout/heroReuse.jsx";
import PageTitle from "../../components/public/ui/PageTittle.jsx";

const SECTIONS = [
  { id: "who-we-are", number: "1", title: "Who we are" },
  { id: "information-collected", number: "2", title: "Information we will collect" },
  { id: "information-not-asked", number: "3", title: "Information we will not ask for" },
  { id: "how-we-use-it", number: "4", title: "How we will use it" },
  { id: "who-can-see-it", number: "5", title: "Who can see it" },
  { id: "your-rights", number: "6", title: "Your rights" },
  { id: "security-and-retention", number: "7", title: "Security and retention" },
  { id: "contact", number: "8", title: "Contact" },
];

const Privacy = () => {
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
      <PageTitle title="Privacy Notice | MOGSOSA" />

      <SiteHeader />

      <HeroReuse
        pageTitle="Privacy Notice"
        eyeBrow="YOUR INFORMATION"
        description="How members' personal information will be collected, used and protected."
        breadcrumbLabel="Privacy"
      />

      <main className="mx-auto max-w-6xl px-6 py-14 md:px-10 md:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-[240px_minmax(0,1fr)] md:gap-16">
          {/* Left Sticky Table of Contents */}
          <aside className="md:sticky md:top-24 md:self-start">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#7A6F67]">
              Contents
            </p>
            <nav aria-label="Privacy policy sections" className="border-l border-[#E5DDD2]">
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

          {/* Main Policy Content */}
          <article className="max-w-3xl space-y-14">
            <section id="who-we-are" className="scroll-mt-24">
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#221D1A] md:text-[34px]">
                1. Who we are
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-[#2D2622]">
                This website is operated for the Moslem Grammar School Old
                Students&apos; Association (MOGSOSA). The association will be
                responsible for the personal information collected through it.
              </p>
            </section>

            <section id="information-collected" className="scroll-mt-24">
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#221D1A] md:text-[34px]">
                2. Information we will collect
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-[#2D2622]">
                When you register, we will ask only for what is needed to verify
                and contact you:
              </p>
              <ul className="mt-5 list-disc space-y-3 pl-6 text-lg leading-relaxed text-[#2D2622] marker:text-[#8E2424]">
                <li>Your name, email address and phone number.</li>
                <li>
                  The year your set graduated, your country of residence and,
                  optionally, your state or region.
                </li>
                <li>
                  Optional profile details you choose to add, such as your city
                  or profession.
                </li>
                <li>
                  Basic technical information needed to keep the website secure.
                </li>
              </ul>
            </section>

            <section id="information-not-asked" className="scroll-mt-24">
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#221D1A] md:text-[34px]">
                3. Information we will not ask for
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-[#2D2622]">
                By default, we will not ask for your full date of birth, home
                address, identity documents or bank details.
              </p>
            </section>

            <section id="how-we-use-it" className="scroll-mt-24">
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#221D1A] md:text-[34px]">
                4. How we will use it
              </h2>
              <ul className="mt-5 list-disc space-y-3 pl-6 text-lg leading-relaxed text-[#2D2622] marker:text-[#8E2424]">
                <li>
                  To let your graduating set&apos;s representatives verify your
                  membership.
                </li>
                <li>
                  To send you official association notices that you have not opted
                  out of.
                </li>
                <li>
                  To show other verified members only the details you choose to
                  share.
                </li>
                <li>
                  To keep records the association needs to run its affairs.
                </li>
              </ul>
            </section>

            <section id="who-can-see-it" className="scroll-mt-24">
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#221D1A] md:text-[34px]">
                5. Who can see it
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-[#2D2622]">
                Your application is seen by your set&apos;s representatives and
                authorised officers. Your directory profile is visible only to
                verified members, and only the fields you allow. Member
                information will never be sold or used for unsolicited marketing.
              </p>
            </section>

            <section id="your-rights" className="scroll-mt-24">
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#221D1A] md:text-[34px]">
                6. Your rights
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-[#2D2622]">
                You will be able to view and correct your information, change your
                privacy choices, and ask for your account to be closed. The final
                notice will explain how to exercise your rights under the Nigeria
                Data Protection Act 2023.
              </p>
            </section>

            <section id="security-and-retention" className="scroll-mt-24">
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#221D1A] md:text-[34px]">
                7. Security and retention
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-[#2D2622]">
                Access to member records will be limited to people who need it
                for their role, and sensitive actions will be recorded. Retention
                periods will be set by the association and stated in the final
                notice.
              </p>
            </section>

            <section id="contact" className="scroll-mt-24">
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#221D1A] md:text-[34px]">
                8. Contact
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-[#2D2622]">
                The association&apos;s official contact for privacy questions will
                be named here once appointed.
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

export default Privacy;