import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Newspaper,
  School,
  Archive,
  Calendar,
  FlaskConical,
  Clock,
} from "lucide-react";
import Container from "../../components/public/layout/Container.jsx";
import { NEWS_CATEGORIES, NEWS_ARTICLES } from "../../data/newsData.js";

function CategoryBannerIcon({ categoryId, theme }) {
  const iconColor = theme === "heritage" ? "text-amber-300" : "text-heritage-800";

  if (categoryId === "school-development") {
    return <School size={21} strokeWidth={1.9} className={iconColor} />;
  }
  if (categoryId === "heritage-and-history") {
    return <Archive size={21} strokeWidth={1.9} className={iconColor} />;
  }
  if (categoryId === "meetings-and-events") {
    return <Calendar size={21} strokeWidth={1.9} className={iconColor} />;
  }
  return <Newspaper size={21} strokeWidth={1.9} className={iconColor} />;
}

function getBannerStyles(theme) {
  if (theme === "heritage") {
    return {
      wrapperClass: "bg-[#2b0909]",
      stripeStyle: {
        backgroundImage:
          "repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.04) 0px, rgba(255, 255, 255, 0.04) 2px, transparent 2px, transparent 14px)",
      },
      circleClass: "bg-[#e3ddd4]",
      labelClass: "text-amber-300",
    };
  }

  if (theme === "sand") {
    return {
      wrapperClass: "bg-[#f3ece0]",
      stripeStyle: {
        backgroundImage:
          "repeating-linear-gradient(135deg, rgba(122, 21, 21, 0.06) 0px, rgba(122, 21, 21, 0.06) 2px, transparent 2px, transparent 14px)",
      },
      circleClass: "bg-white border border-ivory-300/80 shadow-2xs",
      labelClass: "text-heritage-800",
    };
  }

  // Default soft rose diagonal stripe
  return {
    wrapperClass: "bg-[#f8f0ef]",
    stripeStyle: {
      backgroundImage:
        "repeating-linear-gradient(135deg, rgba(122, 21, 21, 0.06) 0px, rgba(122, 21, 21, 0.06) 2px, transparent 2px, transparent 14px)",
    },
    circleClass: "bg-white border border-rose-200/70 shadow-2xs",
    labelClass: "text-heritage-800",
  };
}

function NewsSection({
  articles = NEWS_ARTICLES,
  categories = NEWS_CATEGORIES,
  onSelectArticle = null,
}) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredArticles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return articles.filter((article) => {
      const matchesCategory =
        selectedCategory === "all" || article.categoryId === selectedCategory;

      const matchesSearch =
        !query ||
        article.title.toLowerCase().includes(query) ||
        article.summary.toLowerCase().includes(query) ||
        article.categoryLabel.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [articles, selectedCategory, searchQuery]);

  return (
    <section className="py-12 lg:px-12 sm:py-16 bg-ivory-50">
      <Container size="wide">
        <div className="space-y-8 sm:space-y-10">
          {/* Top Filter Bar: Category Pills on Left + Search Input on Right */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div
              role="group"
              aria-label="Filter news by category"
              className="flex flex-wrap items-center gap-2 sm:gap-2.5"
            >
              {categories.map((category) => {
                const isSelected = selectedCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setSelectedCategory(category.id)}
                    aria-pressed={isSelected}
                    className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-heritage-800 text-white shadow-2xs"
                        : "border border-ivory-300 bg-white text-heritage-950 hover:bg-ivory-100"
                    }`}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-72 shrink-0">
              <Search
                size={16}
                strokeWidth={2}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search news"
                aria-label="Search news"
                className="w-full rounded-xl border border-ivory-300 bg-white py-2.5 pl-10 pr-4 text-sm text-heritage-950 placeholder:text-ink-muted/75 focus:border-heritage-800 focus:outline-none"
              />
            </div>
          </div>

          {/* 3-Column Clickable News Cards Grid */}
          {filteredArticles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredArticles.map((article) => {
                const bannerStyles = getBannerStyles(article.bannerTheme);
                const cardClasses =
                  "group flex flex-col overflow-hidden rounded-2xl border border-ivory-300/80 bg-white shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-heritage-800/35 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-heritage-800";

                const cardContent = (
                  <>
                    {/* Top Diagonal-Striped Category Header */}
                    {article.image ? (
                      <div className="h-52 sm:h-56 w-full overflow-hidden bg-ivory-100">
                        <img
                          src={article.image}
                          alt={article.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-103"
                        />
                      </div>
                    ) : (
                      <div
                        className={`flex h-52 sm:h-56 w-full flex-col items-center justify-center gap-3 px-4 text-center ${bannerStyles.wrapperClass}`}
                        style={bannerStyles.stripeStyle}
                      >
                        <div
                          className={`flex h-13 w-13 items-center justify-center rounded-full ${bannerStyles.circleClass}`}
                        >
                          <CategoryBannerIcon
                            categoryId={article.categoryId}
                            theme={article.bannerTheme}
                          />
                        </div>

                        <p
                          className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${bannerStyles.labelClass}`}
                        >
                          {article.bannerLabel || article.categoryLabel}
                        </p>
                      </div>
                    )}

                    {/* Card Body */}
                    <div className="flex flex-1 flex-col justify-between p-6 space-y-5">
                      <div className="space-y-3">
                        {/* Category · Date · Demo Pill */}
                        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                          <span className="font-semibold text-heritage-800">
                            {article.categoryLabel}
                          </span>
                          <span className="text-ink-muted/60">·</span>
                          <span className="text-ink-muted">{article.date}</span>

                          {article.isDemo && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-800">
                              <FlaskConical size={11} strokeWidth={2} />
                              <span>Demo</span>
                            </span>
                          )}
                        </div>

                        {/* Story Title */}
                        <h3 className="font-heading text-xl font-semibold text-heritage-950 leading-snug transition-colors group-hover:text-heritage-800">
                          {article.title}
                        </h3>

                        {/* Excerpt */}
                        <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                          {article.summary}
                        </p>
                      </div>

                      {/* Footer Read Time */}
                      <div className="flex items-center gap-1.5 pt-1 text-xs sm:text-sm text-ink-muted">
                        <Clock size={14} strokeWidth={1.9} />
                        <span>{article.readTime}</span>
                      </div>
                    </div>
                  </>
                );

                if (onSelectArticle) {
                  return (
                    <button
                      key={article.id}
                      type="button"
                      onClick={() => onSelectArticle(article)}
                      className={`${cardClasses} text-left cursor-pointer`}
                    >
                      {cardContent}
                    </button>
                  );
                }

                return (
                  <Link
                    key={article.id}
                    to={article.to || `/news/${article.slug}`}
                    className={cardClasses}
                  >
                    {cardContent}
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-ivory-300 bg-white p-10 text-center space-y-2">
              <p className="font-heading text-lg font-semibold text-heritage-950">
                No news stories match your filter
              </p>
              <p className="text-sm text-ink-muted">
                Try clearing your search or selecting All stories.
              </p>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}

export default NewsSection;