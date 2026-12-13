import { useState } from "react";

const REGISTRATION_STEPS = [
    {
        id: "one",
        tabLabel: "Register",
        stepNumber: "01",
        title: "Tell us who you are",
        description:
            "Your name, email address, phone number, the year your set graduated and your country of residence. We never ask for your date of birth or home address.",
    },
    {
        id: "two",
        tabLabel: "Confirm",
        stepNumber: "02",
        title: "Confirm your details",
        description:
            "Review the information you submitted so your set representatives can accurately match your graduation year and alumni records.",
    },
    {
        id: "three",
        tabLabel: "Get verified",
        stepNumber: "03",
        title: "Get verified by your set",
        description:
            "Once approved by your graduating set coordinators, you receive your official MOGSOSA membership number and full alumni access.",
    },
];

function RegistrationSteps() {
    const [switchReg, setSwitchReg] = useState("one");

    const activeStep =
        REGISTRATION_STEPS.find((step) => step.id === switchReg) ||
        REGISTRATION_STEPS[0];

    return (
        <div className="space-y-8 text-white">
            {/* Pill Tab Switcher */}
            <div role="tablist" aria-label="Registration steps" className="flex flex-wrap items-center gap-3">
                {REGISTRATION_STEPS.map((step) => {
                    const isActive = switchReg === step.id;
                    return (
                        <button
                            key={step.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => setSwitchReg(step.id)}
                            className={`rounded-full px-6 py-2.5 text-sm sm:text-base font-medium transition-all duration-200 cursor-pointer ${
                                isActive
                                    ? "bg-gold-300 text-[#260707] font-semibold shadow-sm"
                                    : "border border-white/20 bg-white/[0.03] text-white/90 hover:border-white/40 hover:bg-white/[0.08]"
                            }`}
                        >
                            {step.tabLabel}
                        </button>
                    );
                })}
            </div>

            {/* Active Step Content */}
            <div className="flex items-start gap-5 sm:gap-7 max-w-2xl">
                <span className="font-heading text-4xl sm:text-5xl font-bold leading-none text-gold-200 select-none shrink-0">
                    {activeStep.stepNumber}
                </span>

                <div className="space-y-2.5">
                    <p className="text-xl sm:text-2xl font-bold leading-snug text-white">
                        {activeStep.title}
                    </p>
                    <p className="text-base sm:text-[17px] leading-relaxed text-white/85">
                        {activeStep.description}
                    </p>
                </div>
            </div>
        </div>
    );
}

export default RegistrationSteps;