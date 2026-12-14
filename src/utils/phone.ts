/**
 * E.164 phone (e.g. `+919876543210`) → display form (`+91 98765 43210`).
 * Numbers outside the +91 10-digit shape pass through unchanged.
 */
export function formatPhoneForDisplay(phone: string): string {
  const indianNumber = /^\+91(\d{5})(\d{5})$/.exec(phone)
  if (indianNumber) {
    return `+91 ${indianNumber[1]} ${indianNumber[2]}`
  }
  return phone
}
