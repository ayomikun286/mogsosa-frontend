import {
  Camera,
  BookOpen,
  Trophy,
  FileText,
  GraduationCap,
  MessageSquareQuote,
} from "lucide-react";
import Container from "../../components/public/layout/Container.jsx";

const DEFAULT_ARCHIVE_COLLECTIONS = [
  {
    id: "class-photographs",
    icon: Camera,
    title: "Class photographs",
    description: "Group photographs of graduating sets.",
    statusText: "No items published yet",
    count: null,
  },
  {
    id: "school-life",
    icon: BookOpen,
    title: "School life",
    description: "Lessons, assemblies, clubs and everyday moments.",
    statusText: "No items published yet",
    count: null,
  },
  {
    id: "sports-and-competitions",
    icon: Trophy,
    title: "Sports and competitions",
    description: "Teams, inter-house sports and contests.",
    statusText: "No items published yet",
    count: null,
  },
  {
    id: "documents",
    icon: FileText,
    title: "Documents",
    description: "Prospectuses, programmes and letters, with permission.",
    statusText: "No items published yet",
    count: null,
  },
  {
    id: "teachers-and-staff",
    icon: GraduationCap,
    title: "Teachers and staff",
    description: "Remembering those who taught and served.",
    statusText: "No items published yet",
    count: null,
  },
  {
    id: "memories",
    icon: MessageSquareQuote,
    title: "Memories",
    description: "Written recollections from old students.",
    statusText: "No items published yet",
    count: null,
  },
];

function ArchiveCollectionsSection({
  title = "Archive collections",
  subtitle = "The archive will be organised into these collections. Items will be added once each one is checked and approved.",
  collections = DEFAULT_ARCHIVE_COLLECTIONS,
}) {
  return (
    <section className="py-12 lg:px-12 sm:py-16 bg-ivory-50">
      <Container size="wide">
        <div className="space-y-8 sm:space-y-10">
          {/* Section Header */}
          <div className="max-w-3xl space-y-2.5">
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
              {title}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
              {subtitle}
            </p>
          </div>

          {/* 3x2 Collections Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {collections.map((collection) => {
              const IconComponent = collection.icon;
              const statusLabel =
                typeof collection.count === "number"
                  ? collection.count === 0
                    ? "No items published yet"
                    : `${collection.count} ${
                        collection.count === 1 ? "item" : "items"
                      } published`
                  : collection.statusText || "No items published yet";

              return (
                <article
                  key={collection.id}
                  className="rounded-2xl border border-ivory-300/80 bg-white p-6 sm:p-7 shadow-2xs flex items-start gap-4 sm:gap-5"
                >
                  {/* Soft Maroon Icon Badge */}
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-heritage-50 text-heritage-800">
                    <IconComponent size={20} strokeWidth={1.9} />
                  </div>

                  {/* Card Content */}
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
                </article>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}

export default ArchiveCollectionsSection;