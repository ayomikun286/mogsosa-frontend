
import { useState } from "react";

import {
  MessageSquareQuote,
  Camera,
  FileText,
  Trophy,
  BookOpen,
  GraduationCap,
  Eye,
  X,
  CalendarDays,
  ExternalLink,
  Images,
} from "lucide-react";

import Container from "../../components/public/layout/Container.jsx";

const COLLECTION_LABELS = {
  "class-photographs": "Class Photographs",
  "school-life": "School Life",
  "sports-and-competitions": "Sports and Competitions",
  documents: "Documents",
  "teachers-and-staff": "Teachers and Staff",
  memories: "Memories",
};

function TypeIcon({ type }) {
  const iconProps = {
    size: 22,
    strokeWidth: 1.9,
    className: "text-amber-300",
  };

  switch (type) {
    case "class-photographs":
      return <Camera {...iconProps} />;

    case "documents":
      return <FileText {...iconProps} />;

    case "sports-and-competitions":
      return <Trophy {...iconProps} />;

    case "school-life":
      return <BookOpen {...iconProps} />;

    case "teachers-and-staff":
      return <GraduationCap {...iconProps} />;

    default:
      return <MessageSquareQuote {...iconProps} />;
  }
}

function HeritageDetailsModal({ item, onClose }) {
  if (!item) return null;

  const images = item.images?.length
    ? item.images
    : item.image
      ? [{ url: item.image }]
      : [];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="heritage-modal-title"
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-ivory-200 bg-white px-5 py-4 sm:px-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-heritage-800">
              MOGSOSA Heritage Archive
            </p>

            <h2
              id="heritage-modal-title"
              className="mt-1 font-heading text-lg font-semibold text-heritage-950"
            >
              Heritage details
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-ivory-100 text-heritage-900 transition hover:bg-ivory-200"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6 p-5 sm:p-7">

          {/* Main Image */}
          {images.length > 0 ? (
            <div className="space-y-3">
              <div className="overflow-hidden rounded-xl bg-ivory-100">
                <img
                  src={images[0].url}
                  alt={item.title}
                  className="max-h-[380px] w-full object-contain"
                />
              </div>

              {images.length > 1 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {images.slice(1).map((image, index) => (
                    <img
                      key={image.publicId || image.url || index}
                      src={image.url}
                      alt={`${item.title} - photograph ${index + 2}`}
                      loading="lazy"
                      className="h-32 w-full rounded-lg border border-ivory-200 object-cover"
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="flex h-48 flex-col items-center justify-center gap-3 rounded-xl bg-[#260707]">
              <TypeIcon type={item.collectionType} />

              <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                {COLLECTION_LABELS[item.collectionType] || "HERITAGE"}
              </p>
            </div>
          )}

          {/* Record Information */}
          <div className="space-y-4">

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-heritage-200 bg-heritage-50 px-3 py-1 text-xs font-semibold text-heritage-800">
                {COLLECTION_LABELS[item.collectionType] || "Heritage"}
              </span>

              {item.badgeLabel && (
                <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                  {item.badgeLabel}
                </span>
              )}
            </div>

            <h3 className="font-heading text-2xl font-semibold leading-snug text-heritage-950 sm:text-3xl">
              {item.title}
            </h3>

            <p className="whitespace-pre-line text-sm leading-7 text-ink-muted sm:text-base">
              {item.description}
            </p>
          </div>

          {/* Metadata */}
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-ivory-200 bg-ivory-50 p-4 sm:grid-cols-2">

            {item.dateLabel && (
              <div className="flex items-start gap-3">
                <CalendarDays
                  size={19}
                  className="mt-0.5 shrink-0 text-heritage-800"
                />

                <div>
                  <p className="text-xs text-ink-muted">Date</p>
                  <p className="text-sm font-semibold text-heritage-950">
                    {item.dateLabel}
                  </p>
                </div>
              </div>
            )}

            {item.source && (
              <div className="flex items-start gap-3">
                <Images
                  size={19}
                  className="mt-0.5 shrink-0 text-heritage-800"
                />

                <div>
                  <p className="text-xs text-ink-muted">Source</p>
                  <p className="text-sm font-semibold text-heritage-950">
                    {item.source}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Attached Document */}
          {item.document?.url && (
            <div className="flex flex-col gap-3 rounded-xl border border-ivory-200 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-heritage-50 text-heritage-800">
                  <FileText size={20} />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-heritage-950">
                    Attached document
                  </p>

                  <p className="max-w-[220px] truncate text-xs text-ink-muted">
                    {item.document.originalName || "View document"}
                  </p>
                </div>
              </div>

              <a
                href={item.document.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-heritage-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-heritage-900"
              >
                View document
                <ExternalLink size={15} />
              </a>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

function ArchivePreviewSection({
  title = "Explore our heritage archive",
  subtitle = "Discover photographs, documents and memories preserved from our school community.",
  records = [],
  loading = false,
  selectedCollection = "all",
}) {
  const [selectedRecord, setSelectedRecord] = useState(null);

  const filteredRecords =
    selectedCollection === "all"
      ? records
      : records.filter(
          (record) => record.collectionType === selectedCollection
        );

  const selectedTitle =
    selectedCollection === "all"
      ? "All heritage collections"
      : COLLECTION_LABELS[selectedCollection] || "Heritage collection";

  return (
    <>
      <section className="py-12 lg:px-15 sm:py-16 bg-ivory-50">
        <Container size="wide">
          <div className="space-y-8 sm:space-y-10">

            <div className="max-w-3xl space-y-2">
              <h2 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
                {title}
              </h2>

              <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                {subtitle}
              </p>

              {!loading && (
                <p className="pt-2 text-xs font-semibold uppercase tracking-wider text-heritage-800">
                  {selectedTitle}
                </p>
              )}
            </div>

            {loading ? (
              <div className="py-12 text-center text-sm text-ink-muted">
                Loading heritage records...
              </div>
            ) : filteredRecords.length === 0 ? (
              <div className="rounded-2xl border border-ivory-300 bg-white px-6 py-12 text-center">
                <MessageSquareQuote
                  size={32}
                  className="mx-auto mb-3 text-heritage-700"
                />

                <h3 className="font-heading text-xl font-semibold text-heritage-950">
                  No published records yet
                </h3>

                <p className="mt-2 text-sm text-ink-muted">
                  There are currently no published records in this collection.
                  Please check back later.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredRecords.map((item) => {
                  const headerLabel =
                    COLLECTION_LABELS[item.collectionType] || "HERITAGE";

                  return (
                    <article
                      key={item.id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-ivory-300/80 bg-white shadow-2xs"
                    >
                      {item.image ? (
                        <div className="h-52 sm:h-56 w-full overflow-hidden bg-[#260707]">
                          <img
                            src={item.image}
                            alt={item.title}
                            loading="lazy"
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
                            <TypeIcon type={item.collectionType} />
                          </div>

                          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-300/95">
                            {headerLabel}
                          </p>
                        </div>
                      )}

                      <div className="flex flex-1 flex-col justify-between p-6 space-y-4">
                        <div className="space-y-3">

                          {item.badgeLabel && (
                            <span className="inline-flex items-center rounded-full border border-heritage-200 bg-heritage-50 px-2.5 py-0.5 text-xs font-semibold text-heritage-800">
                              {item.badgeLabel}
                            </span>
                          )}

                          <h3 className="font-heading text-xl font-semibold text-heritage-950 leading-snug">
                            {item.title}
                          </h3>

                          <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                            {item.description}
                          </p>
                        </div>

                        <div className="space-y-3 pt-2">
                          <div className="space-y-1">
                            {item.dateLabel && (
                              <p className="text-xs sm:text-sm text-ink-muted">
                                {item.dateLabel}
                              </p>
                            )}

                            {item.source && (
                              <p className="text-xs sm:text-sm text-ink-muted/90">
                                {item.source}
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => setSelectedRecord(item)}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-heritage-800 px-4 py-2.5 text-sm font-semibold text-heritage-800 transition hover:bg-heritage-800 hover:text-white"
                          >
                            <Eye size={17} />
                            View details
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

          </div>
        </Container>
      </section>

      {selectedRecord && (
        <HeritageDetailsModal
          item={selectedRecord}
          onClose={() => setSelectedRecord(null)}
        />
      )}
    </>
  );
}

export default ArchivePreviewSection;
