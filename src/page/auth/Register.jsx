import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Users,
  ShieldCheck,
  Lock,
  Info,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  ChevronsUpDown,
  ChevronDown,
  Pencil,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { getAvailableYearSets } from "../../services/public/yearSetService.js";
import { registerMember } from "../../services/public/authService.js";
import PageTitle from "../../components/public/ui/PageTittle.jsx";
import { useActionFeedback } from "../../components/shared/useActionFeedback.js";
const STEPS = [
  { number: 1, label: "You" },
  { number: 2, label: "School" },
  { number: 3, label: "Account" },
  { number: 4, label: "Review" },
  { number: 5, label: "Done" },
];

const START_YEARS = Array.from({ length: 2026 - 1960 + 1 }, (_, i) =>
  String(2026 - i)
);

const COUNTRIES = [
  "Nigeria",
  "United Kingdom",
  "United States",
  "Canada",
  "Germany",
  "United Arab Emirates",
  "South Africa",
  "Ghana",
  "Ireland",
  "Saudi Arabia",
  "Other",
];

const CONTACT_METHODS = [
  { id: "Email", label: "Email" },
  { id: "WhatsApp", label: "WhatsApp" },
  { id: "Text message (SMS)", label: "Text message (SMS)" },
  { id: "Phone call", label: "Phone call" },
];

