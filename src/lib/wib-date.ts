const WIB_TIMEZONE = "Asia/Jakarta";

/**
 * Returns today's calendar date string ("YYYY-MM-DD") in Asia/Jakarta (WIB).
 */
export function getTodayWibDateString(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: WIB_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/**
 * Extracts "YYYY-MM-DD" from a Date returned by @prisma/adapter-pg (UTC calendar date)
 * or a date string, falling back to today's WIB date.
 */
export function normalizeDateString(input?: Date | string | null): string {
  if (typeof input === "string" && /^\d{4}-\d{2}-\d{2}/.test(input.trim())) {
    return input.trim().slice(0, 10);
  }
  if (input instanceof Date && !isNaN(input.getTime())) {
    return input.toISOString().slice(0, 10);
  }
  return getTodayWibDateString();
}

/**
 * Parses "YYYY-MM-DD" into UTC midnight Date for Postgres @db.Date storage via @prisma/adapter-pg.
 */
export function parseDateOnlyUtc(dateInput?: Date | string | null): Date {
  const dateStr = normalizeDateString(dateInput);
  return new Date(`${dateStr}T00:00:00.000Z`);
}

/**
 * Converts a calendar date ("YYYY-MM-DD") and wall-clock "HH:mm" into a Date whose UTC
 * components match that exact wall-clock time, because @prisma/adapter-pg reads/writes
 * PostgreSQL TIMESTAMP WITHOUT TIME ZONE using UTC components regardless of server TZ.
 */
export function parseWibDateTime(
  dateInput: Date | string | null | undefined,
  timeStr: string
): Date | null {
  const match = timeStr.trim().match(/^(\d{1,2})[:.](\d{2})/);
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (isNaN(hours) || isNaN(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    return null;
  }

  const dateStr = normalizeDateString(dateInput);
  const hh = String(hours).padStart(2, "0");
  const mm = String(minutes).padStart(2, "0");
  return new Date(`${dateStr}T${hh}:${mm}:00.000Z`);
}

/**
 * Returns the current WIB ("Asia/Jakarta") wall-clock time encoded in UTC components
 * for consistent storage in PostgreSQL TIMESTAMP WITHOUT TIME ZONE via @prisma/adapter-pg.
 */
export function nowAsWallClockDate(dateInput?: Date | string | null): Date {
  const now = new Date();
  const wibTime = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    timeZone: WIB_TIMEZONE,
  }).format(now);
  const dateStr = dateInput ? normalizeDateString(dateInput) : getTodayWibDateString(now);
  return new Date(`${dateStr}T${wibTime}.000Z`);
}

/**
 * Formats a wall-clock Date returned by @prisma/adapter-pg as "HH.mm" (24-hour clock).
 */
export function formatWibTime(value?: Date | string | null): string {
  if (!value) return "-";
  const d = value instanceof Date ? value : new Date(value);
  if (isNaN(d.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "UTC",
  }).format(d);
}
