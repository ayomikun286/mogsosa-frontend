import { useMemo, useState } from "react";
import {
  Search,
  Megaphone,
  Circle,
  AlertTriangle,
  XCircle,
  FlaskConical,
  Link2,
  MessageCircle,
  Mail,
  Share2,
  Check,
} from "lucide-react";
import Container from "../../components/public/layout/Container.jsx";
import {
  ANNOUNCEMENT_CATEGORIES,
  ANNOUNCEMENT_PRIORITIES,
  ANNOUNCEMENTS_LIST,
} from "../../data/announcementsData.js";

const PREVIEW_CHAR_LIMIT = 270;

function getTruncatedPreview(text = "", limit = PREVIEW_CHAR_LIMIT) {
  if (text.length <= limit) {
    return { text, isTruncated: false };
  }
  const sliced = text.slice(0, limit);
  const lastSpace = sliced.lastIndexOf(" ");
  const cleanCut = lastSpace > 0 ? sliced.slice(0, lastSpace) : sliced;
  return { text: `${cleanCut}...`, isTruncated: true };
}

function PriorityBadge({ priority, label }) {
  if (priority === "urgent") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-[#fbf1f0] px-3 py-0.5 text-xs font-semibold text-heritage-800">
        <XCircle size={12} strokeWidth={2} />
        <span>{label}</span>
      </span>
    );
  }

  if (priority === "important") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-[#fbf1f0] px-3 py-0.5 text-xs font-semibold text-heritage-800">
        <AlertTriangle size={12} strokeWidth={2} />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-100 px-3 py-0.5 text-xs font-semibold text-stone-700">
      <Circle size={10} strokeWidth={2} />
      <span>{label}</span>
    </span>
  );
}

