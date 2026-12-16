
import React from "react";
import {
  MapPin,
  Briefcase,
  Search,
  LoaderCircle,
} from "lucide-react";

function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function SetMembersSection({
  title = "Members of your set",
  members = [],
  loading = false,
  loadingMore = false,
  error = "",
  searchQuery = "",
  onSearchChange,
  totalMembers = 0,
  hasMore = false,
  onLoadMore,
  onSelectMember = null,
}) {
  const formattedMembers = members.map((member) => ({
    ...member,
    id: member._id,
    name: `${member.firstName || ""} ${member.lastName || ""}`.trim(),
    setName: member.yearSet?.name || "",
    location: [member.stateOrRegion, member.country]
      .filter(Boolean)
      .join(", "),
  }));

  return (
    <section aria-labelledby="set-members-heading" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h2
          id="set-members-heading"
          className="font-heading text-xl sm:text-2xl font-semibold tracking-tight text-heritage-950"
        >
          {title}
        </h2>

        <p className="text-sm text-ink-muted">
          {totalMembers} {totalMembers === 1 ? "member" : "members"} listed
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-lg">
        <Search
          size={17}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
        />

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange?.(e.target.value)}
          placeholder="Search members by name or profession..."
          className="w-full rounded-xl border border-ivory-300 bg-white py-3 pl-10 pr-4 text-sm text-heritage-950 placeholder:text-ink-muted/70 focus:border-heritage-800 focus:outline-none"
        />
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-ivory-200 bg-white px-6 py-10 text-sm text-ink-muted">
          <LoaderCircle size={18} className="animate-spin" />
          Loading set members...
        </div>
      ) : formattedMembers.length === 0 ? (
        <div className="rounded-2xl border border-ivory-200 bg-white px-6 py-8 text-sm text-ink-muted shadow-2xs">
          No members from this set match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {formattedMembers.map((member) => {
            const locationText =
              member.location?.trim() || "Location not shared";

            const professionText =
              member.profession?.trim() || "Profession not shared";

            const cardContent = (
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-red-200/80 bg-[#fdf3f2] text-sm font-semibold text-heritage-800">
                  {getInitials(member.name)}
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <h3 className="font-heading text-lg font-semibold leading-snug text-heritage-950 truncate">
                    {member.name}
                  </h3>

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
                  {cardContent}
                </button>
              );
            }

            return (
              <article
                key={member.id}
                className="rounded-2xl border border-ivory-200/90 bg-white p-5 shadow-2xs"
              >
                {cardContent}
              </article>
            );
          })}
        </div>
      )}

      {/* Load More */}
      {!loading && hasMore && (
        <div className="flex justify-center pt-3">
          <button
            type="button"
            onClick={onLoadMore}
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

      {!loading && formattedMembers.length > 0 && (
        <p className="text-center text-xs text-ink-muted">
          Showing {formattedMembers.length} of {totalMembers} members
        </p>
      )}
    </section>
  );
}

export default SetMembersSection;
