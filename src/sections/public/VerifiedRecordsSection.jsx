
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  FlaskConical,
  X,
  ChevronLeft,
  ChevronRight,
  FileText,
  ExternalLink,
} from "lucide-react";

import Container from "../../components/public/layout/Container.jsx";
import { getVerifiedMedia } from "../../services/public/mediaService.js";

function VerifiedRecordsSection({
  title = "Verified records",
  subtitle = "Photographs, milestones and memories published after the association checked their facts, source and copyright.",
}) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchRecords = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getVerifiedMedia();

        if (isMounted) {
          setRecords(data.records || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Unable to load verified records.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchRecords();

    return () => {
      isMounted = false;
    };
  }, []);

  // Lock page scrolling and support Escape while modal is open.
  useEffect(() => {
    if (!selectedRecord) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedRecord(null);
      }

      if (event.key === "ArrowRight") {
        setActiveImageIndex((current) =>
          Math.min(current + 1, (selectedRecord.images?.length || 1) - 1)
        );
      }

      if (event.key === "ArrowLeft") {
        setActiveImageIndex((current) => Math.max(current - 1, 0));
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedRecord]);

  const openRecord = (record) => {
    setSelectedRecord(record);
    setActiveImageIndex(0);
  };

  const closeRecord = () => {
    setSelectedRecord(null);
    setActiveImageIndex(0);
  };

  const recordImages = selectedRecord
    ? selectedRecord.images?.length
      ? selectedRecord.images
      : selectedRecord.image
        ? [{ url: selectedRecord.image }]
        : []
    : [];

  const activeImage = recordImages[activeImageIndex];

  const showPreviousImage = () => {
    setActiveImageIndex((current) => Math.max(current - 1, 0));
  };

  const showNextImage = () => {
    setActiveImageIndex((current) =>
      Math.min(current + 1, recordImages.length - 1)
    );
  };

  return (
    <section className="bg-ivory-50 py-12 sm:py-16 lg:px-12">
      <Container size="wide">
        <div className="space-y-8 sm:space-y-10">

          {/* Section Header */}
          <div className="max-w-3xl space-y-2.5">
            <h2 className="font-heading text-3xl font-semibold tracking-tight text-heritage-950 sm:text-4xl">
              {title}
            </h2>

            <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
              {subtitle}
            </p>
          </div>

          {/* Loading */}
          {loading && (
            <div className="py-16 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-heritage-800 border-t-transparent" />
              <p className="mt-4 text-sm text-ink-muted">
                Loading verified records...
              </p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-center">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && records.length === 0 && (
            <div className="rounded-2xl border border-dashed border-ivory-300 bg-white px-6 py-14 text-center">
              <p className="font-heading text-xl font-semibold text-heritage-950">
                No verified records yet
              </p>
              <p className="mt-2 text-sm text-ink-muted">
                Verified photographs, documents and memories will appear here once published.
              </p>
            </div>
          )}

          {/* Records Grid */}
          {!loading && !error && records.length > 0 && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {records.map((record) => (
                <article
                  key={record.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`View details for ${record.title}`}
                  onClick={() => openRecord(record)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      openRecord(record);
                    }
                  }}
                  className="flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-ivory-300/80 bg-white shadow-2xs transition duration-200 hover:-translate-y-1 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-heritage-700 focus:ring-offset-2"
                >
                  {/* Media */}
                  <div className="p-4 pb-0">
                    {record.image ? (
                      <div className="h-52 w-full overflow-hidden rounded-lg bg-[#f3ede2] sm:h-56">
                        <img
                          src={record.image}
                          alt={record.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div className="flex h-52 w-full items-center justify-center rounded-md border border-dashed border-heritage-800/45 bg-[#f3ede2] px-4 text-center sm:h-56">
                        <p className="font-heading text-base font-semibold text-heritage-950 sm:text-lg">
                          No image available
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between space-y-3.5 p-5 sm:p-6">
                    <div className="space-y-3">

                      {/* Metadata */}
                      <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                        {record.category && (
                          <span className="font-semibold text-heritage-800">
                            {record.category}
                          </span>
                        )}

                        {record.category && record.dateLabel && (
                          <span className="text-ink-muted">&middot;</span>
                        )}

                        {record.dateLabel && (
                          <span className="text-ink-muted">
                            {record.dateLabel}
                          </span>
                        )}

                        {record.statusLabel && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                            <CheckCircle2 size={12} />
                            {record.statusLabel}
                          </span>
                        )}

                        {record.badgeLabel && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-800">
                            <FlaskConical size={12} />
                            {record.badgeLabel}
                          </span>
                        )}
                      </div>

                      {/* Title */}
                      <h3 className="font-heading text-lg font-semibold leading-snug text-heritage-950 sm:text-xl">
                        {record.title}
                      </h3>

                      {/* Description */}
                      <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
                        {record.description}
                      </p>
                    </div>

                    {/* Source */}
                    {record.source && (
                      <p className="pt-1 text-xs italic leading-relaxed text-ink-muted/90 sm:text-sm">
                        {record.source}
                      </p>
                    )}

                    <p className="pt-1 text-xs font-semibold text-heritage-800">
                      View full record →
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </Container>

      {/* Record Details Modal */}
      {selectedRecord && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-heritage-950/75 p-3 backdrop-blur-sm sm:p-6"
          onClick={closeRecord}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="record-modal-title"
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-ivory-300 bg-ivory-50 shadow-2xl sm:rounded-3xl"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-ivory-300 bg-white px-5 py-4 sm:px-7">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-heritage-800">
                  MOGSOSA Heritage Archive
                </p>
                <p className="mt-1 text-sm text-ink-muted">
                  Verified archive record
                </p>
              </div>

              <button
                type="button"
                onClick={closeRecord}
                aria-label="Close record details"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory-300 text-heritage-950 transition hover:bg-ivory-100"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="overflow-y-auto">
              <div className="grid grid-cols-1 gap-7 p-5 sm:p-7 lg:grid-cols-2">

                {/* Image Gallery */}
                <div className="space-y-3">
                  {activeImage ? (
                    <>
                      <div className="relative flex h-64 items-center justify-center overflow-hidden rounded-xl bg-[#e9e1d3] sm:h-80">
                        <img
                          src={activeImage.url}
                          alt={`${selectedRecord.title} - image ${activeImageIndex + 1}`}
                          className="h-full w-full object-contain"
                        />

                        {recordImages.length > 1 && (
                          <>
                            <button
                              type="button"
                              onClick={showPreviousImage}
                              disabled={activeImageIndex === 0}
                              aria-label="Previous image"
                              className="absolute left-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-heritage-950 shadow transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <ChevronLeft size={22} />
                            </button>

                            <button
                              type="button"
                              onClick={showNextImage}
                              disabled={activeImageIndex === recordImages.length - 1}
                              aria-label="Next image"
                              className="absolute right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-heritage-950 shadow transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <ChevronRight size={22} />
                            </button>

                            <span className="absolute bottom-3 right-3 rounded-full bg-heritage-950/80 px-3 py-1 text-xs font-medium text-white">
                              {activeImageIndex + 1} / {recordImages.length}
                            </span>
                          </>
                        )}
                      </div>

                      {/* Image Thumbnails */}
                      {recordImages.length > 1 && (
                        <div className="flex gap-2 overflow-x-auto pb-1">
                          {recordImages.map((image, index) => (
                            <button
                              key={image._id || image.publicId || index}
                              type="button"
                              onClick={() => setActiveImageIndex(index)}
                              aria-label={`View image ${index + 1}`}
                              aria-pressed={activeImageIndex === index}
                              className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                                activeImageIndex === index
                                  ? "border-heritage-800"
                                  : "border-transparent opacity-65 hover:opacity-100"
                              }`}
                            >
                              <img
                                src={image.url}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex h-64 items-center justify-center rounded-xl bg-[#f3ede2] sm:h-80">
                      <FileText size={48} className="text-heritage-800/50" />
                    </div>
                  )}
                </div>

                {/* Record Information */}
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {selectedRecord.category && (
                      <span className="font-semibold text-heritage-800">
                        {selectedRecord.category}
                      </span>
                    )}

                    {selectedRecord.dateLabel && (
                      <span className="text-ink-muted">
                        · {selectedRecord.dateLabel}
                      </span>
                    )}

                    {selectedRecord.statusLabel && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800">
                        <CheckCircle2 size={12} />
                        {selectedRecord.statusLabel}
                      </span>
                    )}
                  </div>

                  <div className="space-y-3">
                    <h2
                      id="record-modal-title"
                      className="font-heading text-2xl font-semibold leading-tight text-heritage-950 sm:text-3xl"
                    >
                      {selectedRecord.title}
                    </h2>

                    {selectedRecord.badgeLabel && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800">
                        <FlaskConical size={13} />
                        {selectedRecord.badgeLabel}
                      </span>
                    )}

                    <p className="whitespace-pre-line text-sm leading-7 text-ink-muted sm:text-base">
                      {selectedRecord.description || "No description provided."}
                    </p>
                  </div>

                  <div className="space-y-4 border-t border-ivory-300 pt-5">
                    {selectedRecord.source && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                          Source
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-heritage-950">
                          {selectedRecord.source}
                        </p>
                      </div>
                    )}

                    {selectedRecord.copyright && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                          Copyright / Permission
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-heritage-950">
                          {selectedRecord.copyright}
                        </p>
                      </div>
                    )}

                    {selectedRecord.document?.url && (
                      <div>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                          Attached document
                        </p>

                        <a
                          href={selectedRecord.document.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-3 rounded-xl border border-ivory-300 bg-white p-3 transition hover:border-heritage-700 hover:bg-ivory-100"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <FileText
                              size={22}
                              className="shrink-0 text-heritage-800"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-heritage-950">
                                {selectedRecord.document.originalName || "View attached document"}
                              </p>
                              <p className="text-xs text-ink-muted">
                                {selectedRecord.document.format?.toUpperCase() || "Document"}
                              </p>
                            </div>
                          </div>

                          <ExternalLink
                            size={17}
                            className="shrink-0 text-heritage-800"
                          />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex shrink-0 justify-end border-t border-ivory-300 bg-white px-5 py-3 sm:px-7">
              <button
                type="button"
                onClick={closeRecord}
                className="rounded-lg bg-heritage-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-heritage-950"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default VerifiedRecordsSection;
