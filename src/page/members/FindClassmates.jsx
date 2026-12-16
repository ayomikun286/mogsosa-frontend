
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Lock,
  MapPin,
  Briefcase,
  LoaderCircle,
} from "lucide-react";

import { getGeneralDirectory } from "../../services/member/directoryService";

const PAGE_SIZE = 20;

function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function formatMember(member) {
  return {
    id: member._id,
    name: `${member.firstName || ""} ${member.lastName || ""}`.trim(),
    alumniId: member.alumniId || "",
    setName: member.yearSet?.name || "",
    yearSetId: member.yearSet?._id || "",
    location: [
      member.stateOrRegion,
      member.country,
    ].filter(Boolean).join(", "),
    country: member.country || "",
    profession: member.profession || "",
    bio: member.bio || "",
  };
}

function FindClassmates({ onSelectMember = null }) {
  const [members, setMembers] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSet, setSelectedSet] = useState("all");
  const [selectedCountry, setSelectedCountry] = useState("all");

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const [totalMembers, setTotalMembers] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const requestSequence = useRef(0);

  // Build filter options from members already received.
  const setOptions = useMemo(() => {
    const uniqueSets = new Map();

    members.forEach((member) => {
      if (member.yearSetId && member.setName) {
        uniqueSets.set(member.yearSetId, member.setName);
      }
    });

    return Array.from(uniqueSets.entries()).map(([id, name]) => ({
      id,
      name,
    })).sort((a, b) => a.name.localeCompare(b.name));
  }, [members]);

  const countryOptions = useMemo(() => {
    return Array.from(
      new Set(members.map((member) => member.country).filter(Boolean))
    ).sort();
  }, [members]);

  // Fetch the first page whenever search or filters change.
  useEffect(() => {
    const requestId = ++requestSequence.current;

    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const result = await getGeneralDirectory({
          page: 1,
          limit: PAGE_SIZE,
          search: searchQuery.trim(),
          country: selectedCountry === "all" ? "" : selectedCountry,
          yearSetId: selectedSet === "all" ? "" : selectedSet,
        });

        if (requestId !== requestSequence.current) return;

        setMembers((result.members || []).map(formatMember));
        setTotalMembers(result.totalMembers || 0);
        setCurrentPage(result.currentPage || 1);
        setHasMore(Boolean(result.hasMore));
      } catch (err) {
        if (requestId !== requestSequence.current) return;

        setMembers([]);
        setTotalMembers(0);
        setHasMore(false);
        setError(err.message || "Unable to load member directory.");
      } finally {
        if (requestId === requestSequence.current) {
          setLoading(false);
        }
      }
    }, searchQuery.trim() ? 350 : 0);

    return () => clearTimeout(timer);
  }, [searchQuery, selectedSet, selectedCountry]);

  // Fetch the next page and append its members.
  const handleLoadMore = async () => {
    if (loadingMore || !hasMore) return;

    const requestId = requestSequence.current;
    const nextPage = currentPage + 1;

    setLoadingMore(true);
    setError("");

    try {
      const result = await getGeneralDirectory({
        page: nextPage,
        limit: PAGE_SIZE,
        search: searchQuery.trim(),
        country: selectedCountry === "all" ? "" : selectedCountry,
        yearSetId: selectedSet === "all" ? "" : selectedSet,
      });

      if (requestId !== requestSequence.current) return;

      setMembers((previous) => [
        ...previous,
        ...(result.members || []).map(formatMember),
      ]);

      setTotalMembers(result.totalMembers || 0);
      setCurrentPage(result.currentPage || nextPage);
      setHasMore(Boolean(result.hasMore));
    } catch (err) {
      if (requestId === requestSequence.current) {
        setError(err.message || "Unable to load more members.");
      }
    } finally {
      if (requestId === requestSequence.current) {
        setLoadingMore(false);
      }
    }
  };

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedSet !== "all" ||
    selectedCountry !== "all";

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedSet("all");
    setSelectedCountry("all");
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="space-y-2 pb-6 border-b border-ivory-200">
        <p className="text-xs font-semibold tracking-[0.14em] uppercase text-heritage-800">
          Member area
        </p>

        <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
          Find classmates
        </h1>

        <p className="text-sm sm:text-base text-ink-muted">
          Verified members who have chosen to be listed. You only see what each
          person shares.
        </p>
      </div>

      {/* Privacy Notice */}
      <div className="rounded-2xl border border-ivory-200 bg-white p-5 shadow-2xs space-y-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-heritage-950">
          <Lock size={20} strokeWidth={1.9} className="text-heritage-800" />
          <span>
            Privacy first.
            <br />
            <span className="font-normal text-ink-muted">
              Phone numbers, email addresses and home addresses are never
              shown. Members choose whether their location and profession
              appear.
            </span>
          </span>
        </div>
      </div>

      {/* Filters */}
      <section
        aria-label="Filter classmates"
        className="rounded-2xl border border-ivory-200 bg-white p-5 sm:p-6 shadow-2xs"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Search */}
          <div className="md:col-span-6 space-y-2">
            <label
              htmlFor="classmate-search"
              className="block text-xs sm:text-sm font-semibold text-heritage-950"
            >
              Name or profession
            </label>

            <div className="relative">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
              />

              <input
                id="classmate-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search members"
                className="w-full rounded-xl border border-ivory-300 bg-white py-2.5 pl-10 pr-4 text-sm text-heritage-950 placeholder:text-ink-muted/70 focus:border-heritage-800 focus:outline-none"
              />
            </div>
          </div>

          {/* Graduating Set */}
          <div className="md:col-span-3 space-y-2">
            <label
              htmlFor="classmate-set"
              className="block text-xs sm:text-sm font-semibold text-heritage-950"
            >
              Graduating set
            </label>

            <select
              id="classmate-set"
              value={selectedSet}
              onChange={(e) => setSelectedSet(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 bg-white px-3.5 py-2.5 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
            >
              <option value="all">All sets</option>

              {setOptions.map((set) => (
                <option key={set.id} value={set.id}>
                  {set.name}
                </option>
              ))}
            </select>
          </div>

          {/* Country */}
          <div className="md:col-span-3 space-y-2">
            <label
              htmlFor="classmate-country"
              className="block text-xs sm:text-sm font-semibold text-heritage-950"
            >
              Country
            </label>

            <select
              id="classmate-country"
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 bg-white px-3.5 py-2.5 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
            >
              <option value="all">All countries</option>

              {countryOptions.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Results Count */}
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-ink-muted">
          {loading
            ? "Searching members..."
            : `${totalMembers} ${totalMembers === 1 ? "member" : "members"} found`}
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs sm:text-sm font-semibold text-heritage-800 hover:underline underline-offset-4 cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-ivory-200 bg-white px-6 py-12 text-sm text-ink-muted">
          <LoaderCircle size={18} className="animate-spin" />
          Loading members...
        </div>
      ) : members.length === 0 ? (
        <div className="rounded-2xl border border-ivory-200 bg-white px-6 py-10 text-center text-sm text-ink-muted shadow-2xs">
          No listed members match your current filters.
        </div>
      ) : (
        <>
          {/* Results Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {members.map((member) => {
              const locationText =
                member.location?.trim() || "Location not shared";

              const professionText =
                member.profession?.trim() || "Profession not shared";

              const cardBody = (
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-red-200/80 bg-[#fdf3f2] text-sm font-semibold text-heritage-800">
                    {getInitials(member.name)}
                  </div>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="space-y-1.5">
                      <h2 className="font-heading text-lg font-semibold leading-snug text-heritage-950 truncate">
                        {member.name}
                      </h2>
                    </div>

                    {member.setName && (
                      <p className="text-sm font-semibold text-heritage-800">
                        {member.setName}
                      </p>
                    )}

                    <div className="space-y-1.5 pt-0.5 text-xs sm:text-sm text-ink-muted">
                      <p className="flex items-center gap-2">
                        <MapPin
                          size={15}
                          strokeWidth={1.8}
                          className="shrink-0 text-ink-muted"
                        />
                        <span className="truncate">{locationText}</span>
                      </p>

                      <p className="flex items-center gap-2">
                        <Briefcase
                          size={15}
                          strokeWidth={1.8}
                          className="shrink-0 text-ink-muted"
                        />
                        <span className="truncate">{professionText}</span>
                      </p>
                    </div>
                  </div>
                </div>
              );

              if (onSelectMember) {
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => onSelectMember(member)}
                    className="rounded-2xl border border-ivory-200/90 bg-white p-5 text-left shadow-2xs transition-colors hover:border-heritage-800/35 hover:bg-[#fffdfb] cursor-pointer"
                  >
                    {cardBody}
                  </button>
                );
              }

              return (
                <article
                  key={member.id}
                  className="rounded-2xl border border-ivory-200/90 bg-white p-5 shadow-2xs"
                >
                  {cardBody}
                </article>
              );
            })}
          </div>

          {/* Load More */}
          {hasMore && (
            <div className="flex justify-center pt-4">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-heritage-800 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-heritage-950 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingMore ? (
                  <>
                    <LoaderCircle size={17} className="animate-spin" />
                    Loading...
                  </>
                ) : (
                  "Load More Members"
                )}
              </button>
            </div>
          )}

          <p className="text-center text-xs text-ink-muted">
            Showing {members.length} of {totalMembers} members
          </p>
        </>
      )}
    </div>
  );
}

export default FindClassmates;
