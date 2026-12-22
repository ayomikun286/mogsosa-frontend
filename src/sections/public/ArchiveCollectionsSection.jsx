
import {
  Camera,
  BookOpen,
  Trophy,
  FileText,
  GraduationCap,
  MessageSquareQuote,
  Layers,
} from "lucide-react";

import Container from "../../components/public/layout/Container.jsx";

const DEFAULT_ARCHIVE_COLLECTIONS = [
  {
    id: "class-photographs",
    icon: Camera,
    title: "Class photographs",
    description: "Group photographs of graduating sets.",
  },
  {
    id: "school-life",
    icon: BookOpen,
    title: "School life",
    description: "Lessons, assemblies, clubs and everyday moments.",
  },
  {
    id: "sports-and-competitions",
    icon: Trophy,
    title: "Sports and competitions",
    description: "Teams, inter-house sports and contests.",
  },
  {
    id: "documents",
    icon: FileText,
    title: "Documents",
    description: "Prospectuses, programmes and letters, with permission.",
  },
  {
    id: "teachers-and-staff",
    icon: GraduationCap,
    title: "Teachers and staff",
    description: "Remembering those who taught and served.",
  },
  {
    id: "memories",
    icon: MessageSquareQuote,
    title: "Memories",
    description: "Written recollections from old students.",
  },
];

function ArchiveCollectionsSection({
  title = "Archive collections",
  subtitle = "Explore photographs, documents and memories preserved from our school community.",
  records = [],
  loading = false,
  selectedCollection = "all",
  onSelectCollection,
}) {
  return (
    <section className="py-12 lg:px-12 sm:py-16 bg-ivory-50">
      <Container size="wide">
        <div className="space-y-8 sm:space-y-10">

          <div className="max-w-3xl space-y-2.5">
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
              {title}
            </h2>

            <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
              {subtitle}
            </p>
          </div>

          {/* All Collections */}
          <button
            type="button"
            onClick={() => onSelectCollection?.("all")}
            aria-pressed={selectedCollection === "all"}
            className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors ${
              selectedCollection === "all"
                ? "border-heritage-800 bg-heritage-800 text-white"
                : "border-ivory-300 bg-white text-heritage-900 hover:border-heritage-700"
            }`}
          >
            <Layers size={17} />
            All collections
          </button>

          {/* Collections Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {DEFAULT_ARCHIVE_COLLECTIONS.map((collection) => {
              const IconComponent = collection.icon;

              const count = records.filter(
                (record) => record.collectionType === collection.id
              ).length;

              const isSelected = selectedCollection === collection.id;

              const statusLabel = loading
                ? "Loading records..."
                : `${count} ${count === 1 ? "item" : "items"} published`;

              return (
                <button
                  key={collection.id}
                  type="button"
                  onClick={() => onSelectCollection?.(collection.id)}
                  aria-pressed={isSelected}
                  className={`w-full rounded-2xl border p-6 sm:p-7 text-left shadow-2xs flex items-start gap-4 sm:gap-5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-heritage-700 focus-visible:ring-offset-2 ${
                    isSelected
                      ? "border-heritage-800 bg-heritage-50 shadow-sm"
                      : "border-ivory-300/80 bg-white hover:border-heritage-400 hover:shadow-sm"
                  }`}
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      isSelected
                        ? "bg-heritage-800 text-white"
                        : "bg-heritage-50 text-heritage-800"
                    }`}
                  >
                    <IconComponent size={20} strokeWidth={1.9} />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <h3 className="font-heading text-lg sm:text-xl font-semibold text-heritage-950 leading-snug">
                      {collection.title}
                    </h3>

                    <p className="text-sm leading-relaxed text-ink-muted">
                      {collection.description}
                    </p>

                    <p className="pt-1 text-xs sm:text-sm text-ink-muted/90">
                      {statusLabel}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}

export default ArchiveCollectionsSection;
