/**
 * Validates if a phone number is in E.164 format
 * @param phone The phone number to validate
 * @returns boolean indicating if the number is valid E.164
 */
export function isValidE164(phone: string) {
  // E.164 format: + followed by 11-15 digits
  const e164Regex = /^\+?[1-9]\d{10,14}$/
  return e164Regex.test(phone)
}
