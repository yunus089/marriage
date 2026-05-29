/**
 * useToast — Leichtgewichtiges Toast-System ohne externe Bibliothek.
 * Nutzt einen globalen Event-Bus (CustomEvent) damit Toasts von überall
 * ausgelöst werden können ohne React Context.
 *
 * Usage:
 *   const { toast } = useToast();
 *   toast.success("Erfolgreich gespeichert!");
 *   toast.error("Etwas ist schiefgelaufen.");
 *   toast.info("Neue Anfrage eingegangen.");
 */

export type ToastType = "success" | "error" | "info" | "warning";

export interface ToastPayload {
  id: string;
  message: string;
  type: ToastType;
  duration?: number; // ms, default 4000
}

const TOAST_EVENT = "mosaic:toast";

function emit(payload: Omit<ToastPayload, "id">) {
  if (typeof window === "undefined") return;
  const id = Math.random().toString(36).slice(2);
  window.dispatchEvent(
    new CustomEvent(TOAST_EVENT, { detail: { ...payload, id } })
  );
}

export function useToast() {
  const toast = {
    success: (message: string, duration?: number) =>
      emit({ message, type: "success", duration }),
    error: (message: string, duration?: number) =>
      emit({ message, type: "error", duration }),
    info: (message: string, duration?: number) =>
      emit({ message, type: "info", duration }),
    warning: (message: string, duration?: number) =>
      emit({ message, type: "warning", duration }),
  };

  return { toast };
}

export { TOAST_EVENT };
