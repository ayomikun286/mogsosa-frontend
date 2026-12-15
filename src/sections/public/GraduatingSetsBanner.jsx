import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ChevronDown } from "lucide-react";
import Container from "../../components/public/layout/Container.jsx";

// Generate graduating sets from 2026 down to 1969 (founding year)
const DEFAULT_YEARS = Array.from(
  { length: 2026 - 1969 + 1 },
  (_, index) => 2026 - index
);

function GraduatingSetsBanner({
  years = DEFAULT_YEARS,
  defaultYear = 2025,
  browseTo = "/class-sets",
  onFindSet,
}) {
  const [selectedYear, setSelectedYear] = useState(String(defaultYear));
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onFindSet) {
      onFindSet(selectedYear);
      return;
    }
    navigate(`/class-sets/${selectedYear}`);
  };

  return (
    <section className="py-12 lg:px-12 sm:py-16">
      <Container size="wide">
        <div className="rounded-2xl bg-heritage-950 p-6 sm:p-6 lg:p-8 shadow-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-3 text-white">
              <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.14em] text-gold-400">
                GRADUATING SETS
              </p>

              <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight text-white">
                Discover your graduating set
              </h2>

              <p className="text-sm sm:text-base leading-relaxed text-white/85 max-w-xl">
                Every member belongs to the set they graduated with. Your
                set&apos;s representatives confirm new members and share news
                for your year.
              </p>
            </div>

            {/* Right White Lookup Card */}
            <div className="lg:col-span-6">
              <form
                onSubmit={handleSubmit}
                className="rounded-xl bg-white p-5 sm:p-7 shadow-sm space-y-4"
              >
                <label
                  htmlFor="graduating-year-select"
                  className="block text-sm sm:text-base font-semibold text-heritage-900"
                >
                  The year your set graduated
                </label>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  {/* Custom Styled Select */}
                  <div className="relative flex-1">
                    <select
                      id="graduating-year-select"
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-gray-300 bg-white py-3 pl-4 pr-10 text-sm sm:text-base font-medium text-heritage-900 transition-colors focus:border-heritage-700 focus:outline-none focus:ring-2 focus:ring-heritage-700/20 cursor-pointer"
                    >
                      {years.map((year) => (
                        <option key={year} value={year}>
                          Set of {year}
                        </option>
                      ))}
                    </select>

                    <ChevronDown
                      size={18}
                      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500"
                    />
                  </div>

                  {/* Primary Action Button */}
                  <button
                    type="submit"
                    className="group inline-flex items-center justify-center gap-2 rounded-lg bg-heritage-800 px-6 py-3 text-sm sm:text-base font-semibold text-white transition-colors hover:bg-heritage-700 shrink-0 cursor-pointer"
                  >
                    <span>Find my set</span>
                    <ArrowRight
                      size={18}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </button>
                </div>

                {/* Secondary Browse Link */}
                <div className="pt-1">
                  <Link
                    to={browseTo}
                    className="group inline-flex items-center gap-1.5 text-sm sm:text-base font-semibold text-heritage-800 transition-colors hover:text-heritage-700"
                  >
                    <span>Browse all graduating sets</span>
                    <ArrowRight
                      size={16}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default GraduatingSetsBanner;