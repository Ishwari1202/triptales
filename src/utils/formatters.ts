import type { PrivacyMode } from '../types/trip';

/**
 * Formats a YYYY-MM-DD start and end date into an editorial date range.
 */
export function formatDateRange(startDate: string, endDate: string): string {
  if (!startDate) return 'Dates flexible';
  const start = new Date(`${startDate}T00:00:00`);
  const end = endDate ? new Date(`${endDate}T00:00:00`) : null;

  const optsMonthDay: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
  const optsFull: Intl.DateTimeFormatOptions = {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  };

  if (!end || startDate === endDate) {
    return start.toLocaleDateString('en-US', optsFull);
  }

  const sameYear = start.getFullYear() === end.getFullYear();
  const sameMonth = sameYear && start.getMonth() === end.getMonth();

  if (sameMonth) {
    return `${start.toLocaleDateString('en-US', optsMonthDay)} – ${end.getDate()}, ${end.getFullYear()}`;
  }
  if (sameYear) {
    return `${start.toLocaleDateString('en-US', optsMonthDay)} – ${end.toLocaleDateString('en-US', optsFull)}`;
  }
  return `${start.toLocaleDateString('en-US', optsFull)} – ${end.toLocaleDateString('en-US', optsFull)}`;
}

/**
 * Returns total inclusive trip days from start and end date strings.
 */
export function getTripDurationDays(startDate: string, endDate: string): number {
  if (!startDate || !endDate) return 1;
  const start = new Date(`${startDate}T00:00:00`).getTime();
  const end = new Date(`${endDate}T00:00:00`).getTime();
  const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff + 1);
}

/**
 * Human-readable privacy status label.
 */
export function getPrivacyLabel(privacy: PrivacyMode): string {
  switch (privacy) {
    case 'private':
      return 'Private';
    case 'link':
      return 'Anyone with link';
    case 'public':
      return 'Public';
  }
}

/**
 * Computes a SHA-256 hex digest in the browser for duplicate file detection.
 */
export async function computeFileHash(file: File): Promise<string> {
  if (!window.crypto?.subtle) {
    return `${file.name}-${file.size}-${file.lastModified}`;
  }
  const buffer = await file.arrayBuffer();
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function computeInitials(nameOrEmail: string): string {
  const cleaned = nameOrEmail.trim();
  if (!cleaned) return 'TT';
  const parts = cleaned.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export function generateDemoShareToken(): string {
  const bytes = new Uint8Array(8);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return Math.random().toString(36).slice(2, 12);
}

