// Pure, client-safe Moroccan phone helpers (no env, no server imports) so they
// can be shared by the enroll/retrieve forms and the server proxy alike.

// Normalizes to 0XXXXXXXXX. Accepts spaces/dots/dashes and +212 / 00212 prefixes.
export function normalizeMoroccanPhone(raw: string): string {
  let digits = (raw || "").replace(/[^\d+]/g, "");
  if (digits.startsWith("+212")) digits = "0" + digits.slice(4);
  else if (digits.startsWith("00212")) digits = "0" + digits.slice(5);
  else if (digits.startsWith("212") && digits.length === 12) digits = "0" + digits.slice(3);
  return digits.replace(/\D/g, "");
}

export function isValidMoroccanPhone(raw: string): boolean {
  return /^0[67]\d{8}$/.test(normalizeMoroccanPhone(raw));
}
