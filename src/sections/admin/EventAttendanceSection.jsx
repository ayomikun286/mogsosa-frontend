
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    Users,
    Search,
    CheckCircle2,
    XCircle,
    Clock,
    ChevronLeft,
    ChevronRight,
    LoaderCircle,
    ClipboardCheck,
    RefreshCw,
} from "lucide-react";

import { useActionFeedback } from "../../components/shared/useActionFeedback.js";
import {
    getEventRegistrations,
    markEventAttendance,
} from "../../services/admin/eventService.js";

const PAGE_LIMIT = 20;

const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-NG", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

const getMemberName = (member) => {
    if (!member) return "Unknown member";

    return [
        member.firstName,
        member.lastName,
        member.otherNames,
    ]
        .filter(Boolean)
        .join(" ");
};

const attendanceStyles = {
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    attended: "bg-green-50 text-green-700 border-green-200",
    no_show: "bg-red-50 text-red-700 border-red-200",
};

const attendanceLabels = {
    pending: "Not marked",
    attended: "Attended",
    no_show: "No-show",
};

const EventAttendanceSection = ({ event, user }) => {
    const roles = Array.isArray(user?.roles) ? user.roles : [];

    const canViewAttendance = roles.some((role) =>
        ["pro", "executive", "yearSetLeader"].includes(role)
    );

    const { showSuccess, showError } = useActionFeedback();
    const [registrations, setRegistrations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);


    const [search, setSearch] = useState("");
    const [registrationStatus, setRegistrationStatus] = useState("registered");
    const [attendanceStatus, setAttendanceStatus] = useState("all");

    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    const loadRegistrations = useCallback(async (showRefresh = false) => {
        if (!event?._id) return;

        try {
            if (showRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

          

            const filters = {
                page,
                limit: PAGE_LIMIT,
            };

            if (registrationStatus !== "all") {
                filters.status = registrationStatus;
            }

            if (attendanceStatus !== "all") {
                filters.attendanceStatus = attendanceStatus;
            }

            const response = await getEventRegistrations(
                event._id,
                filters
            );

            setRegistrations(response.registrations || []);
            setTotal(response.total || 0);
            setTotalPages(response.totalPages || 1);
        } catch (err) {
            showError(
                "Event Attendance",
                err.message || "Failed to load event registrations."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [
        event?._id,
        page,
        registrationStatus,
        attendanceStatus,
    ]);

    useEffect(() => {
        loadRegistrations();
    }, [loadRegistrations]);

    const filteredRegistrations = useMemo(() => {
        const value = search.trim().toLowerCase();

        if (!value) return registrations;

        return registrations.filter((registration) => {
            const member = registration.member;

            const searchable = [
                getMemberName(member),
                member?.alumniId,
                member?.email,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return searchable.includes(value);
        });
    }, [registrations, search]);

    const handleFilterChange = (setter, value) => {
        setter(value);
        setPage(1);
       
    };

  const handleMarkAttendance = async (registrationId, status) => {
    try {
        setUpdatingId(registrationId);

        await markEventAttendance(
            event._id,
            registrationId,
            {
                attendanceStatus: status,
                attendanceNote: "",
            }
        );

        showSuccess(
            "Event Attendance",
            status === "attended"
                ? "Attendance marked successfully."
                : "Member marked as a no-show."
        );

        await loadRegistrations(true);
    } catch (err) {
        showError(
            "Event Attendance",
            err.message || "Failed to update attendance."
        );
    } finally {
        setUpdatingId(null);
    }
};

    if (!canViewAttendance) return null;

    return (
        <section className="mt-8 rounded-2xl border border-[#e8e1d6] bg-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-[#eee8df] p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <ClipboardCheck
                            size={20}
                            className="text-[#8e1b1b]"
                        />

                        <h2 className="text-lg font-semibold text-[#29231f]">
                            Attendance Management
                        </h2>
                    </div>

                    <p className="mt-1 text-sm text-gray-500">
                        View registered members and record their attendance.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => loadRegistrations(true)}
                    disabled={refreshing || loading}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#e8e1d6] px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <RefreshCw
                        size={15}
                        className={refreshing ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            <div className="p-5">
        

                <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-3">
                    <div className="rounded-xl border border-[#eee8df] bg-[#fcfaf7] p-4">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Users size={16} />
                            Total records
                        </div>

                        <p className="mt-2 text-2xl font-bold text-[#29231f]">
                            {total}
                        </p>
                    </div>

                    <div className="rounded-xl border border-[#eee8df] bg-[#fcfaf7] p-4">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <CheckCircle2 size={16} />
                            Attended
                        </div>

                        <p className="mt-2 text-2xl font-bold text-green-700">
                            {registrations.filter(
                                (item) =>
                                    item.attendanceStatus === "attended"
                            ).length}
                        </p>
                        <p className="text-xs text-gray-400">
                            On this page
                        </p>
                    </div>

                    <div className="rounded-xl border border-[#eee8df] bg-[#fcfaf7] p-4">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Clock size={16} />
                            Not marked
                        </div>

                        <p className="mt-2 text-2xl font-bold text-amber-600">
                            {registrations.filter(
                                (item) =>
                                    item.attendanceStatus === "pending"
                            ).length}
                        </p>
                        <p className="text-xs text-gray-400">
                            On this page
                        </p>
                    </div>
                </div>

                <div className="mb-5 flex flex-col gap-3 lg:flex-row">
                    <div className="relative flex-1">
                        <Search
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search name, alumni ID or email..."
                            className="w-full rounded-lg border border-[#e8e1d6] py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#8e1b1b]"
                        />
                    </div>

                    <select
                        value={registrationStatus}
                        onChange={(e) =>
                            handleFilterChange(
                                setRegistrationStatus,
                                e.target.value
                            )
                        }
                        className="rounded-lg border border-[#e8e1d6] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#8e1b1b]"
                    >
                        <option value="registered">
                            Active registrations
                        </option>
                        <option value="cancelled">
                            Cancelled registrations
                        </option>
                        <option value="all">
                            All registrations
                        </option>
                    </select>

                    <select
                        value={attendanceStatus}
                        onChange={(e) =>
                            handleFilterChange(
                                setAttendanceStatus,
                                e.target.value
                            )
                        }
                        className="rounded-lg border border-[#e8e1d6] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#8e1b1b]"
                    >
                        <option value="all">All attendance</option>
                        <option value="pending">Not marked</option>
                        <option value="attended">Attended</option>
                        <option value="no_show">No-show</option>
                    </select>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center gap-2 py-14 text-sm text-gray-500">
                        <LoaderCircle
                            size={20}
                            className="animate-spin"
                        />
                        Loading registrations...
                    </div>
                ) : filteredRegistrations.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#e8e1d6] py-12 text-center">
                        <Users
                            size={30}
                            className="mx-auto mb-3 text-gray-300"
                        />

                        <p className="font-medium text-gray-700">
                            No registrations found
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                            Try changing your filters or search.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] text-left">
                            <thead>
                                <tr className="border-b border-[#eee8df] text-xs uppercase tracking-wide text-gray-500">
                                    <th className="px-3 py-3 font-semibold">
                                        Member
                                    </th>

                                    <th className="px-3 py-3 font-semibold">
                                        Alumni ID
                                    </th>

                                    <th className="px-3 py-3 font-semibold">
                                        Registered
                                    </th>

                                    <th className="px-3 py-3 font-semibold">
                                        Attendance
                                    </th>

                                    <th className="px-3 py-3 text-right font-semibold">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredRegistrations.map((registration) => {
                                    const member = registration.member;
                                    const isUpdating =
                                        updatingId === registration._id;

                                    const isActive =
                                        registration.status === "registered";

                                    return (
                                        <tr
                                            key={registration._id}
                                            className="border-b border-[#f1ece5] last:border-0"
                                        >
                                            <td className="px-3 py-4">
                                                <p className="font-medium text-[#29231f]">
                                                    {getMemberName(member)}
                                                </p>

                                                <p className="mt-1 text-xs text-gray-500">
                                                    {member?.email || "No email"}
                                                </p>
                                            </td>

                                            <td className="px-3 py-4 text-sm text-gray-600">
                                                {member?.alumniId || "—"}
                                            </td>

                                            <td className="px-3 py-4 text-sm text-gray-600">
                                                {formatDate(
                                                    registration.registeredAt
                                                )}
                                            </td>

                                            <td className="px-3 py-4">
                                                <span
                                                    className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${attendanceStyles[
                                                        registration.attendanceStatus
                                                        ] ||
                                                        attendanceStyles.pending
                                                        }`}
                                                >
                                                    {attendanceLabels[
                                                        registration.attendanceStatus
                                                    ] || "Unknown"}
                                                </span>

                                                {!isActive && (
                                                    <p className="mt-1 text-xs text-red-500">
                                                        Registration cancelled
                                                    </p>
                                                )}
                                            </td>

                                            <td className="px-3 py-4">
                                                {isActive ? (
                                                    <div className="flex justify-end gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleMarkAttendance(
                                                                    registration._id,
                                                                    "attended"
                                                                )
                                                            }
                                                            disabled={isUpdating}
                                                            title="Mark attended"
                                                            className="inline-flex items-center gap-1.5 rounded-lg border border-green-200 px-3 py-2 text-xs font-medium text-green-700 transition hover:bg-green-50 disabled:opacity-50"
                                                        >
                                                            {isUpdating ? (
                                                                <LoaderCircle
                                                                    size={14}
                                                                    className="animate-spin"
                                                                />
                                                            ) : (
                                                                <CheckCircle2
                                                                    size={14}
                                                                />
                                                            )}
                                                            {/* Attended */}
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleMarkAttendance(
                                                                    registration._id,
                                                                    "no_show"
                                                                )
                                                            }
                                                            disabled={isUpdating}
                                                            title="Mark no-show"
                                                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                                                        >
                                                            <XCircle size={14} />
                                                           
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <p className="text-right text-xs text-gray-400">
                                                        Not available
                                                    </p>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {!loading && totalPages > 1 && (
                    <div className="mt-5 flex items-center justify-between border-t border-[#eee8df] pt-4">
                        <p className="text-sm text-gray-500">
                            Page {page} of {totalPages}
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setPage((current) => current - 1)}
                                disabled={page <= 1}
                                className="rounded-lg border border-[#e8e1d6] p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={18} />
                            </button>

                            <button
                                type="button"
                                onClick={() => setPage((current) => current + 1)}
                                disabled={page >= totalPages}
                                className="rounded-lg border border-[#e8e1d6] p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
};

export default EventAttendanceSection;
