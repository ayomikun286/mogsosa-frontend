import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Clock, Share2, Check } from "lucide-react";
import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx";
import NewsDetailHero from "../../components/public/layout/NewsDetailHero.jsx";
import Container from "../../components/public/layout/Container.jsx";
import { NEWS_ARTICLES } from "../../data/newsData.js";
import PageTitle from "../../components/public/ui/PageTittle.jsx";

function NewsDetailPage({ articles = NEWS_ARTICLES }) {
    const { slug } = useParams();
    const [copied, setCopied] = useState(false);

    const article =
        articles.find((item) => item.slug === slug) || articles[0];

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
        setCopied(false);
    }, [slug]);

    const handleShare = async () => {
        const shareUrl = window.location.href;
        try {
            if (navigator.share) {
                await navigator.share({
                    title: article.title,
                    text: article.summary,
                    url: shareUrl,
                });
            } else if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(shareUrl);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            }
        } catch {
            // Ignore cancellation
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-ivory-50">
            <PageTitle title={"News and Stories | MOGSOSA"} />

            <SiteHeader />

            <NewsDetailHero
                breadcrumbs={[
                    { label: "Home", to: "/" },
                    { label: "School News", to: "/news" },
                    { label: article.title, to: null },
                ]}
                eyebrow={article.categoryLabel.toUpperCase()}
                title={article.title}
                description={article.summary}
                publishedDate={article.date}
                author={article.author || "Demo PRO"}
                readTime={article.readTime}
                isDemo={article.isDemo}
            />

            <main className="flex-1 py-12 lg:px-12 sm:py-16">
                <Container size="narrow">
                    <article className="rounded-2xl border border-ivory-300/80 bg-white p-6 sm:p-10 shadow-2xs space-y-6">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ivory-200 pb-4 text-xs sm:text-sm text-ink-muted">
                            <span className="font-semibold text-heritage-800">
                                {article.categoryLabel} · {article.date}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <Clock size={14} strokeWidth={1.9} />
                                <span>{article.readTime}</span>
                            </span>
                        </div>

                        <div className="space-y-4 text-sm sm:text-base leading-relaxed text-heritage-950/90">
                            {article.body?.map((paragraph, index) => (
                                <p key={index}>{paragraph}</p>
                            ))}
                        </div>

                        <div className="border-t border-ivory-200 pt-6 flex items-center justify-between gap-4">
                            <Link
                                to="/news"
                                className="inline-flex items-center gap-2 text-sm font-semibold text-heritage-950 hover:text-heritage-800"
                            >
                                <ArrowLeft size={16} strokeWidth={2} />
                                <span>All news</span>
                            </Link>

                            <button
                                type="button"
                                onClick={handleShare}
                                className="inline-flex items-center gap-2 rounded-xl border border-ivory-300 bg-white px-4 py-2 text-sm font-semibold text-heritage-950 shadow-2xs hover:bg-ivory-100 cursor-pointer"
                            >
                                {copied ? (
                                    <>
                                        <Check size={15} className="text-emerald-700" />
                                        <span>Copied</span>
                                    </>
                                ) : (
                                    <>
                                        <Share2 size={15} />
                                        <span>Share</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </article>
                </Container>
            </main>

            <SiteFooter />
        </div>
    );
}

export default NewsDetailPage;