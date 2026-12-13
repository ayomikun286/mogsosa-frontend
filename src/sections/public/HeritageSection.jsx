import { Link } from "react-router-dom";
import { History, BookOpen } from "lucide-react";
import Container from "../../components/public/layout/Container.jsx";

const MILESTONES = [
  {
    year: "1969",
    label: "School founded in Odinjo, Ibadan",
  },
  {
    year: "2018",
    label: "MOGSOSA established",
  },
  {
    year: "2019",
    label: "Golden Jubilee and first AGM",
  },
  {
    year: "2024",
    label: "Two classroom blocks renovated by old students",
  },
];

function HeritageSection({
  mottoEyebrow = "THE MOTTO ON OUR CREST",
  motto = "Nipa Ife Olorun",
  mottoNote = "An approved English translation will be added once confirmed by the association.",
  eyebrow = "OUR HERITAGE",
  title = "Since 1969",
  description = "Moslem Grammar School opened its doors in Odinjo, Ibadan in 1969, to widen access to secondary education. Generations later, its old students live and work across Nigeria and around the world.",
  milestones = MILESTONES,
  sourceNote = "From public records; sources on Our History.",
  storyTo = "/history",
  archiveTo = "/archive",
}) {
  return (
    <section className="py-14 lg:px-12 sm:py-20 border-b bg-heritage-50/20">
      <Container size="wide">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Dark Maroon Motto Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-heritage-950 p-8 sm:p-10 lg:p-11 shadow-md text-white space-y-3.5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-gold-400">
                {mottoEyebrow}
              </p>

              <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-white">
                {motto}
              </h2>

              {/* <p className="text-sm sm:text-base leading-relaxed text-white/85 pt-1">
                {mottoNote}
              </p> */}
            </div>
          </div>

          {/* Right Column: Heritage Story, Milestones & Links */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-heritage-700">
                {eyebrow}
              </p>

              <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-heritage-900">
                {title}
              </h2>

              <p className="text-sm sm:text-base leading-relaxed text-ink-muted max-w-2xl">
                {description}
              </p>
            </div>

            {/* 2x2 Milestones Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 pt-1">
              {milestones.map((item) => (
                <div
                  key={item.year}
                  className="border-l-2 border-heritage-200 pl-4 space-y-1"
                >
                  <p className="font-heading text-xl sm:text-2xl font-bold text-heritage-800">
                    {item.year}
                  </p>
                  <p className="text-sm text-ink-muted leading-snug">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>

            {/* Source Footnote */}
            <p className="text-xs sm:text-sm text-ink-muted/90">{sourceNote}</p>

            {/* Bottom Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to={storyTo}
                className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-heritage-900 shadow-2xs transition-colors hover:bg-heritage-50"
              >
                <History size={17} className="text-heritage-800" />
                <span>Our school&apos;s story</span>
              </Link>

              <Link
                to={archiveTo}
                className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-heritage-900 shadow-2xs transition-colors hover:bg-heritage-50"
              >
                <BookOpen size={17} className="text-heritage-800" />
                <span>Heritage archive</span>
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default HeritageSection;