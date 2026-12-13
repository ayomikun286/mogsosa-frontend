import { Link } from "react-router-dom";
import Container from "../../components/public/layout/Container.jsx";

function StillHaveAQuestionSection({
  title = "Still have a question?",
  description = "Send us an enquiry and the association will reply.",
  buttonLabel = "Contact us",
  buttonTo = "/contact",
  onContactClick = null,
}) {
  return (
    <section className="py-5 bg-ivory-50">
      <Container size="narrow">
        <div className="mx-auto max-w-3xl rounded-2xl border border-heritage-200/80 bg-[#fbf1f0] px-6 py-7 sm:px-9 sm:py-8 shadow-2xs space-y-4">
          <div className="space-y-1.5">
            <h2 className="font-heading text-xl sm:text-2xl font-semibold tracking-tight text-heritage-950 leading-snug">
              {title}
            </h2>

            {description && (
              <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                {description}
              </p>
            )}
          </div>

          {buttonLabel && (
            <div className="pt-1">
              {onContactClick ? (
                <button
                  type="button"
                  onClick={onContactClick}
                  className="inline-flex items-center justify-center rounded-lg bg-heritage-800 px-5 py-3 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-900 cursor-pointer"
                >
                  {buttonLabel}
                </button>
              ) : (
                <Link
                  to={buttonTo}
                  className="inline-flex items-center justify-center rounded-xl bg-heritage-800 px-5 py-3 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-heritage-900"
                >
                  {buttonLabel}
                </Link>
              )}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}

export default StillHaveAQuestionSection;