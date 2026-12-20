
import React, { useEffect, useMemo, useState } from "react";
import {
  Music2,
  Globe2,
  Search,
  ArrowUpRight,
  Users,
  MapPin,
  X,
  Radio,
} from "lucide-react";

import {
  LuFacebook,
  LuInstagram,
  LuYoutube,
  LuLinkedin,
} from "react-icons/lu";

import Container from "../../components/public/layout/Container.jsx";
import HeroReuse from "../../components/public/layout/heroReuse.jsx";
import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx";
import PageTitle from "../../components/public/ui/PageTittle.jsx";

import { getAvailableYearSets } from "../../services/public/yearSetService.js";
import {
  getPublicSocialMediaLinks,
} from "../../services/public/socialMediaService.js";

const PLATFORM_CONFIG = {
  facebook: {
    icon: LuFacebook,
    color: "text-blue-600",
    background: "bg-blue-50",
  },
  instagram: {
    icon: LuInstagram,
    color: "text-pink-600",
    background: "bg-pink-50",
  },
  youtube: {
    icon: LuYoutube,
    color: "text-red-600",
    background: "bg-red-50",
  },
  linkedin: {
    icon: LuLinkedin,
    color: "text-sky-700",
    background: "bg-sky-50",
  },
  tiktok: {
    icon: Music2,
    color: "text-gray-900",
    background: "bg-gray-100",
  },
};

const getPlatformConfig = (platform) => {
  return (
    PLATFORM_CONFIG[platform?.toLowerCase()] || {
      icon: Globe2,
      color: "text-heritage-700",
      background: "bg-heritage-50",
    }
  );
};

const formatPlatform = (platform) => {
  if (!platform) return "Other";

  const value = platform.toLowerCase();

  if (value === "x") return "X";

  return value.charAt(0).toUpperCase() + value.slice(1);
};

// Supports the common response shapes from your public APIs.
const extractYearSets = (response) => {
  if (Array.isArray(response)) return response;

  return (
    response?.yearSets ||
    response?.sets ||
    response?.data?.yearSets ||
    response?.data?.sets ||
    response?.data ||
    []
  );
};

const extractLinks = (response) => {
  if (Array.isArray(response)) return response;

  return response?.links || response?.data?.links || [];
};

