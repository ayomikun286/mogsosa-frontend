import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Info,
  MessageCircleQuestion,
  ChevronDown,
  CheckCircle2,
} from "lucide-react";
import Container from "../../components/public/layout/Container.jsx";

const ENQUIRY_TOPICS = [
  "Membership and registration",
  "Graduating set representation",
  "School projects and support",
  "Archive and historical records",
  "General enquiry",
];

function ContactSection({
  email = "speaktomogososa@mogsosa.org",
  telephone = "+234 803-3777-769",
  addressLines = [
    "Moslem Grammar School, Odinjo,",
    "Ibadan, Oyo State (example address)",
  ],
  addressTag = "(example)",
  detailsDisclaimer = "Details marked (example) are placeholders and are not monitored. They will be replaced once confirmed by the association.",
  faqLinkTo = "/faqs",
  isPreviewMode = true,
  onSubmitEnquiry = null,
}) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    topic: "",
    message: "",
    consent: false,
  });

  const [errors, setErrors] = useState({});
  const [submittedNotice, setSubmittedNotice] = useState("");

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
    if (submittedNotice) {
      setSubmittedNotice("");
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.name.trim()) {
      nextErrors.name = "Please enter your name.";
    }
    if (!formData.email.trim()) {
      nextErrors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!formData.topic) {
      nextErrors.topic = "Please choose what your enquiry is about.";
    }
    if (!formData.message.trim()) {
      nextErrors.message = "Please enter your message.";
    }
    if (!formData.consent) {
      nextErrors.consent =
        "Please confirm that the association may use your details to reply.";
    }
    return nextErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (onSubmitEnquiry) {
      onSubmitEnquiry(formData);
    }

    setSubmittedNotice(
      isPreviewMode
        ? "All fields passed validation. Because this is a preview form, no message was sent yet."
        : "Thank you. Your enquiry has been received by the association."
    );
  };

  return (
    <section className="py-12  lg:px-12 sm:py-16 bg-ivory-50">
      <Container size="wide">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column (4 cols): Contact Details + FAQ Callout */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Contact Details Card */}
            <div className="rounded-2xl border border-ivory-300/80 bg-white p-6 sm:p-7 shadow-2xs space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-heading text-xl sm:text-2xl font-semibold text-heritage-950">
                  Contact details
                </h2>

               
              </div>

              {/* Details List */}
              <div className="space-y-5">
                {/* Email */}
                <div className="flex items-start gap-3">
                  <Mail
                    size={18}
                    strokeWidth={1.9}
                    className="mt-0.5 shrink-0 text-heritage-800"
                  />
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-xs sm:text-sm text-ink-muted">Email</p>
                    <a
                      href={`mailto:${email}`}
                      className="block break-all text-sm sm:text-base font-semibold text-heritage-800 underline underline-offset-4 hover:text-heritage-950"
                    >
                      {email}
                    </a>
                  </div>
                </div>

                {/* Telephone */}
                <div className="flex items-start gap-3">
                  <Phone
                    size={18}
                    strokeWidth={1.9}
                    className="mt-0.5 shrink-0 text-heritage-800"
                  />
                  <div className="space-y-0.5">
                    <p className="text-xs sm:text-sm text-ink-muted">
                      Telephone
                    </p>
                    <a
                      href={`tel:${telephone.replace(/[^+\d]/g, "")}`}
                      className="block text-sm sm:text-base font-semibold text-heritage-800 underline underline-offset-4 hover:text-heritage-950"
                    >
                      {telephone}
                    </a>
                  </div>
                </div>

                {/* Address */}
                <div className="flex items-start gap-3">
                  <MapPin
                    size={18}
                    strokeWidth={1.9}
                    className="mt-0.5 shrink-0 text-heritage-800"
                  />
                  <div className="space-y-0.5">
                    <p className="text-xs sm:text-sm text-ink-muted">Address</p>
                    <div className="text-sm sm:text-base leading-relaxed text-heritage-950">
                      {addressLines.map((line, index) => (
                        <p key={index}>{line}</p>
                      ))}
                      
                    </div>
                  </div>
                </div>
              </div>

              {/* Placeholder Disclaimer */}
             
            </div>

            {/* Soft Rose FAQ Callout Card */}
            <div className="rounded-2xl border border-rose-200/80 bg-[#fbf1f0] p-5 sm:p-6 shadow-2xs flex items-start gap-3">
              <MessageCircleQuestion
                size={20}
                strokeWidth={1.9}
                className="mt-0.5 shrink-0 text-heritage-800"
              />
              <p className="text-sm sm:text-base leading-relaxed text-heritage-950">
                Many questions are answered in our{" "}
                <Link
                  to={faqLinkTo}
                  className="font-semibold text-heritage-800 underline underline-offset-4 hover:text-heritage-950"
                >
                  frequently asked questions
                </Link>
                .
              </p>
            </div>
          </aside>

          {/* Right Column (8 cols): Send an Enquiry Form Card */}
          <div className="lg:col-span-8 rounded-2xl border border-ivory-300/80 bg-white p-6 sm:p-8 lg:p-9 shadow-2xs space-y-6">
            <div className="space-y-1.5">
              <h2 className="font-heading text-2xl sm:text-3xl font-semibold tracking-tight text-heritage-950">
                Send an enquiry
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted">
                Fields marked <span className="text-heritage-800">*</span> are
                required.
              </p>
            </div>

            {/* Preview Form Notice Box */}
           

            {/* Enquiry Form */}
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Your name & Email address */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label
                    htmlFor="enquiry-name"
                    className="block text-sm font-semibold text-heritage-950"
                  >
                    Your name <span className="text-heritage-800">*</span>
                  </label>
                  <input
                    id="enquiry-name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                  />
                  {errors.name && (
                    <p className="text-xs font-medium text-red-700">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="enquiry-email"
                    className="block text-sm font-semibold text-heritage-950"
                  >
                    Email address <span className="text-heritage-800">*</span>
                  </label>
                  <input
                    id="enquiry-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                  />
                  {errors.email && (
                    <p className="text-xs font-medium text-red-700">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              {/* What is it about? */}
              <div className="space-y-2">
                <label
                  htmlFor="enquiry-topic"
                  className="block text-sm font-semibold text-heritage-950"
                >
                  What is it about? <span className="text-heritage-800">*</span>
                </label>
                <div className="relative">
                  <select
                    id="enquiry-topic"
                    value={formData.topic}
                    onChange={(e) => handleChange("topic", e.target.value)}
                    aria-invalid={Boolean(errors.topic)}
                    className="w-full appearance-none rounded-xl border border-ivory-300 bg-white py-2.5 pl-4 pr-10 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                  >
                    <option value="">Choose...</option>
                    {ENQUIRY_TOPICS.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={16}
                    strokeWidth={2}
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
                  />
                </div>
                {errors.topic && (
                  <p className="text-xs font-medium text-red-700">
                    {errors.topic}
                  </p>
                )}
              </div>

              {/* Your message */}
              <div className="space-y-2">
                <label
                  htmlFor="enquiry-message"
                  className="block text-sm font-semibold text-heritage-950"
                >
                  Your message <span className="text-heritage-800">*</span>
                </label>
                <textarea
                  id="enquiry-message"
                  rows={5}
                  value={formData.message}
                  onChange={(e) => handleChange("message", e.target.value)}
                  aria-invalid={Boolean(errors.message)}
                  className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-3 text-sm text-heritage-950 focus:border-heritage-800 focus:outline-none"
                />
                <p className="text-xs text-ink-muted">
                  Please do not include bank details or other sensitive
                  information.
                </p>
                {errors.message && (
                  <p className="text-xs font-medium text-red-700">
                    {errors.message}
                  </p>
                )}
              </div>

              {/* Consent Checkbox */}
              <div className="space-y-1.5 pt-1">
                <label className="flex items-start justify-between gap-3 cursor-pointer">
                  <span className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={formData.consent}
                      onChange={(e) =>
                        handleChange("consent", e.target.checked)
                      }
                      className="mt-0.5 h-4 w-4 rounded border-ivory-300 accent-heritage-800 cursor-pointer"
                    />
                    <span className="text-xs sm:text-sm leading-relaxed text-heritage-950">
                      I agree that the association may use my name and email
                      address to reply to this enquiry.
                    </span>
                  </span>
                  <span className="text-heritage-800 text-sm font-semibold">
                    *
                  </span>
                </label>

                {errors.consent && (
                  <p className="text-xs font-medium text-red-700">
                    {errors.consent}
                  </p>
                )}
              </div>

              {/* Validation Feedback Banner */}
              {submittedNotice && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-emerald-900">
                  <CheckCircle2
                    size={17}
                    strokeWidth={2}
                    className="mt-0.5 shrink-0 text-emerald-700"
                  />
                  <span>{submittedNotice}</span>
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-1">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-xl bg-heritage-800 px-6 py-3.5 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-900 cursor-pointer"
                >
                  Send message
                </button>
              </div>
            </form>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default ContactSection;