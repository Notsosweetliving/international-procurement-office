export function validRegistrationInput(email: string, password: string) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
    password.length >= 8 && password.length <= 128;
}

export function registrationErrorMessage(error: { status?: number; code?: string; message?: string }) {
  if (error.status === 429 || error.code?.includes("rate_limit"))
    return "Too many registration attempts. Please wait before trying again.";
  return error.message || "Account creation could not be completed. Please try again.";
}
