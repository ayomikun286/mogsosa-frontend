
import React, { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx";
import AnnouncementDetailHero from "../../components/public/layout/AnnouncementDetailHero.jsx";
import PageTitle from "../../components/public/ui/PageTittle.jsx";
import AnnouncementDetailSection from "../../sections/public/AnnouncementDetailSection.jsx";
import { getPublicAnnouncementBySlug } from "../../services/Announcement/announcementService.js";

function AnnouncementDetails() {
    const { slug } = useParams();
    const location = useLocation();

    const isMemberView = location.state?.source === "member";

    const backTo = isMemberView
        ? location.state?.from || "/dashboard/member/announcements"
        : "/announcements";

    const backLabel = isMemberView
        ? "Return to Portal"
        : "Back to Announcements";

    const [announcement, setAnnouncement] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });

        const fetchAnnouncement = async () => {
            try {
                setLoading(true);
                setError("");
                setAnnouncement(null);

                const response = await getPublicAnnouncementBySlug(slug);

                setAnnouncement(response.announcement);
            } catch (error) {
                console.error("Fetch announcement details error:", error);
                setError(error.message || "Unable to load announcement.");
            } finally {
                setLoading(false);
            }
        };

        fetchAnnouncement();
    }, [slug]);

    return (
        <div className="min-h-screen flex flex-col bg-ivory-50">
            <PageTitle
                title={
                    announcement
                        ? `${announcement.title} | MOGSOSA`
                        : "Announcement Details | MOGSOSA"
                }
            />

            <SiteHeader />

            {loading ? (
                <main className="flex-1 grid place-items-center px-4 py-24">
                    <p className="text-sm text-ink-muted">
                        Loading announcement...
                    </p>
                </main>
            ) : error || !announcement ? (
                <main className="flex-1 grid place-items-center px-4 py-24">
                    <div className="max-w-md text-center space-y-3">
                        <h1 className="font-heading text-2xl font-semibold text-heritage-950">
                            Announcement not found
                        </h1>

                        <p className="text-sm text-ink-muted">
                            {error ||
                                "This announcement may have been removed or is no longer available."}
                        </p>

                        <Link
                            to={backTo}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-heritage-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-heritage-950 transition-colors"
                        >
                            <ArrowLeft size={16} />
                            {backLabel}
                        </Link>
                    </div>
                </main>
            ) : (
                <>
                    {/* Context-aware return navigation */}
                    <div className="mx-auto w-full max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
                        <Link
                            to={backTo}
                            className="inline-flex items-center gap-2 text-sm font-semibold text-heritage-800 hover:text-heritage-950 transition-colors"
                        >
                            <ArrowLeft size={17} />
                            {backLabel}
                        </Link>
                    </div>

                    <AnnouncementDetailHero
                        breadcrumbs={[
                            { label: "Home", to: "/" },
                            {
                                label: isMemberView
                                    ? "Member Announcements"
                                    : "Announcements",
                                to: backTo,
                            },
                            { label: announcement.title, to: null },
                        ]}
                        title={announcement.title}
                        description={
                            announcement.summary ||
                            "Official communication from MOGSOSA."
                        }
                        priority={announcement.priority}
                        category={announcement.category}
                        publishedAt={announcement.publishedAt}
                    />

                    <main className="flex-1">
                        <AnnouncementDetailSection
                            announcement={announcement}
                            backTo={backTo}
                        />
                    </main>
                </>
            )}

            <SiteFooter />
        </div>
    );
}

export default AnnouncementDetails;