function AnnouncementsSection({
  announcements = ANNOUNCEMENTS_LIST,
  categories = ANNOUNCEMENT_CATEGORIES,
  priorities = ANNOUNCEMENT_PRIORITIES,
  previewLimit = PREVIEW_CHAR_LIMIT,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedPriority, setSelectedPriority] = useState("all");
  const [expandedIds, setExpandedIds] = useState({});
  const [copiedId, setCopiedId] = useState(null);

  const filteredAnnouncements = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return announcements.filter((item) => {
      const matchesCategory =
        selectedCategory === "all" || item.categoryId === selectedCategory;

      const matchesPriority =
        selectedPriority === "all" || item.priority === selectedPriority;

      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.content.toLowerCase().includes(query) ||
        item.categoryLabel.toLowerCase().includes(query);

      return matchesCategory && matchesPriority && matchesSearch;
    });
  }, [announcements, searchQuery, selectedCategory, selectedPriority]);

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const getAnnouncementUrl = (item) => {
    if (typeof window === "undefined") {
      return `https://mogsosa.org/announcements#${item.id}`;
    }
    const baseUrl = window.location.href.split("#")[0];
    return `${baseUrl}#${item.id}`;
  };

  const handleCopyLink = async (item) => {
    const url = getAnnouncementUrl(item);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setCopiedId(item.id);
        setTimeout(() => setCopiedId(null), 2000);
      }
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleNativeShare = async (item) => {
    const url = getAnnouncementUrl(item);
    try {
      if (navigator.share) {
        await navigator.share({
          title: item.title,
          text: item.content,
          url,
        });
      } else {
        await handleCopyLink(item);
      }
    } catch {
      // Ignore user cancellation
    }
  };

  const countLabel =
    filteredAnnouncements.length === 1
      ? "1 announcement"
      : `${filteredAnnouncements.length} announcements`;

  return (
    <section className="py-12 lg:px-12 sm:py-16 bg-ivory-50">
      <Container size="wide">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Sidebar (3 cols): Search, Category & Priority Filters */}
          <aside className="lg:col-span-3 space-y-6">
            {/* Search Box */}
            <div className="relative">
              <Search
                size={16}
                strokeWidth={2}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search announcements"
                aria-label="Search announcements"
                className="w-full rounded-xl border border-ivory-300 bg-white py-2.5 pl-10 pr-4 text-sm text-heritage-950 placeholder:text-ink-muted/75 focus:border-heritage-800 focus:outline-none"
              />
            </div>

            {/* Category Filter Group */}
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-heritage-950">
                Category
              </h2>
              <div
                role="group"
                aria-label="Filter announcements by category"
                className="flex flex-wrap lg:flex-col items-start gap-2.5"
              >
                {categories.map((cat) => {
                  const isActive = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      aria-pressed={isActive}
                      className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                        isActive
                          ? "bg-heritage-800 text-white ring-2 ring-heritage-800 ring-offset-2 ring-offset-ivory-50"
                          : "border border-ivory-300 bg-white text-heritage-950 hover:bg-ivory-100"
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Priority Filter Group */}
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-heritage-950">
                Priority
              </h2>
              <div
                role="group"
                aria-label="Filter announcements by priority"
                className="flex flex-wrap lg:flex-col items-start gap-2.5"
              >
                {priorities.map((prio) => {
                  const isActive = selectedPriority === prio.id;
                  return (
                    <button
                      key={prio.id}
                      type="button"
                      onClick={() => setSelectedPriority(prio.id)}
                      aria-pressed={isActive}
                      className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                        isActive
                          ? "bg-heritage-800 text-white ring-2 ring-heritage-800 ring-offset-2 ring-offset-ivory-50"
                          : "border border-ivory-300 bg-white text-heritage-950 hover:bg-ivory-100"
                      }`}
                    >
                      {prio.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Right Feed (9 cols): Count + Stacked Announcement Cards */}
          <div className="lg:col-span-9 space-y-5">
            <p className="text-xs sm:text-sm text-ink-muted">{countLabel}</p>

            {filteredAnnouncements.length > 0 ? (
              <div className="space-y-5">
                {filteredAnnouncements.map((item) => {
                  const isHighlighted =
                    item.priority === "important" || item.priority === "urgent";
                  const isExpanded = Boolean(expandedIds[item.id]);
                  const { text: previewText, isTruncated } =
                    getTruncatedPreview(item.content, previewLimit);

                  const shareUrl = getAnnouncementUrl(item);
                  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
                    `${item.title}\n${shareUrl}`
                  )}`;
                  const emailHref = `mailto:?subject=${encodeURIComponent(
                    item.title
                  )}&body=${encodeURIComponent(`${item.content}\n\n${shareUrl}`)}`;

                  return (
                    <article
                      id={item.id}
                      key={item.id}
                      className={`rounded-2xl border border-ivory-300/80 bg-white p-6 sm:p-7 shadow-2xs flex items-start gap-4 sm:gap-5 ${
                        isHighlighted
                          ? "border-l-4 border-l-heritage-800"
                          : ""
                      }`}
                    >
                      {/* Left Circular Megaphone Icon */}
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#fbf1f0] text-heritage-800">
                        <Megaphone size={18} strokeWidth={1.9} />
                      </div>

                      {/* Right Content Column */}
                      <div className="min-w-0 flex-1 space-y-3">
                        {/* Priority · Category · Date · Demo Row */}
                        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                          <PriorityBadge
                            priority={item.priority}
                            label={item.priorityLabel}
                          />

                          <span className="font-semibold text-heritage-950">
                            {item.categoryLabel}
                          </span>

                          <span className="text-ink-muted/60">·</span>

                          <span className="text-ink-muted">{item.date}</span>

                          {item.isDemo && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-800">
                              <FlaskConical size={11} strokeWidth={2} />
                              <span>Demo</span>
                            </span>
                          )}
                        </div>

                        {/* Announcement Title */}
                        <h3 className="font-heading text-xl sm:text-2xl font-semibold text-heritage-950 leading-snug">
                          {item.title}
                        </h3>

                        {/* Announcement Content (Truncated or Full) */}
                        <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                          {isExpanded || !isTruncated
                            ? item.content
                            : previewText}
                        </p>

                        {/* Inline "Read the full announcement" / "Show less" Toggle */}
                        {isTruncated && (
                          <div className="pt-0.5">
                            <button
                              type="button"
                              onClick={() => toggleExpand(item.id)}
                              aria-expanded={isExpanded}
                              className={`text-sm font-semibold text-heritage-800 transition-colors hover:text-heritage-950 cursor-pointer ${
                                isExpanded
                                  ? "no-underline"
                                  : "underline underline-offset-4"
                              }`}
                            >
                              {isExpanded
                                ? "Show less"
                                : "Read the full announcement"}
                            </button>
                          </div>
                        )}

                        {/* Bottom Share Toolbar */}
                        <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-1 text-xs sm:text-sm font-semibold text-heritage-950">
                          <button
                            type="button"
                            onClick={() => handleCopyLink(item)}
                            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors hover:bg-ivory-100 hover:text-heritage-800 cursor-pointer"
                          >
                            {copiedId === item.id ? (
                              <>
                                <Check
                                  size={14}
                                  strokeWidth={2}
                                  className="text-emerald-700"
                                />
                                <span className="text-emerald-800">Copied</span>
                              </>
                            ) : (
                              <>
                                <Link2 size={14} strokeWidth={2} />
                                <span>Copy link</span>
                              </>
                            )}
                          </button>

                          <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors hover:bg-[#f2ede2] hover:text-heritage-800"
                          >
                            <MessageCircle size={14} strokeWidth={2} />
                            <span>WhatsApp</span>
                          </a>

                          <a
                            href={emailHref}
                            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors hover:bg-ivory-100 hover:text-heritage-800"
                          >
                            <Mail size={14} strokeWidth={2} />
                            <span>Email</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => handleNativeShare(item)}
                            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors hover:bg-ivory-100 hover:text-heritage-800 cursor-pointer"
                          >
                            <Share2 size={14} strokeWidth={2} />
                            <span>Share</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-ivory-300 bg-white p-10 text-center space-y-2">
                <p className="font-heading text-lg font-semibold text-heritage-950">
                  No announcements match your filters
                </p>
                <p className="text-sm text-ink-muted">
                  Try clearing your search or selecting All under Category and
                  Priority.
                </p>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}

export default AnnouncementsSection;