
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  X,
} from "lucide-react";

const feedbackStyles = {
  success: {
    icon: CheckCircle2,
    iconColor: "text-emerald-600",
    iconBg: "bg-emerald-50",
  },
  error: {
    icon: AlertCircle,
    iconColor: "text-red-600",
    iconBg: "bg-red-50",
  },
  warning: {
    icon: AlertTriangle,
    iconColor: "text-amber-600",
    iconBg: "bg-amber-50",
  },
  info: {
    icon: Info,
    iconColor: "text-blue-600",
    iconBg: "bg-blue-50",
  },
};

function ActionFeedback({ toast, onClose }) {
  if (!toast) return null;

  const style = feedbackStyles[toast.type] || feedbackStyles.info;
  const Icon = style.icon;

  return (
    <div
      role="alert"
      aria-live="polite"
      className="fixed right-5 top-5 z-[10000] flex w-[calc(100%-2.5rem)] max-w-sm items-start gap-3 bg-background p-4 shadow-[0_8px_30px_rgba(0,0,0,0.10)] animate-toast-in"
    >
      {/* Icon */}
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${style.iconBg}`}
      >
        <Icon className={`h-5 w-5 ${style.iconColor}`} strokeWidth={2} />
      </span>

      {/* Content */}
      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-sm font-semibold text-heritage-950">
          {toast.title}
        </p>

        {toast.message && (
          <p className="mt-1 text-sm leading-relaxed text-ink-muted">
            {toast.message}
          </p>
        )}
      </div>

      {/* Close */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close notification"
        className="shrink-0 rounded-lg p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
      >
        <X size={17} />
      </button>

      {/* Progress */}
      <div className="absolute bottom-0 left-0 h-[2px] w-full overflow-hidden rounded-b-xl">
        <div
          className={`h-full ${style.iconColor.replace("text-", "bg-")} animate-toast-progress`}
          style={{ animationDuration: `${toast.duration}ms` }}
        />
      </div>
    </div>
  );
}

export default ActionFeedback;
