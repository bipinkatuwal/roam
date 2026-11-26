export function getClerkErrorMessage(error: unknown, fallback: string) {
  if (typeof error !== "object" || error === null) return fallback;

  if ("errors" in error && Array.isArray(error.errors)) {
    const firstError: unknown = error.errors[0];
    if (typeof firstError === "object" && firstError !== null) {
      if (
        "longMessage" in firstError &&
        typeof firstError.longMessage === "string"
      ) {
        return firstError.longMessage;
      }
      if ("message" in firstError && typeof firstError.message === "string") {
        return firstError.message;
      }
    }
  }

  if ("message" in error && typeof error.message === "string") {
    return error.message;
  }

  return fallback;
}
