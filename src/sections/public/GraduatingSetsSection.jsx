import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Users, Circle, ArrowRight } from "lucide-react";
import Container from "../../components/public/layout/Container.jsx";

const DECADE_FILTERS = [
  { id: "all", label: "All years" },
  { id: "1970s", label: "1970s", start: 1970, end: 1979 },
  { id: "1980s", label: "1980s", start: 1980, end: 1989 },
  { id: "1990s", label: "1990s", start: 1990, end: 1999 },
  { id: "2000s", label: "2000s", start: 2000, end: 2009 },
  { id: "2010s", label: "2010s", start: 2010, end: 2019 },
  { id: "2020s", label: "2020s", start: 2020, end: 2029 },
];

/**
 * Generates graduating sets descending from startYear down to endYear (default 2026 to 1974).
 */
function buildDefaultSets(startYear = 2026, endYear = 1974) {
  const list = [];
  for (let year = startYear; year >= endYear; year -= 1) {
    list.push({
      id: `set-${year}`,
      year,
      title: `Set of ${year}`,
      statusLabel: "Representative to be confirmed",
      to: `/class-sets/${year}`,
    });
  }
  return list;
}

const DEFAULT_SETS = buildDefaultSets(2026, 1974);

function GraduatingSetsSection({
  sets = DEFAULT_SETS,
  onSelectSet = null,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDecade, setSelectedDecade] = useState("all");

  const filteredSets = useMemo(() => {
    const cleanedQuery = searchQuery.trim().toLowerCase();
    const activeDecade = DECADE_FILTERS.find((d) => d.id === selectedDecade);

    return sets.filter((setItem) => {
      const matchesDecade =
        !activeDecade || activeDecade.id === "all"
          ? true
          : setItem.year >= activeDecade.start &&
            setItem.year <= activeDecade.end;

      const matchesSearch = !cleanedQuery
        ? true
        : String(setItem.year).includes(cleanedQuery) ||
          (setItem.title && setItem.title.toLowerCase().includes(cleanedQuery)) ||
          (setItem.representative &&
            setItem.representative.toLowerCase().includes(cleanedQuery));

      return matchesDecade && matchesSearch;
    });
  }, [sets, searchQuery, selectedDecade]);

  const countText = `${filteredSets.length} ${
    filteredSets.length === 1 ? "graduating set" : "graduating sets"
  }`;

  return (
    <section className="py-12 lg:px-12 sm:py-16 bg-ivory-50">
      <Container size="wide">
        <div className="space-y-7 sm:space-y-8">
          {/* Search & Decade Filter Bar Card */}
          <div className="rounded-2xl border border-ivory-300/80 bg-white p-5 sm:p-7 shadow-2xs space-y-5">
            <div className="space-y-2.5">
              <label
                htmlFor="graduating-set-search"
                className="block text-sm sm:text-base font-semibold text-heritage-950"
              >
                Search by year
              </label>

              <div className="relative max-w-sm">
                <Search
                  size={17}
                  strokeWidth={2}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
                />
                <input
                  id="graduating-set-search"
                  type="text"
                  inputMode="numeric"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="For example, 1985"
                  className="w-full rounded-xl border border-ivory-300 bg-white py-2.5 pl-10 pr-4 text-sm text-heritage-950 placeholder:text-ink-muted/70 focus:border-heritage-800 focus:outline-none"
                />
              </div>
            </div>

            {/* Decade Filter Pills */}
            <div
              role="group"
              aria-label="Filter graduating sets by decade"
              className="flex flex-wrap items-center gap-2 sm:gap-2.5"
            >
              {DECADE_FILTERS.map((decade) => {
                const isSelected = selectedDecade === decade.id;
                return (
                  <button
                    key={decade.id}
                    type="button"
                    onClick={() => setSelectedDecade(decade.id)}
                    aria-pressed={isSelected}
                    className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-heritage-800 text-white shadow-2xs"
                        : "border border-ivory-300 bg-white text-ink-muted hover:bg-ivory-100 hover:text-heritage-950"
                    }`}
                  >
                    {decade.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results Count */}
          <p className="text-sm sm:text-base text-ink-muted">{countText}</p>

          {/* 3-Column Graduating Sets Grid */}
          {filteredSets.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredSets.map((setItem) => {
                const cardClasses =
                  "group flex items-center justify-between gap-4 rounded-2xl border border-ivory-300/80 bg-white px-5 py-5 sm:px-6 sm:py-6 shadow-2xs transition-colors hover:border-heritage-800/35 hover:bg-ivory-50/40";

                const cardInner = (
                  <>
                    <div className="flex min-w-0 items-center gap-4">
                      {/* Soft Maroon Group Badge */}
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-heritage-50 text-heritage-800">
                        <Users size={20} strokeWidth={1.9} />
                      </div>

                      {/* Set Title & Representative Pill */}
                      <div className="min-w-0 space-y-1.5">
                        <h3 className="font-heading text-lg sm:text-xl font-semibold text-heritage-950 leading-snug">
                          {setItem.title || `Set of ${setItem.year}`}
                        </h3>

                        <span className="inline-flex items-center gap-1.5 rounded-full border border-ivory-300 bg-ivory-100/80 px-3 py-0.5 text-xs font-medium text-ink-muted">
                          <Circle size={10} strokeWidth={2} />
                          <span>
                            {setItem.representative ||
                              setItem.statusLabel ||
                              "Representative to be confirmed"}
                          </span>
                        </span>
                      </div>
                    </div>

                    <ArrowRight
                      size={18}
                      strokeWidth={1.9}
                      className="shrink-0 text-ink-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-heritage-800"
                    />
                  </>
                );

                if (onSelectSet) {
                  return (
                    <button
                      key={setItem.id}
                      type="button"
                      onClick={() => onSelectSet(setItem)}
                      className={`${cardClasses} text-left w-full cursor-pointer`}
                    >
                      {cardInner}
                    </button>
                  );
                }

                return (
                  <Link
                    key={setItem.id}
                    to={setItem.to || `/class-setss/${setItem.year}`}
                    className={cardClasses}
                  >
                    {cardInner}
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-ivory-300 bg-white p-10 text-center space-y-2">
              <p className="font-heading text-lg font-semibold text-heritage-950">
                No graduating sets match your filter
              </p>
              <p className="text-sm text-ink-muted">
                Try clearing the year search or selecting All years.
              </p>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}

export default GraduatingSetsSection;