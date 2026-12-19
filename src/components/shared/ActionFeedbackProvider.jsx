
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import ActionFeedback from "./ActionFeedback.jsx";

const ActionFeedbackContext = createContext(null);

export function ActionFeedbackProvider({ children }) {
  const [toast, setToast] = useState(null);

  const dismiss = useCallback(() => {
    setToast(null);
  }, []);

  const notify = useCallback(({ type = "info", title, message = "", duration }) => {
    const defaultDuration = type === "error" ? 6000 : 4500;

    setToast({
      id: Date.now(),
      type,
      title,
      message,
      duration: duration ?? defaultDuration,
    });
  }, []);

  const showSuccess = useCallback(
    (title, message = "") => notify({ type: "success", title, message }),
    [notify]
  );

  const showError = useCallback(
    (title, message = "") => notify({ type: "error", title, message }),
    [notify]
  );

  const showWarning = useCallback(
    (title, message = "") => notify({ type: "warning", title, message }),
    [notify]
  );

  const showInfo = useCallback(
    (title, message = "") => notify({ type: "info", title, message }),
    [notify]
  );

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, toast.duration);

    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ActionFeedbackContext.Provider
      value={{
        notify,
        showSuccess,
        showError,
        showWarning,
        showInfo,
        dismiss,
      }}
    >
      {children}
      <ActionFeedback toast={toast} onClose={dismiss} />
    </ActionFeedbackContext.Provider>
  );
}

export function useActionFeedback() {
  const context = useContext(ActionFeedbackContext);

  if (!context) {
    throw new Error(
      "useActionFeedback must be used within ActionFeedbackProvider"
    );
  }

  return context;
}
