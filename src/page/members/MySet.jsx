
import React, { useEffect, useRef, useState } from "react";
import {
  User,
  ShieldCheck,
} from "lucide-react";

import { getMyYearSet } from "../../services/member/yearSetService.js";
import SetNoticesAndEventsSection from "../../sections/member/SetNoticesAndEventsSection.jsx";
import SetMembersSection from "../../sections/member/SetMembersSection.jsx";
import { getClassSetDirectory } from "../../services/member/directoryService.js";

const PAGE_SIZE = 20;

function MySet({
  setName = "My graduating set",
  representativeName = "Not yet assigned",
  representativeRole = "Year Set Leader",
  contactNote = "Contact through the association (coming later)",
}) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [totalMembers, setTotalMembers] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const requestSequence = useRef(0);

  const [yearSet, setYearSet] = useState(null);
  const [yearSetLoading, setYearSetLoading] = useState(true);
  const [yearSetError, setYearSetError] = useState("");

  // Fetch Class Set members whenever search changes.
  useEffect(() => {
    const requestId = ++requestSequence.current;

    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getClassSetDirectory({
          page: 1,
          limit: PAGE_SIZE,
          search: searchQuery.trim(),
        });

        if (requestId !== requestSequence.current) return;

        setMembers(data.members || []);
        setTotalMembers(data.totalMembers || 0);
        setCurrentPage(data.currentPage || 1);
        setHasMore(Boolean(data.hasMore));
      } catch (err) {
        if (requestId !== requestSequence.current) return;

        setMembers([]);
        setTotalMembers(0);
        setHasMore(false);
        setError(err.message || "Unable to load set members.");
      } finally {
        if (requestId === requestSequence.current) {
          setLoading(false);
        }
      }
    }, searchQuery.trim() ? 350 : 0);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch the member's Class Set details.
  useEffect(() => {
    const fetchYearSet = async () => {
      try {
        const data = await getMyYearSet();
        setYearSet(data.yearSet);
      } catch (error) {
        setYearSetError(error.message || "Unable to load your Class Set.");
      } finally {
        setYearSetLoading(false);
      }
    };

    fetchYearSet();
  }, []);

  // Load the next 20 members.
  const handleLoadMore = async () => {
    if (loadingMore || !hasMore) return;

    const requestId = requestSequence.current;
    const nextPage = currentPage + 1;

    setLoadingMore(true);
    setError("");

    try {
      const data = await getClassSetDirectory({
        page: nextPage,
        limit: PAGE_SIZE,
        search: searchQuery.trim(),
      });

      if (requestId !== requestSequence.current) return;

      setMembers((previous) => [
        ...previous,
        ...(data.members || []),
      ]);

      setTotalMembers(data.totalMembers || 0);
      setCurrentPage(data.currentPage || nextPage);
      setHasMore(Boolean(data.hasMore));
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

  const listedCount = totalMembers;
  const leaders = yearSet?.leaders || [];

  const leaderNames = leaders.length
    ? leaders
        .map((leader) => `${leader.firstName} ${leader.lastName}`)
        .join(", ")
    : "No Year Set Leader assigned yet";

  return (
    <div className="space-y-10">
      {/* Page Header */}
      <div className="space-y-2 pb-6 border-b border-ivory-200">
        <p className="text-xs font-semibold tracking-[0.14em] uppercase text-heritage-800">
          Member area
        </p>

        <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
          My graduating set
        </h1>

        <p className="text-sm sm:text-base text-ink-muted">
          Your set's representatives, notices and members.
        </p>
      </div>

      {/* Deep Maroon Set Hero Card */}
      <section
        aria-label={yearSet?.name || setName}
        className="rounded-3xl bg-[#340909] p-6 sm:p-9 text-white shadow-2xs"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 min-w-0">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#e6b35a]">
              Your graduating set
            </p>

            <h2 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-white">
              {yearSetLoading
                ? "Loading your Class Set..."
                : yearSet?.name || setName}
            </h2>

            <p className="text-sm text-white/85">
              {loading
                ? "Loading listed members..."
                : `${listedCount} verified members have chosen to be listed.`}
            </p>

            {yearSet?.status && (
              <p className="text-xs text-white/75 capitalize">
                Status: {yearSet.status}
              </p>
            )}
          </div>

          {/* Year Set Leaders */}
          <div className="w-full lg:w-auto lg:min-w-[340px] max-w-md rounded-2xl border border-white/12 bg-white/8 px-5 py-4 space-y-3">
            <p className="text-xs font-semibold text-[#e6b35a]">
              Set representative
            </p>

            <div className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/90">
                <User size={18} strokeWidth={1.8} />
              </span>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">
                  {yearSetLoading
                    ? "Loading leaders..."
                    : leaders.length
                      ? leaderNames
                      : representativeName === "Not yet assigned"
                        ? "No Year Set Leader assigned yet"
                        : representativeName}
                </p>

                <p className="text-xs text-white/75">
                  {representativeRole}
                </p>
              </div>
            </div>

            {contactNote && (
              <p className="flex items-center gap-2 pt-0.5 text-xs text-white/75">
                <ShieldCheck
                  size={14}
                  strokeWidth={1.8}
                  className="shrink-0 text-white/70"
                />
                <span>{contactNote}</span>
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Year Set Error */}
      {yearSetError && (
        <div className="rounded-2xl border border-red-200 bg-white px-5 py-4 text-sm text-red-700">
          {yearSetError}
        </div>
      )}

      <SetNoticesAndEventsSection />

      {/* Class Set Members */}
      <SetMembersSection
        members={members}
        loading={loading}
        loadingMore={loadingMore}
        error={error}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        totalMembers={totalMembers}
        hasMore={hasMore}
        onLoadMore={handleLoadMore}
      />
    </div>
  );
}

export default MySet;