const SocialLink = ({ platform, url }) => {
  const config = getPlatformConfig(platform);
  const Icon = config.icon;
  const displayPlatform = formatPlatform(platform);

  return (
    <a
      href={url || undefined}
      target={url ? "_blank" : undefined}
      rel={url ? "noopener noreferrer" : undefined}
      onClick={!url ? (event) => event.preventDefault() : undefined}
      aria-disabled={!url}
      className={`flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-3 transition ${
        url
          ? "hover:border-heritage-300 hover:shadow-sm"
          : "cursor-not-allowed opacity-60"
      }`}
    >
      <span className="flex min-w-0 items-center gap-3">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${config.background} ${config.color}`}
        >
          <Icon size={21} />
        </span>

        <span className="min-w-0">
          <span className="block text-sm font-semibold text-ink">
            {displayPlatform}
          </span>

          <span className="block text-xs text-ink-muted">
            {url ? "Visit official platform" : "Link not available yet"}
          </span>
        </span>
      </span>

      {url ? (
        <ArrowUpRight size={18} className="shrink-0 text-heritage-700" />
      ) : (
        <span className="text-xs text-ink-muted">Pending</span>
      )}
    </a>
  );
};

const SocialMediaDirectory = () => {
  const [search, setSearch] = useState("");
  const [selectedCommunity, setSelectedCommunity] = useState(null);

  const [yearSets, setYearSets] = useState([]);
  const [socialLinks, setSocialLinks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch both public resources.
  useEffect(() => {
    const loadDirectory = async () => {
      try {
        setLoading(true);
        setError("");

        const [yearSetResponse, socialLinkResponse] = await Promise.all([
          getAvailableYearSets(),
          getPublicSocialMediaLinks(),
        ]);

        setYearSets(extractYearSets(yearSetResponse));
        setSocialLinks(extractLinks(socialLinkResponse));
      } catch (err) {
        console.error("Unable to load social media directory:", err);
        setError(err.message || "Unable to load the social media directory.");
      } finally {
        setLoading(false);
      }
    };

    loadDirectory();
  }, []);

  // National Association links.
  const nationalLinks = useMemo(
    () =>
      socialLinks.filter(
        (link) => link.structureType === "national"
      ),
    [socialLinks]
  );

  // State Communities.
  // Links with the same community name are grouped together.
  const stateCommunities = useMemo(() => {
    const stateLinks = socialLinks.filter(
      (link) => link.structureType === "subNational"
    );

    const grouped = new Map();

    stateLinks.forEach((link) => {
      const communityName = link.name?.trim();

      if (!communityName) return;

      if (!grouped.has(communityName)) {
        grouped.set(communityName, {
          id: communityName,
          name: communityName,
          description: `Connect with MOGSOSA members in ${communityName}.`,
          links: [],
        });
      }

      grouped.get(communityName).links.push(link);
    });

    return Array.from(grouped.values());
  }, [socialLinks]);

  // All Class Sets are included, even when they have no approved links.
  const classSetCommunities = useMemo(() => {
    return yearSets
      .map((yearSet) => {
        const links = socialLinks.filter(
          (link) =>
            link.structureType === "yearSet" &&
            String(link.yearSet?._id || link.yearSet) ===
              String(yearSet._id)
        );

        return {
          id: yearSet._id,
          year: yearSet.graduationYear,
          name:
            yearSet.name ||
            `Class of ${yearSet.graduationYear}`,
          links,
        };
      })
      .sort((a, b) => a.year - b.year);
  }, [yearSets, socialLinks]);

  const filteredClassSets = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return classSetCommunities;

    return classSetCommunities.filter((item) =>
      item.name.toLowerCase().includes(value)
    );
  }, [search, classSetCommunities]);

  const filteredStates = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return stateCommunities;

    return stateCommunities.filter((item) =>
      item.name.toLowerCase().includes(value)
    );
  }, [search, stateCommunities]);

  return (
    <>
      <SiteHeader />

      <PageTitle title="Social Media Directory | MOGSOSA" />

      <HeroReuse
        pageTitle="Social Media Directory"
        eyeBrow="Stay Connected"
        description="Find official MOGSOSA social media communities and connect with old students across different generations and locations."
      />

      {/* National Association */}
      <section className="bg-heritage-50 py-16 sm:py-20">
        <Container size="wide">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-heritage-200 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-heritage-800">
              <Globe2 size={15} />
              Official channels
            </span>

            <h2 className="mt-5 font-heading text-3xl font-semibold text-heritage-900 sm:text-4xl">
              National Association
            </h2>

            <p className="mt-3 text-base leading-relaxed text-ink-muted">
              Follow MOGSOSA through its official social media platforms for
              association updates, activities, announcements and stories.
            </p>
          </div>

          <div className="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {nationalLinks.map((item) => (
              <SocialLink
                key={item._id}
                platform={item.platform}
                url={item.url}
              />
            ))}

            {!loading && nationalLinks.length === 0 && (
              <p className="col-span-full py-8 text-center text-sm text-ink-muted">
                Official social media links will appear here once verified.
              </p>
            )}
          </div>
        </Container>
      </section>

      {/* State Communities */}
      <section className="bg-white py-16 sm:py-20">
        <Container size="wide">
          <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-heritage-700">
                Across locations
              </p>

              <h2 className="mt-2 font-heading text-3xl font-semibold text-heritage-900">
                State Communities
              </h2>

              <p className="mt-2 max-w-2xl text-ink-muted">
                Find MOGSOSA communities and connect with members in different
                states.
              </p>
            </div>

            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-heritage-50 px-4 py-2 text-sm font-medium text-heritage-800">
              <MapPin size={16} />
              {stateCommunities.length} communities
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredStates.map((community) => (
              <button
                key={community.id}
                type="button"
                onClick={() => setSelectedCommunity(community)}
                className="group rounded-2xl border border-gray-200 bg-white p-6 text-left transition duration-200 hover:-translate-y-1 hover:border-heritage-300 hover:shadow-lg"
              >
                <div className="flex items-start justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-heritage-50 text-heritage-800">
                    <MapPin size={23} />
                  </span>

                  <ArrowUpRight
                    size={20}
                    className="text-gray-400 transition group-hover:text-heritage-700"
                  />
                </div>

                <h3 className="mt-5 text-xl font-semibold text-heritage-900">
                  {community.name}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {community.description}
                </p>

                <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-heritage-800">
                  Explore community
                  <ArrowUpRight size={16} />
                </div>
              </button>
            ))}
          </div>

          {!loading && filteredStates.length === 0 && (
            <p className="py-8 text-center text-sm text-ink-muted">
              No verified state communities available yet.
            </p>
          )}
        </Container>
      </section>

      {/* Class Set Communities */}
      <section className="bg-heritage-50 py-16 sm:py-20">
        <Container size="wide">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-heritage-800">
              <Users size={15} />
              One school. Many generations.
            </span>

            <h2 className="mt-5 font-heading text-3xl font-semibold text-heritage-900 sm:text-4xl">
              Connect with Your Class Set
            </h2>

            <p className="mt-3 text-ink-muted">
              Find your graduating class and connect with fellow old students
              through their available social media communities.
            </p>
          </div>

          {/* Search */}
          <div className="mx-auto mt-9 max-w-xl">
            <label
              htmlFor="class-set-search"
              className="mb-2 block text-sm font-semibold text-heritage-900"
            >
              Find your Class Set
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-gray-300 bg-white px-4 py-3 shadow-sm transition focus-within:border-heritage-600 focus-within:ring-2 focus-within:ring-heritage-100">
              <Search size={20} className="shrink-0 text-ink-muted" />

              <input
                id="class-set-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by graduating year..."
                className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-gray-400"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="text-ink-muted hover:text-heritage-800"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredClassSets.map((community) => (
              <button
                key={community.id}
                type="button"
                onClick={() => setSelectedCommunity(community)}
                className="group flex items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-5 text-left transition hover:border-heritage-300 hover:shadow-md"
              >
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Graduating class
                  </span>

                  <h3 className="mt-1 text-lg font-bold text-heritage-900">
                    {community.name}
                  </h3>

                  <span className="mt-2 inline-block text-sm font-medium text-heritage-700">
                    View social links
                  </span>
                </div>

                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-heritage-50 text-heritage-800 transition group-hover:bg-heritage-700 group-hover:text-white">
                  <ArrowUpRight size={19} />
                </span>
              </button>
            ))}
          </div>

          {!loading && filteredClassSets.length === 0 && (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
              <Search size={30} className="mx-auto text-ink-muted" />

              <h3 className="mt-3 font-semibold text-heritage-900">
                No Class Set found
              </h3>

              <p className="mt-1 text-sm text-ink-muted">
                Try searching with another graduating year.
              </p>
            </div>
          )}
        </Container>
      </section>

      {/* Loading and error feedback */}
      {loading && (
        <div className="py-6 text-center text-sm text-ink-muted">
          Loading social media directory...
        </div>
      )}

      {error && (
        <div className="mx-auto my-6 max-w-3xl rounded-xl border border-red-200 bg-red-50 p-4 text-center text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Community Details Modal */}
      {selectedCommunity && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedCommunity(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="community-modal-title"
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl"
          >
            <div className="relative overflow-hidden bg-[radial-gradient(120%_95%_at_30%_18%,var(--color-heritage-800)_0%,var(--color-heritage-900)_46%,var(--color-heritage-950)_100%)] px-6 py-8 text-white">
              <button
                type="button"
                onClick={() => setSelectedCommunity(null)}
                aria-label="Close dialog"
                className="absolute right-4 top-4 rounded-full bg-white/10 p-2 transition hover:bg-white/20"
              >
                <X size={19} />
              </button>

              <span className="text-xs font-bold uppercase tracking-widest text-gold-400">
                MOGSOSA Community
              </span>

              <h2
                id="community-modal-title"
                className="mt-3 font-heading text-2xl font-semibold"
              >
                {selectedCommunity.name}
              </h2>

              <p className="mt-2 text-sm text-white/75">
                Connect with this community through its social media platforms.
              </p>
            </div>

            <div className="space-y-4 p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-heritage-900">
                Available social platforms
              </h3>

              {selectedCommunity.links?.length > 0 ? (
                selectedCommunity.links.map((link) => (
                  <SocialLink
                    key={link._id}
                    platform={link.platform}
                    url={link.url}
                  />
                ))
              ) : (
                <div className="rounded-xl bg-heritage-50 p-6 text-center">
                  <Radio
                    size={28}
                    className="mx-auto text-heritage-700"
                  />

                  <p className="mt-3 font-semibold text-heritage-900">
                    No social links available yet
                  </p>

                  <p className="mt-1 text-sm text-ink-muted">
                    Official community links will appear here once verified.
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => setSelectedCommunity(null)}
                className="mt-3 w-full rounded-full border border-gray-300 px-5 py-3 text-sm font-semibold text-heritage-900 transition hover:bg-heritage-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <SiteFooter />
    </>
  );
};

export default SocialMediaDirectory;