function Register({
  crestSrc = "/images/mogsosa-crest.png",
  backgroundImage = "/images/aerial-courtyard.webp",
  privacyNoticeUrl = "/privacy",
  onSubmitApplication = null,
}) {
  const [yearSets, setYearSets] = useState([]);
  const [yearSetsLoading, setYearSetsLoading] = useState(true);
  const [yearSetsError, setYearSetsError] = useState("");
  const { showSuccess, showError } = useActionFeedback();

  const [currentStep, setCurrentStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const formStartedAt = useRef(Date.now());
  const [website, setWebsite] = useState("");
  // Searchable Graduating Set Dropdown State
  const [yearSearch, setYearSearch] = useState("");
  const [yearDropdownOpen, setYearDropdownOpen] = useState(false);
  const yearDropdownRef = useRef(null);

  const navigate = useNavigate();



  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    otherNames: "",
    yearSetId: "",
    startYear: "",
    recognitionNote: "",
    email: "",
    phone: "",
    country: "",
    stateOrRegion: "",
    preferredContact: "",
    password: "",
    confirmPassword: "",
    privacyAccepted: false,
  });

  useEffect(() => {
    const loadYearSets = async () => {
      try {
        setYearSetsLoading(true);
        setYearSetsError("");
        const data = await getAvailableYearSets();
        setYearSets(data?.yearSets || data || []);
      } catch (error) {
        showError(
          error?.message || "Could not load graduating sets. Please try again."
        );
        setYearSetsError(
          error?.message || "Could not load graduating sets. Please refresh."
        );
      } finally {
        setYearSetsLoading(false);
      }
    };

    loadYearSets();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        yearDropdownRef.current &&
        !yearDropdownRef.current.contains(event.target)
      ) {
        setYearDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (currentStep !== 5) return;

    const timer = setTimeout(() => {
      navigate("/pending-verification", {
        replace: true,
        state: { email: formData.email.trim().toLowerCase() },
      });
    }, 3000);

    return () => clearTimeout(timer);
  }, [currentStep, navigate, formData.email]);


  const filteredGraduationYears = yearSets.filter((yearSet) => {
    const query = yearSearch.trim().toLowerCase();
    if (!query) return true;
    const yearMatch = String(yearSet.graduationYear || "").includes(query);
    const nameMatch = String(yearSet.name || "")
      .toLowerCase()
      .includes(query);
    return yearMatch || nameMatch;
  });

  const selectedYearSet = yearSets.find(
    (yearSet) => yearSet._id === formData.yearSetId
  );

  const getYearSetLabel = (yearSet) =>
    yearSet?.name || `Set of ${yearSet?.graduationYear}`;

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
    if (submitError) {
      setSubmitError("");
    }
  };

  const goToStep = (stepNumber) => {
    setErrors({});
    setSubmitError("");
    setCurrentStep(stepNumber);
  };

  const validateStep = (step) => {
    const nextErrors = {};

    if (step === 1) {
      if (!formData.firstName.trim()) {
        nextErrors.firstName = "First name is required.";
      }
      if (!formData.lastName.trim()) {
        nextErrors.lastName = "Last name is required.";
      }
    }

    if (step === 2) {
      if (!formData.yearSetId) {
        nextErrors.yearSetId = "Please select your graduating set year.";
      }

      if (formData.startYear && formData.yearSetId) {
        const graduationYear = Number(
          yearSets.find(
            (yearSet) => yearSet._id === formData.yearSetId
          )?.graduationYear
        );

        const startYear = Number(formData.startYear);

        if (startYear > graduationYear) {
          nextErrors.startYear =
            "Your starting year cannot be later than your graduating year.";
        }
      }
    }

    if (step === 3) {
      if (!formData.email.trim()) {
        nextErrors.email = "Email address is required.";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
        nextErrors.email = "Please enter a valid email address.";
      }

      if (!formData.phone.trim()) {
        nextErrors.phone = "Phone number is required.";
      }

      if (!formData.country) {
        nextErrors.country = "Please choose your country of residence.";
      }

      const hasLetter = /[A-Za-z]/.test(formData.password);
      const hasNumber = /\d/.test(formData.password);
      if (
        !formData.password ||
        formData.password.length < 10 ||
        !hasLetter ||
        !hasNumber
      ) {
        nextErrors.password =
          "Password must be at least 10 characters and include a letter and a number.";
      }

      if (formData.password !== formData.confirmPassword) {
        nextErrors.confirmPassword = "Passwords do not match.";
      }
    }

    if (step === 4) {
      if (!formData.privacyAccepted) {
        nextErrors.privacyAccepted =
          "Please read the privacy notice and agree to continue.";
      }
    }

    return nextErrors;
  };

  const handleNext = async (e) => {
    e.preventDefault();
    const stepErrors = validateStep(currentStep);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }

    if (currentStep === 4) {
      const payload = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        otherNames: formData.otherNames.trim() || undefined,
        yearSetId: formData.yearSetId,
        startYear: formData.startYear
          ? Number(formData.startYear)
          : undefined,
        recognitionNote: formData.recognitionNote.trim() || undefined,
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        country: formData.country,
        stateOrRegion: formData.stateOrRegion.trim() || undefined,
        preferredContact: formData.preferredContact || undefined,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        privacyAccepted: formData.privacyAccepted,

        // Bot protection
        website,
        formStartedAt: formStartedAt.current,
      };

      try {
        setSubmitting(true);
        setSubmitError("");

        if (onSubmitApplication) {
          await onSubmitApplication(payload);
        } else {
          await registerMember(payload);
        }

        setCurrentStep(5);
        showSuccess(
          "Registration received!",
          "Your application has been submitted. Please check your email for verification."
        );
      } catch (error) {
        showError(
          "Registration failed!",
          error?.response?.data?.message ||
          error?.message ||
          "We couldn't submit your application. Please try again."
        );
        setSubmitError(
          error?.response?.data?.message ||
          error?.message ||
          "Could not submit your application. Please try again."
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setCurrentStep((prev) => Math.min(prev + 1, 5));
  };

  const handleBack = () => {
    setErrors({});
    setSubmitError("");
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const fullNameDisplay = [formData.firstName.trim(), formData.lastName.trim()]
    .filter(Boolean)
    .join(" ");

  const countryDisplay = [formData.stateOrRegion.trim(), formData.country.trim()]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-ivory-50">

      <PageTitle title={"Join MOGSOSA | MOGSOSA"} />

      {/* Left Brand & Value Proposition Panel */}
      <aside className="hidden relative lg:col-span-6 xl:col-span-5 bg-heritage-950 text-white overflow-hidden lg:sticky lg:top-0 lg:h-screen lg:flex flex-col justify-between p-8 sm:p-10 lg:p-11">
        {backgroundImage && (
          <div
            aria-hidden="true"
            className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url('${backgroundImage}')` }}
          />
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgb(74_13_13/0.92)_0%,rgb(104_18_18/0.86)_48%,rgb(58_12_12/0.95)_100%)]"
        />

        {/* Top Crest & Brand */}
        <div className="relative z-10 flex items-center gap-3.5">
          <img
            src={crestSrc}
            alt="Moslem Grammar School crest"
            className="h-12 w-12 rounded-full border border-white/25 bg-white/95 object-contain p-0.5 shadow-xs"
          />
          <span className="font-heading text-xl font-semibold tracking-wide text-white">
            MOGSOSA
          </span>
        </div>

        {/* Center Headline & Feature Highlights */}
        <div className="relative z-10 my-10 lg:my-0 space-y-8">
          <h2 className="font-heading text-3xl sm:text-4xl font-semibold leading-tight tracking-tight text-white">
            One School. Many Generations. One Connected Future.
          </h2>

          <ul className="space-y-4 text-sm sm:text-base text-white/90">
            <li className="flex items-center gap-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-amber-300/35 bg-amber-300/10 text-crest-yellow">
                <Users size={16} strokeWidth={2} />
              </span>
              <span>Reconnect with your graduating set</span>
            </li>

            <li className="flex items-center gap-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-amber-300/35 bg-amber-300/10 text-crest-yellow">
                <ShieldCheck size={16} strokeWidth={2} />
              </span>
              <span>Verified by people who know you</span>
            </li>

            <li className="flex items-center gap-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-amber-300/35 bg-amber-300/10 text-crest-yellow">
                <Lock size={16} strokeWidth={2} />
              </span>
              <span>You control what others can see</span>
            </li>
          </ul>
        </div>

        <p className="relative z-10 text-xs sm:text-sm text-white/75">
          Moslem Grammar School Old Students&apos; Association
        </p>
      </aside>

      {/* Right Multi-Step Registration Area */}
      <div className="lg:col-span-7 xl:col-span-7 flex flex-col">
        {/* Top Utility Bar */}
        <div className="flex items-center justify-end px-6 sm:px-15 py-4 border-b border-ivory-200/80 bg-ivory-50">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-heritage-950 transition-colors hover:text-heritage-800"
          >
            <ArrowLeft size={15} strokeWidth={2} />
            <span>Back to website</span>
          </Link>
        </div>

        {/* Main Workspace */}
        <main className="flex-1 px-6 sm:px-10 py-10 sm:py-12">
          <div className="mx-auto max-w-2xl space-y-7">
            {/* Page Heading */}
            <div className="space-y-1.5">
              <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-heritage-950">
                Join MOGSOSA
              </h1>
              <p className="text-sm sm:text-base text-ink-muted">
                Apply for membership. Your graduating set will confirm your
                application.
              </p>
            </div>

            {/* "How joining works" Info Card */}
            <div className="rounded-2xl border border-ivory-300/80 bg-white p-5 sm:p-6 shadow-2xs flex items-start gap-3">
              <Info
                size={18}
                strokeWidth={2}
                className="mt-0.5 shrink-0 text-heritage-800"
              />
              <div className="space-y-1">
                <h2 className="text-sm sm:text-base font-semibold text-heritage-950">
                  How joining works
                </h2>
                <p className="text-xs sm:text-sm leading-relaxed text-ink-muted">
                  Creating an account is the first step. You become a verified
                  member only when your graduating set&apos;s verifier confirms
                  you. Your phone number and email address are never shown to
                  other members.
                </p>
              </div>
            </div>

            {/* Stepper + Active Step Card */}
            <div className="rounded-2xl border border-ivory-300/80 bg-white shadow-2xs overflow-hidden">
              {/* 5-Step Progress Header */}
              <div className="grid grid-cols-5 border-b border-ivory-200/90 bg-[#fcfaf7]">
                {STEPS.map((step) => {
                  const isActive = currentStep === step.number;
                  const isCompleted = currentStep > step.number;

                  return (
                    <div
                      key={step.number}
                      className={`relative flex flex-col items-center gap-1.5 py-4 px-2 text-center ${isActive
                        ? "after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-heritage-800"
                        : ""
                        }`}
                    >
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors ${isCompleted
                          ? "bg-heritage-800 text-white"
                          : isActive
                            ? "border-2 border-heritage-800 bg-white text-heritage-800"
                            : "border border-ivory-300 bg-white text-ink-muted"
                          }`}
                      >
                        {isCompleted ? (
                          <Check size={14} strokeWidth={2.5} />
                        ) : (
                          step.number
                        )}
                      </span>
                      <span
                        className={`text-xs font-semibold ${isActive || isCompleted
                          ? "text-heritage-950"
                          : "text-ink-muted"
                          }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Step Form Content */}
              <form
                onSubmit={handleNext}
                noValidate
                className="p-6 sm:p-8 space-y-6"
              >
                {/* ================= STEP 1: Personal details ================= */}
                {currentStep === 1 && (
                  <>
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-ink-muted">
                        Step 1 of 5
                      </p>
                      <h2 className="font-heading text-xl sm:text-2xl font-semibold text-heritage-950">
                        Personal details
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label
                          htmlFor="reg-first-name"
                          className="block text-sm font-semibold text-heritage-950"
                        >
                          First name <span className="text-heritage-800">*</span>
                        </label>
                        <input
                          id="reg-first-name"
                          type="text"
                          value={formData.firstName}
                          onChange={(e) =>
                            handleChange("firstName", e.target.value)
                          }
                          aria-invalid={Boolean(errors.firstName)}
                          className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                        />
                        {errors.firstName && (
                          <p className="text-xs font-medium text-red-700">
                            {errors.firstName}
                          </p>
                        )}
                      </div>

                      <input
                        type="text"
                        name="website"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        autoComplete="off"
                        tabIndex={-1}
                        aria-hidden="true"
                        className="absolute -left-[9999px] h-px w-px opacity-0 pointer-events-none"
                      />

                      <div className="space-y-2">
                        <label
                          htmlFor="reg-last-name"
                          className="block text-sm font-semibold text-heritage-950"
                        >
                          Last name <span className="text-heritage-800">*</span>
                        </label>
                        <input
                          id="reg-last-name"
                          type="text"
                          value={formData.lastName}
                          onChange={(e) =>
                            handleChange("lastName", e.target.value)
                          }
                          aria-invalid={Boolean(errors.lastName)}
                          className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                        />
                        {errors.lastName && (
                          <p className="text-xs font-medium text-red-700">
                            {errors.lastName}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="reg-other-names"
                        className="block text-sm font-semibold text-heritage-950"
                      >
                        Other names{" "}
                        <span className="font-normal text-ink-muted">
                          (optional)
                        </span>
                      </label>
                      <input
                        id="reg-other-names"
                        type="text"
                        value={formData.otherNames}
                        onChange={(e) =>
                          handleChange("otherNames", e.target.value)
                        }
                        className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                      />
                      <p className="text-xs text-ink-muted">
                        Including any name or nickname you were known by at
                        school.
                      </p>
                    </div>
                  </>
                )}

                {/* ============= STEP 2: School and graduating set ============= */}
                {currentStep === 2 && (
                  <>
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-ink-muted">
                        Step 2 of 5
                      </p>
                      <h2 className="font-heading text-xl sm:text-2xl font-semibold text-heritage-950">
                        School and graduating set
                      </h2>
                    </div>

                    {/* Searchable Graduating Set Year Selector */}
                    <div className="space-y-2" ref={yearDropdownRef}>
                      <label
                        htmlFor="reg-grad-year-search"
                        className="block text-sm font-semibold text-heritage-950"
                      >
                        Graduating set (year){" "}
                        <span className="text-heritage-800">*</span>
                      </label>

                      <div className="relative">
                        <input
                          id="reg-grad-year-search"
                          type="text"
                          role="combobox"
                          aria-expanded={yearDropdownOpen}
                          aria-controls="graduating-year-listbox"
                          disabled={yearSetsLoading}
                          placeholder={
                            yearSetsLoading
                              ? "Loading graduating sets..."
                              : "Search for your year..."
                          }
                          value={
                            yearDropdownOpen
                              ? yearSearch
                              : selectedYearSet
                                ? getYearSetLabel(selectedYearSet)
                                : yearSearch
                          }
                          onFocus={() => {
                            setYearDropdownOpen(true);
                            setYearSearch("");
                          }}
                          onChange={(e) => {
                            setYearSearch(e.target.value);
                            setYearDropdownOpen(true);
                          }}
                          className="w-full rounded-xl border border-ivory-300 bg-white py-2.5 pl-4 pr-10 text-sm text-heritage-950 placeholder:text-ink-muted focus:border-heritage-800 focus:outline-none disabled:bg-ivory-100"
                        />
                        <button
                          type="button"
                          disabled={yearSetsLoading}
                          aria-label="Toggle graduating year list"
                          onClick={() => setYearDropdownOpen((prev) => !prev)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-heritage-950 cursor-pointer disabled:opacity-50"
                        >
                          <ChevronsUpDown size={16} strokeWidth={2} />
                        </button>

                        {yearDropdownOpen && !yearSetsLoading && (
                          <ul
                            id="graduating-year-listbox"
                            role="listbox"
                            className="absolute z-20 mt-1.5 max-h-56 w-full overflow-y-auto rounded-xl border border-ivory-300 bg-white py-1.5 shadow-lg"
                          >
                            {filteredGraduationYears.length > 0 ? (
                              filteredGraduationYears.map((yearSet) => {
                                const isSelected =
                                  formData.yearSetId === yearSet._id;
                                return (
                                  <li
                                    key={yearSet._id}
                                    role="option"
                                    aria-selected={isSelected}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => {
                                        handleChange("yearSetId", yearSet._id);
                                        setYearSearch("");
                                        setYearDropdownOpen(false);
                                      }}
                                      className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm transition-colors cursor-pointer ${isSelected
                                        ? "bg-[#fbf1f0] font-semibold text-heritage-800"
                                        : "text-heritage-950 hover:bg-ivory-100"
                                        }`}
                                    >
                                      <span>{getYearSetLabel(yearSet)}</span>
                                      {isSelected && (
                                        <Check
                                          size={15}
                                          className="text-heritage-800"
                                        />
                                      )}
                                    </button>
                                  </li>
                                );
                              })
                            ) : (
                              <li className="px-4 py-2.5 text-xs text-ink-muted">
                                No matching graduating year found.
                              </li>
                            )}
                          </ul>
                        )}
                      </div>

                      <p className="text-xs leading-relaxed text-ink-muted">
                        The year you left Moslem Grammar School. Your set&apos;s
                        verifier will review your application.
                      </p>

                      {yearSetsError && (
                        <p className="text-xs font-medium text-red-700">
                          {yearSetsError}
                        </p>
                      )}

                      {errors.yearSetId && (
                        <p className="text-xs font-medium text-red-700">
                          {errors.yearSetId}
                        </p>
                      )}
                    </div>

                    {/* Year You Started at the School (Optional) */}
                    <div className="space-y-2">
                      <label
                        htmlFor="reg-start-year"
                        className="block text-sm font-semibold text-heritage-950"
                      >
                        Year you started at the school{" "}
                        <span className="font-normal text-ink-muted">
                          (optional)
                        </span>
                      </label>



                      <div className="relative">
                        <select
                          id="reg-start-year"
                          value={formData.startYear}
                          onChange={(e) =>
                            handleChange("startYear", e.target.value)
                          }
                          className="w-full appearance-none rounded-xl border border-ivory-300 bg-white py-2.5 pl-4 pr-10 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                        >
                          <option value="">Choose a year</option>
                          {START_YEARS.map((yr) => (
                            <option key={yr} value={yr}>
                              {yr}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          size={16}
                          strokeWidth={2}
                          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
                        />
                      </div>
                      {errors.startYear && (
                        <p className="text-xs font-medium text-red-700">
                          {errors.startYear}
                        </p>
                      )}
                    </div>

                    {/* Recognition Note (Optional, up to 300 chars) */}
                    <div className="space-y-2">
                      <label
                        htmlFor="reg-recognition-note"
                        className="block text-sm font-semibold text-heritage-950"
                      >
                        Anything that will help your set recognise you{" "}
                        <span className="font-normal text-ink-muted">
                          (optional)
                        </span>
                      </label>
                      <textarea
                        id="reg-recognition-note"
                        rows={4}
                        maxLength={300}
                        value={formData.recognitionNote}
                        onChange={(e) =>
                          handleChange("recognitionNote", e.target.value)
                        }
                        className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-3 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                      />
                      <p className="text-xs leading-relaxed text-ink-muted">
                        For example your class, house, clubs or a teacher you
                        remember. Up to 300 characters. Only your set&apos;s
                        verifier sees this.
                      </p>
                    </div>
                  </>
                )}

                {/* =============== STEP 3: Contact and account =============== */}
                {currentStep === 3 && (
                  <>
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-ink-muted">
                        Step 3 of 5
                      </p>
                      <h2 className="font-heading text-xl sm:text-2xl font-semibold text-heritage-950">
                        Contact and account
                      </h2>
                    </div>

                    {/* Email Address */}
                    <div className="space-y-2">
                      <label
                        htmlFor="reg-email"
                        className="block text-sm font-semibold text-heritage-950"
                      >
                        Email address{" "}
                        <span className="text-heritage-800">*</span>
                      </label>
                      <input
                        id="reg-email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleChange("email", e.target.value)}
                        aria-invalid={Boolean(errors.email)}
                        className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                      />
                      <p className="text-xs text-ink-muted">
                        We will send a link to confirm this address.
                      </p>
                      {errors.email && (
                        <p className="text-xs font-medium text-red-700">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    {/* Phone Number */}
                    <div className="space-y-2">
                      <label
                        htmlFor="reg-phone"
                        className="block text-sm font-semibold text-heritage-950"
                      >
                        Phone number{" "}
                        <span className="text-heritage-800">*</span>
                      </label>
                      <input
                        id="reg-phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleChange("phone", e.target.value)}
                        aria-invalid={Boolean(errors.phone)}
                        className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                      />
                      <p className="text-xs text-ink-muted">
                        Include your country code if you live outside Nigeria.
                        Never shown to other members.
                      </p>
                      {errors.phone && (
                        <p className="text-xs font-medium text-red-700">
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    {/* Country of Residence & State/Province/Region */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label
                          htmlFor="reg-country"
                          className="block text-sm font-semibold text-heritage-950"
                        >
                          Country of residence{" "}
                          <span className="text-heritage-800">*</span>
                        </label>
                        <div className="relative">
                          <select
                            id="reg-country"
                            value={formData.country}
                            onChange={(e) =>
                              handleChange("country", e.target.value)
                            }
                            aria-invalid={Boolean(errors.country)}
                            className="w-full appearance-none rounded-xl border border-ivory-300 bg-white py-2.5 pl-4 pr-10 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                          >
                            <option value="">Choose a country</option>
                            {COUNTRIES.map((country) => (
                              <option key={country} value={country}>
                                {country}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            size={16}
                            strokeWidth={2}
                            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
                          />
                        </div>
                        {errors.country && (
                          <p className="text-xs font-medium text-red-700">
                            {errors.country}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor="reg-state"
                          className="block text-sm font-semibold text-heritage-950"
                        >
                          State, province or region{" "}
                          <span className="font-normal text-ink-muted">
                            (optional)
                          </span>
                        </label>
                        <input
                          id="reg-state"
                          type="text"
                          value={formData.stateOrRegion}
                          onChange={(e) =>
                            handleChange("stateOrRegion", e.target.value)
                          }
                          className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* How should the association contact you? (2x2 Radio Cards) */}
                    <div className="space-y-2.5">
                      <p className="text-sm font-semibold text-heritage-950">
                        How should the association contact you?{" "}
                        <span className="font-normal text-ink-muted">
                          (optional)
                        </span>
                      </p>

                      <div
                        role="radiogroup"
                        aria-label="Preferred contact method"
                        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                      >
                        {CONTACT_METHODS.map((method) => {
                          const isSelected =
                            formData.preferredContact === method.id;
                          return (
                            <label
                              key={method.id}
                              className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors cursor-pointer ${isSelected
                                ? "border-heritage-800 bg-[#fbf1f0]/60 text-heritage-950"
                                : "border-ivory-300 bg-white text-heritage-950 hover:bg-ivory-50"
                                }`}
                            >
                              <input
                                type="radio"
                                name="preferredContact"
                                value={method.id}
                                checked={isSelected}
                                onChange={() =>
                                  handleChange("preferredContact", method.id)
                                }
                                className="h-4 w-4 accent-heritage-800 cursor-pointer"
                              />
                              <span>{method.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    {/* Create a Password */}
                    <div className="space-y-2">
                      <label
                        htmlFor="reg-password"
                        className="block text-sm font-semibold text-heritage-950"
                      >
                        Create a password{" "}
                        <span className="text-heritage-800">*</span>
                      </label>
                      <div className="relative">
                        <input
                          id="reg-password"
                          type={showPassword ? "text" : "password"}
                          value={formData.password}
                          onChange={(e) =>
                            handleChange("password", e.target.value)
                          }
                          aria-invalid={Boolean(errors.password)}
                          className="w-full rounded-xl border border-ivory-300 bg-white py-2.5 pl-4 pr-10 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-heritage-950 cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff size={17} strokeWidth={1.9} />
                          ) : (
                            <Eye size={17} strokeWidth={1.9} />
                          )}
                        </button>
                      </div>
                      <p className="text-xs text-ink-muted">
                        At least 10 characters, including a letter and a number.
                      </p>
                      {errors.password && (
                        <p className="text-xs font-medium text-red-700">
                          {errors.password}
                        </p>
                      )}
                    </div>

                    {/* Type Your Password Again */}
                    <div className="space-y-2">
                      <label
                        htmlFor="reg-confirm-password"
                        className="block text-sm font-semibold text-heritage-950"
                      >
                        Type your password again{" "}
                        <span className="text-heritage-800">*</span>
                      </label>
                      <div className="relative">
                        <input
                          id="reg-confirm-password"
                          type={showConfirmPassword ? "text" : "password"}
                          value={formData.confirmPassword}
                          onChange={(e) =>
                            handleChange("confirmPassword", e.target.value)
                          }
                          aria-invalid={Boolean(errors.confirmPassword)}
                          className="w-full rounded-xl border border-ivory-300 bg-white py-2.5 pl-4 pr-10 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowConfirmPassword((prev) => !prev)
                          }
                          aria-label={
                            showConfirmPassword
                              ? "Hide confirm password"
                              : "Show confirm password"
                          }
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-heritage-950 cursor-pointer"
                        >
                          {showConfirmPassword ? (
                            <EyeOff size={17} strokeWidth={1.9} />
                          ) : (
                            <Eye size={17} strokeWidth={1.9} />
                          )}
                        </button>
                      </div>
                      {errors.confirmPassword && (
                        <p className="text-xs font-medium text-red-700">
                          {errors.confirmPassword}
                        </p>
                      )}
                    </div>
                  </>
                )}

                {/* ================ STEP 4: Review and privacy ================ */}
                {currentStep === 4 && (
                  <>
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-ink-muted">
                        Step 4 of 5
                      </p>
                      <h2 className="font-heading text-xl sm:text-2xl font-semibold text-heritage-950">
                        Review and privacy
                      </h2>
                    </div>

                    <div className="space-y-4">
                      {/* Summary Card 1: Personal details */}
                      <div className="rounded-2xl border border-ivory-300/80 bg-[#fcfaf7] p-5 sm:p-6 space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-heading text-base sm:text-lg font-semibold text-heritage-950">
                            Personal details
                          </h3>
                          <button
                            type="button"
                            onClick={() => goToStep(1)}
                            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-heritage-950 hover:text-heritage-800 cursor-pointer"
                          >
                            <Pencil size={13} strokeWidth={2} />
                            <span>Change</span>
                          </button>
                        </div>

                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 text-sm">
                          <dt className="text-ink-muted">Name</dt>
                          <dd className="font-semibold text-heritage-950">
                            {fullNameDisplay || "Not given"}
                          </dd>

                          <dt className="text-ink-muted">Other names</dt>
                          <dd
                            className={
                              formData.otherNames.trim()
                                ? "font-semibold text-heritage-950"
                                : "text-ink-muted"
                            }
                          >
                            {formData.otherNames.trim() || "Not given"}
                          </dd>
                        </dl>
                      </div>

                      {/* Summary Card 2: School and graduating set */}
                      <div className="rounded-2xl border border-ivory-300/80 bg-[#fcfaf7] p-5 sm:p-6 space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-heading text-base sm:text-lg font-semibold text-heritage-950">
                            School and graduating set
                          </h3>
                          <button
                            type="button"
                            onClick={() => goToStep(2)}
                            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-heritage-950 hover:text-heritage-800 cursor-pointer"
                          >
                            <Pencil size={13} strokeWidth={2} />
                            <span>Change</span>
                          </button>
                        </div>

                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 text-sm">
                          <dt className="text-ink-muted">Graduating set</dt>
                          <dd className="font-semibold text-heritage-950">
                            {selectedYearSet
                              ? getYearSetLabel(selectedYearSet)
                              : "Not given"}
                          </dd>

                          <dt className="text-ink-muted">Year started</dt>
                          <dd
                            className={
                              formData.startYear
                                ? "font-semibold text-heritage-950"
                                : "text-ink-muted"
                            }
                          >
                            {formData.startYear || "Not given"}
                          </dd>

                          <dt className="text-ink-muted">
                            To help your set recognise you
                          </dt>
                          <dd
                            className={
                              formData.recognitionNote.trim()
                                ? "font-semibold text-heritage-950"
                                : "text-ink-muted"
                            }
                          >
                            {formData.recognitionNote.trim() || "Not given"}
                          </dd>
                        </dl>
                      </div>

                      {/* Summary Card 3: Contact and account */}
                      <div className="rounded-2xl border border-ivory-300/80 bg-[#fcfaf7] p-5 sm:p-6 space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-heading text-base sm:text-lg font-semibold text-heritage-950">
                            Contact and account
                          </h3>
                          <button
                            type="button"
                            onClick={() => goToStep(3)}
                            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-heritage-950 hover:text-heritage-800 cursor-pointer"
                          >
                            <Pencil size={13} strokeWidth={2} />
                            <span>Change</span>
                          </button>
                        </div>

                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 text-sm">
                          <dt className="text-ink-muted">Email</dt>
                          <dd className="break-all font-semibold text-heritage-950">
                            {formData.email}
                          </dd>

                          <dt className="text-ink-muted">Phone</dt>
                          <dd className="font-semibold text-heritage-950">
                            {formData.phone}
                          </dd>

                          <dt className="text-ink-muted">Country</dt>
                          <dd className="font-semibold text-heritage-950">
                            {countryDisplay || "Not given"}
                          </dd>

                          <dt className="text-ink-muted">Preferred contact</dt>
                          <dd
                            className={
                              formData.preferredContact
                                ? "font-semibold text-heritage-950"
                                : "text-ink-muted"
                            }
                          >
                            {formData.preferredContact || "Not given"}
                          </dd>

                          <dt className="text-ink-muted">Password</dt>
                          <dd className="font-semibold text-heritage-950">
                            Set (hidden)
                          </dd>
                        </dl>
                      </div>
                    </div>

                    {/* Verification Disclaimer Callout */}
                    <div className="rounded-xl border border-ivory-300/80 bg-[#f6f2ea] px-4 py-3.5 sm:px-5 sm:py-4 flex items-start gap-3 text-xs sm:text-sm leading-relaxed text-ink-muted">
                      <AlertCircle
                        size={17}
                        strokeWidth={2}
                        className="mt-0.5 shrink-0 text-heritage-800"
                      />
                      <p>
                        Submitting an application does not make you a verified
                        member. Only your graduating set&apos;s verifier can
                        approve your membership.
                      </p>
                    </div>

                    {/* Privacy Notice Consent Checkbox */}
                    <div className="space-y-1.5">
                      <label className="flex items-start justify-between gap-3 cursor-pointer">
                        <span className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={formData.privacyAccepted}
                            onChange={(e) =>
                              handleChange("privacyAccepted", e.target.checked)
                            }
                            className="mt-0.5 h-4 w-4 rounded border-ivory-300 accent-heritage-800 cursor-pointer"
                          />
                          <span className="text-xs sm:text-sm leading-relaxed text-heritage-950">
                            I have read the{" "}
                            <a
                              href={privacyNoticeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="font-semibold text-heritage-800 underline underline-offset-4 hover:text-heritage-950"
                            >
                              privacy notice (opens in a new tab)
                            </a>{" "}
                            and agree that my set&apos;s verifier may review my
                            application.
                          </span>
                        </span>
                        <span className="text-heritage-800 text-sm font-semibold">
                          *
                        </span>
                      </label>

                      {errors.privacyAccepted && (
                        <p className="text-xs font-medium text-red-700">
                          {errors.privacyAccepted}
                        </p>
                      )}
                    </div>

                    {/* Submission Error Banner */}
                    {submitError && (
                      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-800">
                        {submitError}
                      </div>
                    )}
                  </>
                )}


                {/* ====================== STEP 5: Done ====================== */}
                {currentStep === 5 && (
                  <div className="py-6 text-center space-y-5">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 size={28} strokeWidth={2} />
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-heritage-800">
                        Step 5 of 5 · Registration Successful
                      </p>

                      <h2 className="font-heading text-2xl font-semibold text-heritage-950">
                        Registration received!
                      </h2>

                      <p className="mx-auto max-w-md text-sm leading-relaxed text-ink-muted">
                        Thank you, {formData.firstName}. Your registration has been
                        submitted successfully. Please check your email for the
                        verification link.
                      </p>
                    </div>

                    <div className="mx-auto max-w-sm rounded-xl border border-heritage-100 bg-heritage-50/60 px-4 py-4">
                      <div className="flex items-center justify-center gap-2 text-sm font-medium text-heritage-900">
                        <Loader2 size={16} className="animate-spin" />
                        Taking you to email verification...
                      </div>
                      <p className="mt-1 text-xs text-ink-muted">
                        Please wait a moment.
                      </p>
                    </div>

                    <div className="pt-1">
                      <Link
                        to="/"
                        className="inline-flex items-center justify-center rounded-xl bg-heritage-800 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-heritage-900"
                      >
                        Return to website
                      </Link>
                    </div>
                  </div>
                )}


                {/* Footer Navigation Buttons (Steps 1–4) */}
                {currentStep < 5 && (
                  <div
                    className={`border-t space-y-2 flex-wrap border-ivory-200/90 pt-6 flex items-center ${currentStep > 1 ? "justify-between" : "justify-end"
                      }`}
                  >
                    {currentStep > 1 && (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleBack}
                        className="inline-flex items-center gap-2 rounded-xl border border-ivory-300 bg-[#f6f1e7] px-5 py-3 text-sm font-semibold text-heritage-950 transition-colors hover:bg-[#ede6d7] cursor-pointer disabled:opacity-50"
                      >
                        <ArrowLeft size={16} strokeWidth={2} />
                        <span>Back</span>
                      </button>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 rounded-xl bg-heritage-800 px-6 py-3.5 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-900 cursor-pointer disabled:opacity-60"
                    >
                      {submitting && (
                        <Loader2 size={16} className="animate-spin" />
                      )}
                      <span>
                        {submitting
                          ? "Submitting..."
                          : currentStep === 3
                            ? "Review my answers"
                            : currentStep === 4
                              ? "Submit application"
                              : "Continue"}
                      </span>
                      {!submitting && currentStep < 4 && (
                        <ArrowRight size={16} strokeWidth={2} />
                      )}
                    </button>
                  </div>
                )}
              </form>
            </div>

            {/* Bottom Sign-In Prompt */}
            <p className="text-center text-sm text-ink-muted">
              Already a member?{" "}
              <Link
                to="/login"
                className="font-semibold text-heritage-800 hover:text-heritage-950"
              >
                Sign in
              </Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Register;