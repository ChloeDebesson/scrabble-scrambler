/**
 * Utility functions shared across components
 */

/**
 * Normalizes a string by removing diacritics (accent marks) and converting to uppercase
 * for consistent string comparison regardless of case or accent marks.
 */
export function normalizeString(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .toUpperCase();
}
