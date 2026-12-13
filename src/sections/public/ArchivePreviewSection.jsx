import { MessageSquareQuote, Camera, FileText, FlaskConical } from "lucide-react";
import Container from "../../components/public/layout/Container.jsx";

const DEFAULT_ARCHIVE_EXAMPLES = [
  {
    id: "example-memory",
    type: "memories", // "memories" | "photographs" | "documents"
    headerLabel: "MEMORIES",
    badgeLabel: "Demo",
    title: "Example memory: my first day at school",
    description:
      "This example shows how a shared memory will appear once old students can contribute their stories...",
    contributor: "Demo contributor, Set of 1985",
    image: null,
  },
  {
    id: "example-photograph",
    type: "photographs",
    headerLabel: "CLASS PHOTOGRAPHS",
    badgeLabel: "Demo",
    title: "Example photograph: a class group picture",
    description:
      "Photographs will be published with a caption, the year and the names of those who agree to be named...",
    contributor: "Demo contributor, Set of 1979",
    image: null,
  },
  {
    id: "example-document",
    type: "documents",
    headerLabel: "DOCUMENTS",
    badgeLabel: "Demo",
    title: "Example document: a sports day programme",
    description:
      "Historical documents will be scanned and described, with permission from their owners...",
    contributor: "Demo contributor, Set of 1992",
    image: null,
  },
];

function TypeIcon({ type }) {
  if (type === "photographs") {
    return <Camera size={22} strokeWidth={1.9} className="text-amber-300" />;
  }
  if (type === "documents") {
    return <FileText size={22} strokeWidth={1.9} className="text-amber-300" />;
  }
  return (
    <MessageSquareQuote
      size={22}
      strokeWidth={1.9}
      className="text-amber-300"
    />
  );
}

function ArchivePreviewSection({
  title = "How archive items will appear",
  subtitle = "Examples of the layout for photographs, documents and shared memories.",
  items = DEFAULT_ARCHIVE_EXAMPLES,
}) {
  return (
    <section className="py-12 lg:px-15 sm:py-16 bg-ivory-50">
      <Container size="wide">
        <div className="space-y-8 sm:space-y-10">
          {/* Section Header */}
          <div className="max-w-3xl space-y-2">
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
              {title}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
              {subtitle}
            </p>
          </div>

          {/* 3-Column Preview Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-ivory-300/80 bg-white shadow-2xs"
              >
                {/* Top Dark Maroon Striped Banner or Media */}
                {item.image ? (
                  <div className="h-52 sm:h-56 w-full overflow-hidden bg-[#260707]">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div
                    className="flex h-52 sm:h-56 w-full flex-col items-center justify-center gap-3 bg-[#260707] px-4 text-center"
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.035) 0px, rgba(255, 255, 255, 0.035) 2px, transparent 2px, transparent 14px)",
                    }}
                  >
                    <div className="flex h-13 w-13 items-center justify-center rounded-full bg-[#e6dfd3]">
                      <TypeIcon type={item.type} />
                    </div>

                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-300/95">
                      {item.headerLabel}
                    </p>
                  </div>
                )}

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-6 space-y-4">
                  <div className="space-y-3">
                    {/* Demo Pill */}
                    {item.badgeLabel && (
                      <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-800">
                          <FlaskConical size={12} />
                          <span>{item.badgeLabel}</span>
                        </span>
                      </div>
                    )}

                    {/* Card Title */}
                    <h3 className="font-heading text-xl font-semibold text-heritage-950 leading-snug">
                      {item.title}
                    </h3>

                    {/* Summary Description */}
                    <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                      {item.description}
                    </p>
                  </div>

                  {/* Contributor Metadata */}
                  {item.contributor && (
                    <p className="pt-2 text-xs sm:text-sm text-ink-muted/90">
                      {item.contributor}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

export default ArchivePreviewSection;