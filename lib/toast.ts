export type ToastType = "success" | "error";

export type ToastPayload = {
  id: number;
  type: ToastType;
  message: string;
};

type Listener = (toast: ToastPayload) => void;

let nextToastId = 1;
const listeners = new Set<Listener>();

function emit(type: ToastType, message: string) {
  const payload: ToastPayload = {
    id: nextToastId++,
    type,
    message,
  };
  for (const listener of listeners) {
    listener(payload);
  }
}

export function subscribeToasts(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const toast = {
  success(message: string) {
    emit("success", message);
  },
  error(message: string) {
    emit("error", message);
  },
};
