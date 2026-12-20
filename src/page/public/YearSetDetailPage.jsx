
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Megaphone,
  Calendar,
  User,
  ShieldCheck,
  Award,
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx";
import Container from "../../components/public/layout/Container.jsx";
import SetDetailHero from "../../components/public/layout/SetDetailHero.jsx";
import PageTitle from "../../components/public/ui/PageTittle.jsx";

import { getAvailableYearSets } from "../../services/public/yearSetService.js";

const MIN_YEAR = 1974;
const MAX_YEAR = 2026;

// Existing optional per-year content
const SET_DETAILS_BY_YEAR = {
  1983: {
    notices: [],
    events: [],
  },
};

function YearSetDetailPage({ onJoin = null }) {
  const { year: yearParam } = useParams();

  const parsedYear = Number.parseInt(yearParam, 10);
  const year = Number.isNaN(parsedYear) ? 1983 : parsedYear;

  const [yearSet, setYearSet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const setRecord = SET_DETAILS_BY_YEAR[year] || {};

  const notices = setRecord.notices || [];
  const events = setRecord.events || [];

  // Fetch the actual Year Set from the backend
  useEffect(() => {
    let isMounted = true;

    const fetchYearSet = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getAvailableYearSets();

        const yearSets = Array.isArray(response.yearSets)
          ? response.yearSets
          : [];

        const foundSet = yearSets.find(
          (item) => Number(item.graduationYear) === year
        );

        if (isMounted) {
          setYearSet(foundSet || null);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.message || "Unable to load Class Set details."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchYearSet();

    return () => {
      isMounted = false;
    };
  }, [year]);

  // Get populated Year Set Leaders
  const leaders = Array.isArray(yearSet?.leaders)
    ? yearSet.leaders
    : [];

  const representativeNames = leaders
    .map((leader) =>
      [leader?.firstName, leader?.lastName]
        .filter(Boolean)
        .join(" ")
    )
    .filter(Boolean);

  const representativeName = representativeNames.length
    ? representativeNames.join(", ")
    : "To be confirmed";

  const representativeRole =
    leaders.length > 1 ? "Year Set Leaders" : "Year Set Leader";

  const setName = yearSet?.name || `Class of ${year}`;

  const prevYear = year > MIN_YEAR ? year - 1 : null;
  const nextYear = year < MAX_YEAR ? year + 1 : null;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [year]);

  return (
    <div className="min-h-screen flex flex-col bg-ivory-50">
      <PageTitle title={`${setName} | MOGSOSA`} />

      <SiteHeader />

      {/* Hero */}
      <SetDetailHero
        breadcrumbs={[
          { label: "Home", to: "/" },
          { label: "Year Sets", to: "/class-sets" },
          { label: setName, to: null },
        ]}
        eyebrow="GRADUATING SET"
        title={setName}
        description={`Old students who graduated from Moslem Grammar School in ${year}.`}
        badges={[
          {
            id: "rep",
            label: loading
              ? "Loading representative..."
              : representativeNames.length
                ? `Leader: ${representativeName}`
                : "Leader to be confirmed",
            variant: "rep",
          },
        ]}
        backgroundImage="/images/aerial-courtyard.webp"
      />

      <main className="flex-1 py-10 lg:px-12 sm:py-14">
        <Container size="wide">
          <div className="space-y-8">

            {/* Back Link & Set Heading */}
            <div className="space-y-2">
              <Link
                to="/class-sets"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-heritage-800 hover:text-heritage-950"
              >
                <ArrowLeft size={15} />
                <span>All graduating sets</span>
              </Link>

              <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
                {setName}
              </h1>
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">

              {/* Left Column */}
              <div className="lg:col-span-7 space-y-8">

                {/* Notices */}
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

                {/* Events */}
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

              {/* Right Column */}
              <aside className="lg:col-span-5 space-y-5">

                {/* Set Representatives */}
                <div className="rounded-2xl border border-ivory-300/80 bg-white p-6 sm:p-7 shadow-2xs space-y-5">
                  <h2 className="font-heading text-lg sm:text-xl font-semibold text-heritage-950">
                    Set representatives
                  </h2>

                  {loading ? (
                    <div className="flex items-center gap-3 py-3 text-sm text-ink-muted">
                      <LoaderCircle
                        size={19}
                        className="animate-spin text-heritage-800"
                      />
                      Loading representatives...
                    </div>
                  ) : error ? (
                    <div className="flex items-start gap-2 text-sm text-red-700">
                      <AlertCircle size={18} className="shrink-0" />
                      <p>{error}</p>
                    </div>
                  ) : !yearSet ? (
                    <div className="text-center py-5 space-y-2">
                      <User
                        size={26}
                        className="mx-auto text-ink-muted"
                      />
                      <p className="text-sm text-ink-muted">
                        This Class Set is not currently available in the public Year Sets response.
                      </p>
                    </div>
                  ) : leaders.length > 0 ? (
                    <div className="space-y-4">
                      {leaders.map((leader, index) => {
                        const fullName = [
                          leader?.firstName,
                          leader?.lastName,
                        ]
                          .filter(Boolean)
                          .join(" ");

                        return (
                          <div
                            key={leader?._id || index}
                            className="flex items-center gap-4"
                          >
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-dashed border-stone-300 bg-[#f9f6f0] text-stone-500">
                              <User
                                size={24}
                                strokeWidth={1.75}
                              />
                            </div>

                            <div className="space-y-0.5">
                              <h3 className="font-heading text-base sm:text-lg font-semibold text-heritage-950 leading-snug">
                                {fullName || "Name unavailable"}
                              </h3>

                              <p className="text-xs sm:text-sm text-ink-muted">
                                Year Set Leader
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-dashed border-stone-300 bg-[#f9f6f0] text-stone-500">
                        <User size={24} strokeWidth={1.75} />
                      </div>

                      <div className="space-y-0.5">
                        <h3 className="font-heading text-base sm:text-lg font-semibold text-heritage-950">
                          To be confirmed
                        </h3>

                        <p className="text-xs sm:text-sm text-ink-muted">
                          No Year Set Leader assigned
                        </p>
                      </div>
                    </div>
                  )}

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

                {/* Join CTA */}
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

                {/* Previous / Next */}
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
