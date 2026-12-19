
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Paperclip,
  Share2,
  Copy,
  Mail,
  MessageCircle,
  Check,
} from "lucide-react";
import Container from "../../components/public/layout/Container.jsx";

function AnnouncementDetailSection({
  announcement,
  backTo = "/announcements",
}) {
  const [copied, setCopied] = useState(false);

  const isMemberView = backTo.startsWith("/dashboard/member");

  const backLabel = isMemberView
    ? "Return to Portal"
    : "Back to Announcements";

  const formattedDate = announcement.publishedAt
    ? new Date(announcement.publishedAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  const announcementUrl = window.location.href;

  const shareText = `${announcement.title}\n\n${announcement.summary || ""}\n\nRead more: ${announcementUrl}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(announcementUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch (error) {
      console.error("Copy announcement link error:", error);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: announcement.title,
          text: announcement.summary || "Official MOGSOSA announcement.",
          url: announcementUrl,
        });
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Share announcement error:", error);
        }
      }
    } else {
      handleCopyLink();
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  const emailUrl = `mailto:?subject=${encodeURIComponent(
    announcement.title
  )}&body=${encodeURIComponent(shareText)}`;

  return (
    <section className="bg-ivory-50 py-12 sm:py-16">
      <Container size="wide">
        <div className="mx-auto max-w-4xl space-y-8">
          <Link
            to={backTo}
            className="inline-flex items-center gap-2 text-sm font-semibold text-heritage-800 transition-colors hover:text-heritage-950"
          >
            <ArrowLeft size={16} />
            {backLabel}
          </Link>

          <article className="space-y-7 rounded-2xl border border-ivory-300/80 bg-white p-6 shadow-2xs sm:p-10">
            {/* Announcement Information */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[#fbf1f0] px-3 py-1 text-xs font-semibold capitalize text-heritage-800">
                {announcement.priority || "general"}
              </span>

              <span className="text-sm font-semibold capitalize text-heritage-950">
                {announcement.category?.replaceAll("_", " ") ||
                  "Announcement"}
              </span>

              {formattedDate && (
                <span className="inline-flex items-center gap-1.5 text-sm text-ink-muted">
                  <Calendar size={14} />
                  {formattedDate}
                </span>
              )}
            </div>

            {/* Announcement Content */}
            <div className="space-y-3">
              <h2 className="font-heading text-2xl font-semibold leading-tight text-heritage-950 sm:text-3xl">
                {announcement.title}
              </h2>

              {announcement.summary && (
                <p className="text-base leading-relaxed text-ink-muted sm:text-lg">
                  {announcement.summary}
                </p>
              )}
            </div>

            {announcement.image?.url && (
              <img
                src={announcement.image.url}
                alt={announcement.title}
                className="max-h-[480px] w-full rounded-xl object-cover"
              />
            )}

            <div className="border-t border-ivory-200 pt-7">
              <div className="whitespace-pre-wrap break-words text-sm leading-8 text-ink-muted sm:text-base">
                {announcement.content}
              </div>
            </div>

            {/* Attachments */}
            {announcement.documents?.length > 0 && (
              <div className="space-y-4 border-t border-ivory-200 pt-7">
                <h3 className="font-heading text-lg font-semibold text-heritage-950">
                  Attachments
                </h3>

                <div className="space-y-3">
                  {announcement.documents.map((document, index) => (
                    <a
                      key={document.publicId || document.url || index}
                      href={document.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 rounded-xl border border-ivory-300 p-4 text-sm font-medium text-heritage-800 transition-colors hover:bg-ivory-50"
                    >
                      <Paperclip size={17} />
                      <span className="min-w-0 flex-1 break-all">
                        {document.name || "Download attachment"}
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Sharing Actions */}
            <div className="space-y-4 border-t border-ivory-200 pt-7">
              <div>
                <h3 className="font-heading text-lg font-semibold text-heritage-950">
                  Share this announcement
                </h3>
                <p className="mt-1 text-sm text-ink-muted">
                  Help keep fellow MOGSOSA members informed.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-2 rounded-lg bg-heritage-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-heritage-950"
                >
                  <Share2 size={16} />
                  Share
                </button>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-2 rounded-lg border border-ivory-300 bg-white px-4 py-2.5 text-sm font-semibold text-heritage-800 transition-colors hover:bg-ivory-50"
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  {copied ? "Copied!" : "Copy link"}
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-ivory-300 bg-white px-4 py-2.5 text-sm font-semibold text-heritage-800 transition-colors hover:bg-ivory-50"
                >
                  <MessageCircle size={16} />
                  WhatsApp
                </a>

                <a
                  href={emailUrl}
                  className="inline-flex items-center gap-2 rounded-lg border border-ivory-300 bg-white px-4 py-2.5 text-sm font-semibold text-heritage-800 transition-colors hover:bg-ivory-50"
                >
                  <Mail size={16} />
                  Email
                </a>
              </div>
            </div>
          </article>
        </div>
      </Container>
    </section>
  );
}

export default AnnouncementDetailSection;
