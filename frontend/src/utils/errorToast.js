const ERROR_TOAST_EVENT = "app:error-toast";

export function showErrorToast(message, title = "Request failed") {
  if (typeof window === "undefined" || !message) return;

  window.dispatchEvent(
    new CustomEvent(ERROR_TOAST_EVENT, {
      detail: { title: String(title), message: String(message) },
    }),
  );
}

export { ERROR_TOAST_EVENT };
