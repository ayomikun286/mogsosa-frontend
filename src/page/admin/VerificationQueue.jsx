
import React, { useEffect, useMemo, useState } from "react";
import {
    Info,
    Search,
    CheckCircle2,
    Clock,
    HelpCircle,
    Mail,
    ArrowRight,
} from "lucide-react";

import { useActionFeedback } from "../../components/shared/useActionFeedback.js";

import ApplicantReviewDrawer from "../../components/admin/ui/ApplicantReviewDrawer.jsx";

import {
    getVerificationApplicants,
    approveMember,
    requestMoreInformation,
    rejectMember,
} from "../../services/admin/verifyMemberService.js";

function StatusBadge({ status, label }) {
    if (status === "to_review") {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-[#fcf5e8] px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                <Clock size={12} />
                <span>{label}</span>
            </span>
        );
    }

    if (status === "waiting_applicant") {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-[#f2f7fc] px-2.5 py-0.5 text-xs font-semibold text-sky-900">
                <HelpCircle size={12} />
                <span>{label}</span>
            </span>
        );
    }

    if (status === "awaiting_email") {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-ivory-300 bg-ivory-100 px-2.5 py-0.5 text-xs font-semibold text-heritage-950">
                <Mail size={12} />
                <span>{label}</span>
            </span>
        );
    }

    if (label === "Approved") {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-[#edf8f1] px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                <CheckCircle2 size={12} />
                <span>{label}</span>
            </span>
        );
    }

    return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-800">
            <span>{label}</span>
        </span>
    );
}



