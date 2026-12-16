import React, { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Megaphone,
  Calendar,
  User,
  ShieldCheck,
  Award,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx";
import Container from "../../components/public/layout/Container.jsx";
import SetDetailHero from "../../components/public/layout/SetDetailHero.jsx";
const MIN_YEAR = 1974;
const MAX_YEAR = 2026;
import PageTitle from "../../components/public/ui/PageTittle.jsx";

// Optional per-year overrides; any year not listed falls back cleanly to defaults
const SET_DETAILS_BY_YEAR = {
  1983: {
    representativeName: "To be confirmed",
    representativeRole: "Chairman or appointed verifier",
    notices: [],
    events: [],
  },
};

function YearSetDetailPage({ onJoin = null }) {
  const { year: yearParam } = useParams();
  const parsedYear = Number.parseInt(yearParam, 10);
  const year = Number.isNaN(parsedYear) ? 1983 : parsedYear;

  const setRecord = SET_DETAILS_BY_YEAR[year] || {};
  const notices = setRecord.notices || [];
  const events = setRecord.events || [];
  const representativeName = setRecord.representativeName || "To be confirmed";
  const representativeRole =
    setRecord.representativeRole || "Chairman or appointed verifier";

  const prevYear = year > MIN_YEAR ? year - 1 : null;
  const nextYear = year < MAX_YEAR ? year + 1 : null;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [year]);

  return (
    <div className="min-h-screen flex flex-col bg-ivory-50">
      <PageTitle title={"Graduating Sets | MOGSOSA"} />

      <SiteHeader />

      <SetDetailHero
  breadcrumbs={[
    { label: "Home", to: "/" },
    { label: "Year Sets", to: "/class-sets" },
    { label: `Set of ${year}`, to: null },
  ]}
  eyebrow="GRADUATING SET"
  title={`Set of ${year}`}
  description={`Old students who graduated from Moslem Grammar School in ${year}.`}
  badges={[
    {
      id: "rep",
      label:
        representativeName === "To be confirmed"
          ? "Representative to be confirmed"
          : `Rep: ${representativeName}`,
      variant: "rep",
    },
    {
      id: "demo",
      label: "Demonstration page",
      variant: "demo",
    },
  ]}
  backgroundImage="/images/aerial-courtyard.webp"
/>

      <main className="flex-1 py-10 lg:px-12 sm:py-14">
        <Container size="wide">
          <div className="space-y-8">
            {/* Top Back Link & Set Heading */}
            <div className="space-y-2">
              <Link
                to="/class-sets"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-heritage-800 hover:text-heritage-950"
              >
                <ArrowLeft size={15} />
                <span>All graduating sets</span>
              </Link>

              <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
                Set of {year}
              </h1>
            </div>

            {/* 12-Column Split: Left Notices & Events, Right Representatives & Join CTA */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* Left Column (7 cols) */}
              <div className="lg:col-span-7 space-y-8">
                {/* Notices for this set */}
                <section className="space-y-4">
                  <div className="flex items-center gap-2.5 text-heritage-950">
                    <Megaphone
                      size={20}
                      strokeWidth={2}
                      className="text-heritage-800"
                    />
                    <h2 className="font-heading text-xl sm:text-2xl font-semibold">
                      Notices for this set
                    </h2>
                  </div>

                  {notices.length > 0 ? (
                    <div className="space-y-4">
                      {notices.map((notice) => (
                        <article
                          key={notice.id}
                          className="rounded-2xl border border-ivory-300/80 bg-white p-6 shadow-2xs space-y-2"
                        >
                          <h3 className="font-heading text-lg font-semibold text-heritage-950">
                            {notice.title}
                          </h3>
                          <p className="text-sm text-ink-muted leading-relaxed">
                            {notice.body}
                          </p>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-ivory-300/80 bg-[#faf7f2] px-6 py-12 text-center space-y-2">
                      <h3 className="font-heading text-lg sm:text-xl font-semibold text-heritage-950">
                        No notices to show
                      </h3>
                      <p className="mx-auto max-w-md text-sm leading-relaxed text-ink-muted">
                        Notices for this set are shared with its verified members,
                        who see them after signing in.
                      </p>
                    </div>
                  )}
                </section>

                {/* Reunions and events */}
                <section className="space-y-4">
                  <div className="flex items-center gap-2.5 text-heritage-950">
                    <Calendar
                      size={20}
                      strokeWidth={2}
                      className="text-heritage-800"
                    />
                    <h2 className="font-heading text-xl sm:text-2xl font-semibold">
                      Reunions and events
                    </h2>
                  </div>

                  {events.length > 0 ? (
                    <div className="space-y-4">
                      {events.map((eventItem) => (
                        <article
                          key={eventItem.id}
                          className="rounded-2xl border border-ivory-300/80 bg-white p-6 shadow-2xs space-y-2"
                        >
                          <h3 className="font-heading text-lg font-semibold text-heritage-950">
                            {eventItem.title}
                          </h3>
                          <p className="text-sm text-ink-muted leading-relaxed">
                            {eventItem.body}
                          </p>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-ivory-300/80 bg-[#faf7f2] px-6 py-12 text-center space-y-2">
                      <h3 className="font-heading text-lg sm:text-xl font-semibold text-heritage-950">
                        No events to show
                      </h3>
                      <p className="mx-auto max-w-md text-sm leading-relaxed text-ink-muted">
                        Reunions organised by this set are listed for its
                        verified members after signing in.
                      </p>
                    </div>
                  )}
                </section>
              </div>

              {/* Right Column (5 cols) */}
              <aside className="lg:col-span-5 space-y-5">
                {/* Set Representatives Card */}
                <div className="rounded-2xl border border-ivory-300/80 bg-white p-6 sm:p-7 shadow-2xs space-y-5">
                  <h2 className="font-heading text-lg sm:text-xl font-semibold text-heritage-950">
                    Set representatives
                  </h2>

                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-dashed border-stone-300 bg-[#f9f6f0] text-stone-500">
                      <User size={24} strokeWidth={1.75} />
                    </div>

                    <div className="space-y-0.5">
                      <h3 className="font-heading text-base sm:text-lg font-semibold text-heritage-950 leading-snug">
                        {representativeName}
                      </h3>
                      <p className="text-xs sm:text-sm text-ink-muted">
                        {representativeRole}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 pt-1 text-xs sm:text-sm text-ink-muted">
                    <ShieldCheck
                      size={17}
                      strokeWidth={1.9}
                      className="shrink-0 text-emerald-700"
                    />
                    <span>
                      Contact details are shared with verified members only.
                    </span>
                  </div>
                </div>

                {/* "Did you graduate in YYYY?" Card */}
                <div className="rounded-2xl border border-rose-200/80 bg-[#fbf2f1] p-6 sm:p-7 shadow-2xs space-y-4">
                  <div className="text-heritage-800">
                    <Award size={22} strokeWidth={1.9} />
                  </div>

                  <div className="space-y-1.5">
                    <h2 className="font-heading text-xl font-semibold text-heritage-950 leading-snug">
                      Did you graduate in {year}?
                    </h2>
                    <p className="text-sm leading-relaxed text-ink-muted">
                      Join MOGSOSA and your set&apos;s representatives will
                      confirm you.
                    </p>
                  </div>

                  <div className="pt-1">
                    {onJoin ? (
                      <button
                        type="button"
                        onClick={() => onJoin(year)}
                        className="flex w-full items-center justify-center rounded-xl bg-heritage-800 px-5 py-3.5 text-sm sm:text-base font-semibold text-white transition-colors hover:bg-heritage-900 cursor-pointer"
                      >
                        Join MOGSOSA
                      </button>
                    ) : (
                      <Link
                        to={`/join?set=${year}`}
                        className="flex w-full items-center justify-center rounded-xl bg-heritage-800 px-5 py-3.5 text-sm sm:text-base font-semibold text-white transition-colors hover:bg-heritage-900"
                      >
                        Join MOGSOSA
                      </Link>
                    )}
                  </div>
                </div>

                {/* Previous / Next Set Pagination Pills */}
                <div className="flex items-center justify-between gap-3 pt-1">
                  {prevYear ? (
                    <Link
                      to={`/year-sets/${prevYear}`}
                      className="inline-flex items-center gap-2 rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-heritage-950 transition-colors hover:bg-ivory-100"
                    >
                      <ArrowLeft size={15} />
                      <span>{prevYear}</span>
                    </Link>
                  ) : (
                    <span />
                  )}

                  {nextYear ? (
                    <Link
                      to={`/year-sets/${nextYear}`}
                      className="inline-flex items-center gap-2 rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-heritage-950 transition-colors hover:bg-ivory-100"
                    >
                      <span>{nextYear}</span>
                      <ArrowRight size={15} />
                    </Link>
                  ) : (
                    <span />
                  )}
                </div>
              </aside>
            </div>
          </div>
        </Container>
      </main>

      <SiteFooter />
    </div>
  );
}

export default YearSetDetailPage;