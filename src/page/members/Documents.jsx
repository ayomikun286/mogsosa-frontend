import React from "react";
import { FlaskConical, FileText, Download } from "lucide-react";

const DEFAULT_DOCUMENT_GROUPS = [
  {
    id: "guides",
    title: "Guides",
    items: [
      {
        id: "doc-membership-guide",
        title: "Example: Membership registration guide",
        description: "Step-by-step help for completing your application.",
        fileType: "PDF",
        fileSize: "420 KB",
        updatedAt: "15 November 2026",
        isDemo: true,
        downloadUrl: null,
      },
      {
        id: "doc-set-rep-handbook",
        title: "Example: Set representative's handbook",
        description: "Guidance for class-set chairmen and verifiers.",
        fileType: "DOCX",
        fileSize: "95 KB",
        updatedAt: "22 October 2026",
        isDemo: true,
        downloadUrl: null,
      },
    ],
  },
  {
    id: "meetings",
    title: "Meetings",
    items: [
      {
        id: "doc-general-meeting-agenda",
        title: "Example: General meeting agenda",
        description: "Agenda template shared before a general meeting.",
        fileType: "PDF",
        fileSize: "180 KB",
        updatedAt: "10 November 2026",
        isDemo: true,
        downloadUrl: null,
      },
      {
        id: "doc-previous-minutes",
        title: "Example: Minutes of a previous meeting",
        description: "Approved minutes are published here after each meeting.",
        fileType: "PDF",
        fileSize: "260 KB",
        updatedAt: "30 October 2026",
        isDemo: true,
        downloadUrl: null,
      },
    ],
  },
  {
    id: "policies",
    title: "Policies",
    items: [
      {
        id: "doc-privacy-policy",
        title: "Example: Privacy and data protection policy",
        description: "The association's policy once approved after legal review.",
        fileType: "PDF",
        fileSize: "310 KB",
        updatedAt: "15 October 2026",
        isDemo: true,
        downloadUrl: null,
      },
    ],
  },
];

function Documents({
  groups = DEFAULT_DOCUMENT_GROUPS,
  isDemoBannerVisible = true,
  onDownload = null,
}) {
  const handleDownload = (doc) => {
    if (!doc.downloadUrl && !onDownload) return;
    if (onDownload) {
      onDownload(doc);
      return;
    }
    window.open(doc.downloadUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <div className="space-y-2 pb-6 border-b border-ivory-200">
        <p className="text-xs font-semibold tracking-[0.14em] uppercase text-heritage-800">
          Member area
        </p>

        <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
          Documents and resources
        </h1>

        <p className="text-sm sm:text-base text-ink-muted">
          Approved meeting documents, guides and forms.
        </p>
      </div>

      {/* Demonstration Content Notice */}
      {isDemoBannerVisible && (
        <div className="rounded-2xl border border-sky-200/80 bg-[#f2f7fc] px-5 py-4 shadow-2xs space-y-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-sky-950">
            <FlaskConical size={16} strokeWidth={1.9} className="text-sky-800" />
            <span>Demonstration content</span>
          </div>
          <p className="text-xs sm:text-sm text-sky-900/90 pl-6">
            These documents are examples. Downloads will be available once
            approved documents are uploaded.
          </p>
        </div>
      )}

      {/* Document Groups */}
      <div className="space-y-8">
        {groups.map((group) => (
          <section
            key={group.id}
            aria-labelledby={`documents-group-${group.id}`}
            className="space-y-3.5"
          >
            <h2
              id={`documents-group-${group.id}`}
              className="font-heading text-xl sm:text-2xl font-semibold tracking-tight text-heritage-950"
            >
              {group.title}
            </h2>

            <div className="overflow-hidden rounded-2xl border border-ivory-200/90 bg-white shadow-2xs divide-y divide-ivory-200/80">
              {group.items.map((doc) => {
                const canDownload = Boolean(doc.downloadUrl || onDownload);

                return (
                  <article
                    key={doc.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      {/* Document Icon Box */}
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-200/70 bg-[#fdf3f2] text-heritage-800">
                        <FileText size={20} strokeWidth={1.8} />
                      </span>

                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm sm:text-base font-semibold text-heritage-950 leading-snug">
                            {doc.title}
                          </h3>

                          {doc.isDemo && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-[#f2f7fc] px-2.5 py-0.5 text-[11px] font-medium text-sky-900">
                              <FlaskConical size={11} />
                              <span>Demo</span>
                            </span>
                          )}
                        </div>

                        {doc.description && (
                          <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                            {doc.description}
                          </p>
                        )}

                        <p className="text-xs text-ink-muted">
                          {doc.fileType} · {doc.fileSize} · Updated{" "}
                          {doc.updatedAt}
                        </p>
                      </div>
                    </div>

                    <div className="sm:shrink-0 pl-[60px] sm:pl-0">
                      <button
                        type="button"
                        disabled={!canDownload}
                        onClick={() => handleDownload(doc)}
                        className="inline-flex items-center gap-2 rounded-xl border border-ivory-200 bg-[#faf8f4] px-4 py-2.5 text-sm font-semibold text-ink-muted transition-colors hover:border-heritage-800/40 hover:bg-white hover:text-heritage-950 cursor-pointer disabled:cursor-not-allowed disabled:opacity-75 disabled:hover:border-ivory-200 disabled:hover:bg-[#faf8f4] disabled:hover:text-ink-muted"
                      >
                        <Download size={15} />
                        <span>Download</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

export default Documents;