function VerificationQueue() {
    const { showSuccess, showError } = useActionFeedback();
    const [applicants, setApplicants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionLoading, setActionLoading] = useState(null);

    const [activeTab, setActiveTab] = useState("to_review");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedSet, setSelectedSet] = useState("all");
    const [selectedApplicant, setSelectedApplicant] = useState(null);

    // Fetch verification applicants
    const fetchApplicants = async () => {
        try {
            setLoading(true);
            setError("");

            const result = await getVerificationApplicants();

            setApplicants(result.applicants || []);
        } catch (error) {
            console.error("Verification queue error:", error);
            setError(error.message || "Unable to load verification applicants.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplicants();
    }, []);

    // Class Set filter options
    const setOptions = useMemo(() => {
        const uniqueSets = Array.from(
            new Set(applicants.map((a) => a.setName).filter(Boolean))
        );

        return uniqueSets.sort();
    }, [applicants]);

    // Status counts
    const counts = useMemo(() => {
        return {
            to_review: applicants.filter(
                (a) => a.status === "to_review"
            ).length,

            waiting_applicant: applicants.filter(
                (a) => a.status === "waiting_applicant"
            ).length,

            awaiting_email: applicants.filter(
                (a) => a.status === "awaiting_email"
            ).length,

            completed: applicants.filter(
                (a) => a.status === "completed"
            ).length,
        };
    }, [applicants]);

    // Search and filter
    const filteredApplicants = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();

        return applicants.filter((app) => {
            if (app.status !== activeTab) return false;

            if (selectedSet !== "all" && app.setName !== selectedSet) {
                return false;
            }

            if (!q) return true;

            return (
                app.name?.toLowerCase().includes(q) ||
                app.email?.toLowerCase().includes(q) ||
                app.setName?.toLowerCase().includes(q)
            );
        });
    }, [applicants, activeTab, selectedSet, searchQuery]);

    // Approve applicant
    const handleApprove = async (app) => {
        try {
            setActionLoading("approve");
            setError("");

            await approveMember(app.id);

            setApplicants((prev) =>
                prev.map((item) =>
                    item.id === app.id
                        ? {
                            ...item,
                            status: "completed",
                            statusLabel: "Approved",
                        }
                        : item
                )
            );

            showSuccess(
                "Member approved",
                "The applicant has been successfully approved."
            );

            setSelectedApplicant(null);
        } catch (error) {
            console.error("Approve applicant error:", error);
            showError(
                "Approval failed",
                error.message || "Unable to approve this applicant."
            );
            setError(error.message || "Unable to approve applicant.");
        } finally {
            setActionLoading(null);
        }
    };

    // Request additional information
    const handleRequestInfo = async (app, questionText) => {
        try {
            setActionLoading("requestInfo");
            setError("");

            await requestMoreInformation(app.id, questionText);

            setApplicants((prev) =>
                prev.map((item) =>
                    item.id === app.id
                        ? {
                            ...item,
                            status: "waiting_applicant",
                            statusLabel: "Waiting for applicant",
                        }
                        : item
                )
            );

            showSuccess(
                "Information request sent",
                "The applicant has been asked to provide additional information. Their application is now awaiting a response."
            );
            return true;
        } catch (error) {
            console.error("Request information error:", error);
            setError(
                error.message || "Unable to request additional information."
            );

            return false;
        } finally {
            setActionLoading(null);
        }
    };

    // Reject applicant
    const handleReject = async (app) => {
        const reason = window.prompt(
            `Enter the reason for rejecting ${app.name}:`
        );

        if (reason === null) return;

        if (!reason.trim()) {
            setError("A rejection reason is required.");
            return;
        }

        try {
            setActionLoading("reject");
            setError("");

            await rejectMember(app.id, reason.trim());

            setApplicants((prev) =>
                prev.map((item) =>
                    item.id === app.id
                        ? {
                            ...item,
                            status: "completed",
                            statusLabel: "Rejected",
                        }
                        : item
                )
            );

            showSuccess(
                "Application rejected",
                "The application has been successfully rejected. The decision has been recorded."
            );
            setSelectedApplicant(null);
        } catch (error) {
            console.error("Reject applicant error:", error);
            setError(error.message || "Unable to reject applicant.");
        } finally {
            setActionLoading(null);
        }
    };

    // Status tabs
    const tabItems = [
        {
            id: "to_review",
            label: `Waiting for approval (${counts.to_review})`,
        },
        {
            id: "waiting_applicant",
            label: `Awaiting applicant response (${counts.waiting_applicant})`,
        },
        {
            id: "awaiting_email",
            label: `Awaiting email verification (${counts.awaiting_email})`,
        },
        {
            id: "completed",
            label: `Completed decisions (${counts.completed})`,
            icon: CheckCircle2,
        },
    ];

    const showingLabel = loading
        ? "Loading applicants..."
        : `Showing ${filteredApplicants.length} of ${applicants.filter((app) => app.status === activeTab).length
        }`;

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <header className="space-y-2 pb-6 border-b border-ivory-200">
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-heritage-800">
                    Members
                </p>

                <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
                    Verification queue
                </h1>

                <p className="text-sm sm:text-base text-ink-muted">
                    Review membership applications for the graduating sets you are
                    responsible for.
                </p>
            </header>

            {/* Your Scope Notice */}
            <div className="rounded-2xl border border-ivory-200 bg-white px-5 py-4 shadow-2xs space-y-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-heritage-950">
                    <Info size={16} strokeWidth={1.9} className="text-heritage-800" />
                    <span>Your scope</span>
                </div>

                <p className="text-xs sm:text-sm text-ink-muted leading-relaxed pl-6">
                    You can review applications according to your assigned management
                    permissions.
                </p>
            </div>

            {/* Status Tabs */}
            <div
                role="tablist"
                aria-label="Verification status tabs"
                className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-ivory-200 bg-[#f5efe4] p-1"
            >
                {tabItems.map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;

                    return (
                        <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setActiveTab(tab.id)}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${active
                                    ? "bg-white text-heritage-950 shadow-2xs"
                                    : "text-ink-muted hover:text-heritage-950"
                                }`}
                        >
                            {Icon && <Icon size={14} className="text-ink-muted" />}
                            <span>{tab.label}</span>
                        </button>
                    );
                })}
            </div>

            {/* Search & Filter Row */}
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                <div className="w-full sm:max-w-sm">
                    <label htmlFor="search-applicants" className="sr-only">
                        Search applicants
                    </label>

                    <div className="relative">
                        <Search
                            size={16}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
                        />

                        <input
                            id="search-applicants"
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search applicants"
                            className="w-full rounded-xl border border-ivory-300 bg-white py-2.5 pl-10 pr-4 text-sm text-heritage-950 placeholder:text-ink-muted/70 shadow-2xs focus:border-heritage-800 focus:outline-none"
                        />
                    </div>
                </div>

                <div className="w-full sm:w-52 space-y-1.5">
                    <label
                        htmlFor="filter-graduating-set"
                        className="block text-xs font-semibold text-heritage-950"
                    >
                        Graduating set
                    </label>

                    <select
                        id="filter-graduating-set"
                        value={selectedSet}
                        onChange={(e) => setSelectedSet(e.target.value)}
                        className="w-full rounded-xl border border-ivory-300 bg-white px-3.5 py-2.5 text-sm text-heritage-950 shadow-2xs focus:border-heritage-800 focus:outline-none"
                    >
                        <option value="all">All</option>

                        {setOptions.map((setName) => (
                            <option key={setName} value={setName}>
                                {setName}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-center justify-between gap-3">
                    <span>{error}</span>

                    {!loading && (
                        <button
                            type="button"
                            onClick={fetchApplicants}
                            className="font-semibold underline underline-offset-4 shrink-0"
                        >
                            Retry
                        </button>
                    )}
                </div>
            )}

            {/* Count Text */}
            <p className="text-xs sm:text-sm text-ink-muted">
                {showingLabel}
            </p>

            {/* Applicants Table */}
            <div className="overflow-hidden rounded-2xl border border-ivory-200 bg-white shadow-2xs">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] text-left border-collapse">
                        <thead>
                            <tr className="border-b border-ivory-200 bg-[#faf8f4] text-xs font-semibold text-heritage-950">
                                <th className="px-5 py-3.5">Applicant</th>
                                <th className="px-5 py-3.5">Set</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5">Submitted</th>
                                <th className="px-5 py-3.5 text-right">Action</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-ivory-200/80 text-sm">
                            {loading ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-5 py-10 text-center text-sm text-ink-muted"
                                    >
                                        Loading applicants...
                                    </td>
                                </tr>
                            ) : filteredApplicants.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-5 py-10 text-center text-sm text-ink-muted"
                                    >
                                        No applicants match the current filter.
                                    </td>
                                </tr>
                            ) : (
                                filteredApplicants.map((app) => (
                                    <tr
                                        key={app.id}
                                        className="hover:bg-[#fffdfb] transition-colors"
                                    >
                                        <td className="px-5 py-4">
                                            <div className="space-y-0.5">
                                                <span className="font-semibold text-heritage-950">
                                                    {app.name}
                                                </span>

                                                <p className="text-xs text-ink-muted">
                                                    {app.email}
                                                </p>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 font-semibold text-heritage-800">
                                            {app.setName}
                                        </td>

                                        <td className="px-5 py-4">
                                            <StatusBadge
                                                status={app.status}
                                                label={app.statusLabel}
                                            />
                                        </td>

                                        <td className="px-5 py-4 text-xs sm:text-sm text-ink-muted">
                                            {app.submitted}
                                        </td>

                                        <td className="px-5 py-4 text-right">
                                            <button
                                                type="button"
                                                onClick={() => setSelectedApplicant(app)}
                                                className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-heritage-800 hover:underline underline-offset-4 cursor-pointer"
                                            >
                                                <span>Review</span>
                                                <ArrowRight size={14} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Slide-over Review Drawer */}
            <ApplicantReviewDrawer
                applicant={selectedApplicant}
                actionLoading={actionLoading}
                onClose={() => {
                    if (!actionLoading) {
                        setSelectedApplicant(null);
                    }
                }}
                onApprove={handleApprove}
                onRequestInfo={handleRequestInfo}
                onReject={handleReject}
            />
        </div>
    );
}

export default VerificationQueue;
