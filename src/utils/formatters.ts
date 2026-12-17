/**
 * Utility functions for formatting and normalizing user data
 */

export const formatGender = (gender?: string | null, t?: (key: string) => string): string => {
  if (!gender) return t ? t('profile.notProvided') : 'Chưa cung cấp';
  const g = gender.trim().toUpperCase();
  if (g === 'MALE' || g === 'NAM') return t ? t('profile.male') : 'Nam';
  if (g === 'FEMALE' || g === 'NU' || g === 'NỮ') return t ? t('profile.female') : 'Nữ';
  if (g === 'OTHER' || g === 'KHAC' || g === 'KHÁC') return t ? t('profile.other') : 'Khác';
  if (t) {
    const translated = t(`profile.${gender.toLowerCase()}`);
    if (translated && !translated.startsWith('profile.')) return translated;
  }
  return gender;
};

export const normalizeGender = (gender?: string | null): string => {
  if (!gender) return '';
  const g = gender.trim().toUpperCase();
  if (g === 'MALE' || g === 'NAM') return 'MALE';
  if (g === 'FEMALE' || g === 'NU' || g === 'NỮ') return 'FEMALE';
  if (g === 'OTHER' || g === 'KHAC' || g === 'KHÁC') return 'OTHER';
  return gender;
};

/**
 * Parse ISO date/datetime strings safely in local timezone without UTC day-shift.
 * Handles "YYYY-MM-DD", "YYYY-MM-DDTHH:mm:ss", and timezone-aware ISO strings.
 */
export const parseLocalDateTime = (dateStr?: string | null): Date | null => {
  if (!dateStr) return null;
  const trimmed = dateStr.trim();
  if (!trimmed) return null;

  // Date-only string "YYYY-MM-DD" (new Date("YYYY-MM-DD") parses as UTC midnight, which can shift days)
  const dateOnlyMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnlyMatch) {
    const [, y, m, d] = dateOnlyMatch;
    return new Date(Number(y), Number(m) - 1, Number(d), 0, 0, 0, 0);
  }

  // Local datetime without timezone offset "YYYY-MM-DDTHH:mm:ss(.sss)"
  const localDateTimeMatch = trimmed.match(
    /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?(?:\.(\d+))?$/
  );
  if (localDateTimeMatch) {
    const [, y, m, d, hh, mm, ss = '0'] = localDateTimeMatch;
    return new Date(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm), Number(ss), 0);
  }

  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

/**
 * Format a Date object as local "YYYY-MM-DD" (avoids UTC shift of toISOString()).
 */
export const getLocalDateString = (date: Date = new Date()): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

/**
 * Format "YYYY-MM-DD" or ISO string as "dd/MM/yyyy" safely in local time.
 */
export const formatDateVN = (dateStr?: string | null, fallback = '—'): string => {
  const d = parseLocalDateTime(dateStr);
  if (!d) return fallback;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};
