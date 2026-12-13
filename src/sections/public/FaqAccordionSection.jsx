import { useState } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import Container from "../../components/public/layout/Container.jsx";

export const DEFAULT_FAQ_GROUPS = [
  {
    id: "registration",
    heading: "Registration",
    items: [
      {
        id: "who-can-join",
        question: "Who can join MOGSOSA?",
        answer:
          "Former students of Moslem Grammar School, Odinjo, Ibadan. The association will confirm any further rules, such as for students who did not complete their final year.",
        defaultOpen: false,
      },
      {
        id: "when-registration-opens",
        question: "When does registration open?",
        answer:
          "Registration is not open yet. The date will be published on the announcements page.",
        defaultOpen: false,
      },
      {
        id: "what-info-needed",
        question: "What information will I need?",
        answer:
          "Your name, email address, phone number, the year your set graduated and your country of residence. We do not ask for your date of birth or home address.",
        defaultOpen: false,
      },
      {
        id: "registration-cost",
        question: "Does it cost anything to register?",
        answer:
          "Membership dues, if any, are decided by the association and will be published once approved.",
        defaultOpen: false,
      },
    ],
  },
  {
    id: "verification",
    heading: "Verification",
    items: [
      {
        id: "why-verified",
        question: "Why does my application need to be verified?",
        answer:
          "Verification ensures that member-only directories, graduating set notices and reunion details are shared strictly with confirmed former students of the school.",
        defaultOpen: false,
      },
      {
        id: "who-verifies",
        question: "Who verifies my application?",
        answer:
          "Your graduating set representative (or an appointed association verifier) reviews your registration details against class records.",
        defaultOpen: false,
      },
      {
        id: "how-long-verification",
        question: "How long does verification take?",
        answer:
          "Once registration opens, most applications are reviewed within a few days by your set's representative or association officers.",
        defaultOpen: false,
      },
      {
        id: "not-recognised",
        question: "What happens if I am not recognised?",
        answer:
          "Your set representative or the membership committee may reach out to request additional confirmation from classmates or school records before approving your account.",
        defaultOpen: false,
      },
    ],
  },
  {
    id: "member-access-and-privacy",
    heading: "Member access and privacy",
    items: [
      {
        id: "who-can-see-details",
        question: "Who can see my details?",
        answer:
          "Only verified members of the association who have signed in can view member directory details, subject to your privacy settings.",
        defaultOpen: false,
      },
      {
        id: "change-details-later",
        question: "Can I change my details later?",
        answer:
          "Yes. Once signed in, you can update your contact details, location and profile preferences from your member account at any time.",
        defaultOpen: false,
      },
      {
        id: "forgot-password",
        question: "I forgot my password. What should I do?",
        answer:
          "Use the password reset link on the sign-in page to receive instructions at your registered email address.",
        defaultOpen: false,
      },
    ],
  },
  {
    id: "taking-part",
    heading: "Taking part",
    items: [
      {
        id: "help-graduating-set",
        question: "How can I help my graduating set?",
        answer:
          "You can volunteer as a set representative, help confirm classmates during onboarding, or share verified photographs and memories for the archive.",
        defaultOpen: false,
      },
      {
        id: "donate-online",
        question: "Can I donate to school projects online?",
        answer:
          "Online giving is not active yet. Contributions toward approved school-development projects will open in a later phase through an approved payment provider.",
        defaultOpen: false,
      },
      {
        id: "whatsapp-groups-continue",
        question: "Will WhatsApp groups continue?",
        answer:
          "Yes. Existing graduating set WhatsApp groups will continue alongside the website, which serves as a permanent home for records, notices and projects.",
        defaultOpen: false,
      },
    ],
  },
];

function FaqCategoriesSection({ groups = DEFAULT_FAQ_GROUPS }) {
  const [openIds, setOpenIds] = useState(() => {
    const initial = {};
    groups.forEach((group) => {
      group.items.forEach((item) => {
        initial[item.id] = Boolean(item.defaultOpen);
      });
    });
    return initial;
  });

  const toggleItem = (id) => {
    setOpenIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <section className="py-12 sm:py-16 bg-ivory-50">
      <Container size="narrow">
        <div className="space-y-12 sm:space-y-14">
          {groups.map((group) => (
            <div key={group.id} className="space-y-5">
              {/* Category Heading */}
              <h2 className="font-heading text-2xl sm:text-3xl font-semibold tracking-tight text-heritage-950">
                {group.heading}
              </h2>

              {/* Accordion Card */}
              <div className="rounded-2xl border border-ivory-300/80 bg-white px-6 sm:px-8 shadow-2xs divide-y divide-ivory-200/90">
                {group.items.map((item) => {
                  const isOpen = Boolean(openIds[item.id]);

                  return (
                    <div
                      key={item.id}
                      className="py-6 sm:py-7 first:pt-7 last:pb-7"
                    >
                      <button
                        type="button"
                        onClick={() => toggleItem(item.id)}
                        aria-expanded={isOpen}
                        aria-controls={`faq-panel-${item.id}`}
                        className="flex w-full items-start justify-between gap-4 text-left cursor-pointer group"
                      >
                        <span className="font-heading text-lg sm:text-lg font-semibold text-heritage-950 leading-snug group-hover:text-heritage-800 transition-colors">
                          {item.question}
                        </span>

                        <span className="mt-1 shrink-0 text-ink-muted group-hover:text-heritage-800 transition-colors">
                          {isOpen ? (
                            <ChevronUp size={18} strokeWidth={2} />
                          ) : (
                            <ChevronDown size={18} strokeWidth={2} />
                          )}
                        </span>
                      </button>

                      {isOpen && (
                        <div
                          id={`faq-panel-${item.id}`}
                          className="mt-3 pr-6 text-sm sm:text-base leading-relaxed text-ink-muted"
                        >
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default FaqCategoriesSection;