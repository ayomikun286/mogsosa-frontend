import React from "react";
import {
  Briefcase,
  Store,
  Users,
  HeartHandshake,
  HandCoins,
  Sprout,
  Lock,
  IdCard,
} from "lucide-react";

const DEFAULT_SERVICES = [
  {
    id: "opportunities",
    label: "Opportunities",
    badge: "Planned",
    icon: Briefcase,
  },
  {
    id: "business-directory",
    label: "Business directory",
    badge: "Planned",
    icon: Store,
  },
  {
    id: "mentorship",
    label: "Mentorship",
    badge: "Planned",
    icon: Users,
  },
  {
    id: "welfare",
    label: "Welfare",
    badge: "Planned",
    icon: HeartHandshake,
  },
  {
    id: "payments",
    label: "Payments",
    badge: "Planned",
    icon: HandCoins,
  },
  {
    id: "impact",
    label: "Impact",
    badge: "Planned",
    icon: Sprout,
  },
];

function MemberServicesSection({
  title = "Member services",
  subtitle = "These services are planned for later phases and are not available yet.",
  services = DEFAULT_SERVICES,
  onSelectPlanned = null,
}) {
  return (
    <section
      aria-labelledby="member-services-heading"
      className="rounded-3xl border border-[#e8dec5] bg-[#fbf7ee] p-6 sm:p-8 shadow-2xs space-y-6"
    >
      {/* Header Row */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h2
            id="member-services-heading"
            className="font-heading text-2xl sm:text-3xl font-semibold tracking-tight text-heritage-950"
          >
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm sm:text-[15px] text-ink-muted">{subtitle}</p>
          )}
        </div>

        <IdCard
          size={22}
          strokeWidth={1.8}
          className="mt-1 shrink-0 text-[#8a6a25]"
        />
      </div>

      {/* 3x2 Planned Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {services.map((service) => {
          const Icon = service.icon || Briefcase;

          return (
            <button
              key={service.id || service.label}
              type="button"
              onClick={() => onSelectPlanned && onSelectPlanned(service)}
              aria-disabled={!onSelectPlanned}
              className="group flex items-center justify-between gap-3 rounded-2xl border border-[#e7dcc2] bg-white/95 px-5 py-4 text-left shadow-2xs transition-colors hover:border-[#d5c39a] cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon
                  size={18}
                  strokeWidth={1.8}
                  className="shrink-0 text-[#8a6a25]"
                />
                <span className="text-sm font-semibold text-heritage-950 leading-snug">
                  {service.label}
                </span>
              </div>

              {service.badge && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#e2cf9f] bg-[#fcf5e3] px-2.5 py-0.5 text-xs font-semibold text-[#7a5a18]">
                  <Lock size={11} strokeWidth={2} />
                  <span>{service.badge}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default MemberServicesSection;