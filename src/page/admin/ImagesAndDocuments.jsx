import React from "react";
import {
  FlaskConical,
  Search,
  ChevronDown,
  Upload,
  Image as ImageIcon,
  FileText,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";

const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending review" },
  { value: "rejected", label: "Rejected" },
];

function StatusBadge({ status }) {
  if (status === "approved") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/80 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 whitespace-nowrap">
        <CheckCircle2 size={14} strokeWidth={2} />
        Approved
      </span>
    );
  }

  if (status === "rejected") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-red-700 whitespace-nowrap">
        <XCircle size={14} strokeWidth={2} />
        Rejected
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-900 whitespace-nowrap">
      <Clock size={14} strokeWidth={2} />
      Pending review
    </span>
  );
}

function ImagesAndDocuments({
  files = [
    {
      id: "file-1",
      name: "Example illustration",
      type: "image",
      uploadedBy: "Demo PRO",
      uploadedAt: "1 Nov 2026",
      copyright: "Owned by the association",
      status: "approved",
      reviewedBy: "Demo PRO",
    },
  ],
  searchQuery = "",
  onSearchChange,
  statusFilter = "all",
  onStatusChange,
  onUploadClick,
  isDemo = true,
}) {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <header className="space-y-2 pb-6 border-b border-ivory-200">
        <p className="text-xs font-semibold tracking-[0.14em] uppercase text-heritage-800">
          Content
        </p>

        <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
          Images and documents
        </h1>

        <p className="text-sm sm:text-base text-ink-muted">
          Upload files, record copyright, and approve them for use in posts and
          heritage records.
        </p>
      </header>

      {/* Only Approved Files Notice */}
      <section
        aria-labelledby="approved-files-notice-heading"
        className="flex items-start gap-3 rounded-2xl border border-sky-200/80 bg-sky-50/70 px-5 py-4 shadow-2xs"
      >
        <FlaskConical
          size={18}
          strokeWidth={1.8}
          className="mt-0.5 shrink-0 text-sky-800"
        />
        <div className="space-y-1 text-sm">
          <h2
            id="approved-files-notice-heading"
            className="font-semibold text-sky-950"
          >
            Only approved files are used
          </h2>
          <p className="text-sky-900/85 leading-relaxed">
            Files are private until approved. A publisher approves a file only
            when its copyright is clear: owned by the association, used with
            written permission, or in the public domain. Approved files appear
            only where the post or heritage record using them can be read.
            {isDemo &&
              " Demonstration: only the file's description is kept; no file is stored."}
          </p>
        </div>
      </section>

      {/* Search, Filter & Primary CTA */}
      <section aria-label="Filter files" className="space-y-3">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-end gap-3 flex-1">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search
                size={18}
                strokeWidth={1.8}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder="Search files"
                aria-label="Search files"
                className="w-full rounded-xl border border-ivory-200 bg-white py-2.5 pl-10 pr-4 text-sm text-heritage-950 placeholder:text-ink-muted/80 shadow-2xs focus:border-heritage-800/50 focus:outline-none focus:ring-2 focus:ring-heritage-800/10"
              />
            </div>

            {/* Status Filter */}
            <div className="space-y-1.5 w-full sm:w-48">
              <label
                htmlFor="files-status-filter"
                className="block text-xs font-medium text-ink-muted"
              >
                Status
              </label>
              <div className="relative">
                <select
                  id="files-status-filter"
                  value={statusFilter}
                  onChange={(e) => onStatusChange?.(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-ivory-200 bg-white py-2.5 pl-3.5 pr-9 text-sm text-heritage-950 shadow-2xs focus:border-heritage-800/50 focus:outline-none focus:ring-2 focus:ring-heritage-800/10"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  strokeWidth={1.8}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted"
                />
              </div>
            </div>
          </div>

          {/* Primary Action */}
          <button
            type="button"
            onClick={onUploadClick}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-heritage-900 px-4 py-2.5 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-800"
          >
            <Upload size={16} strokeWidth={2.2} />
            Upload a file
          </button>
        </div>

        {/* Results Count */}
        <p className="text-xs text-ink-muted">
          {files.length === 0
            ? "No results"
            : `Showing 1–${files.length} of ${files.length}`}
        </p>
      </section>

      {/* Files Table */}
      <section className="overflow-x-auto rounded-2xl border border-ivory-200/90 bg-white shadow-2xs">
        <table className="min-w-full divide-y divide-ivory-200/80 text-left text-sm">
          <thead className="bg-ivory-50/60 text-xs font-semibold text-heritage-950">
            <tr>
              <th scope="col" className="px-5 py-3.5">
                File
              </th>
              <th scope="col" className="px-5 py-3.5">
                Copyright
              </th>
              <th scope="col" className="px-5 py-3.5">
                Status
              </th>
              <th scope="col" className="px-5 py-3.5 text-right">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-ivory-200/80">
            {files.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-5 py-12 text-center text-sm text-ink-muted"
                >
                  No files found.
                </td>
              </tr>
            ) : (
              files.map((file) => {
                const FileIcon = file.type === "document" ? FileText : ImageIcon;
                return (
                  <tr key={file.id} className="hover:bg-[#fffdfb]">
                    <td className="px-5 py-4 align-middle">
                      <div className="flex items-start gap-3">
                        <FileIcon
                          size={20}
                          strokeWidth={1.8}
                          className="mt-0.5 shrink-0 text-heritage-800"
                        />
                        <div className="space-y-0.5">
                          <p className="font-semibold text-heritage-950">
                            {file.name}
                          </p>
                          <p className="text-xs text-ink-muted">
                            Uploaded by {file.uploadedBy} on {file.uploadedAt}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 align-middle text-heritage-950 whitespace-nowrap">
                      {file.copyright}
                    </td>
                    <td className="px-5 py-4 align-middle">
                      <StatusBadge status={file.status} />
                    </td>
                    <td className="px-5 py-4 align-middle text-right text-xs text-ink-muted whitespace-nowrap">
                      {file.reviewedBy
                        ? `Reviewed by ${file.reviewedBy}`
                        : "Pending review"}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export default ImagesAndDocuments;