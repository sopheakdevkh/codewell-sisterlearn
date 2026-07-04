export type ActionFlashVariant = "success" | "error";

export type ActionFlashHandler = (variant: ActionFlashVariant, message: string) => void;

export function pushActionFlash(
  onActionFlash: ActionFlashHandler | undefined,
  variant: ActionFlashVariant,
  message: string,
  setMessage: (value: string) => void,
  setError: (value: string) => void,
) {
  if (onActionFlash) {
    onActionFlash(variant, message);
    return;
  }
  if (variant === "success") {
    setError("");
    setMessage(message);
  } else {
    setMessage("");
    setError(message);
  }
}
