export interface DedupeableAttendance {
  tutorId: string;
  branchId?: string | null;
  date?: Date | string | null;
  timeIn?: Date | string | null;
  recordedBy?: string | null;
}

/**
 * Builds a unique key for a tutor attendance record based on tutor, date, branch, and start time
 * so duplicate check-ins at the same place and time are only counted once.
 */
export function buildAttendanceDedupeKey(record: DedupeableAttendance): string {
  const tutorKey = record.tutorId || record.recordedBy || "unknown";
  const dateObj = record.date ? new Date(record.date) : new Date();
  const dateKey = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, "0")}-${String(dateObj.getDate()).padStart(2, "0")}`;
  const branchKey = record.branchId || "default";

  let timeKey = "no-time";
  if (record.timeIn) {
    const t = new Date(record.timeIn);
    if (!isNaN(t.getTime())) {
      timeKey = `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`;
    }
  }

  return `${tutorKey}_${dateKey}_${branchKey}_${timeKey}`;
}

/**
 * Filters an array of attendance records (ordered newest-first) to keep only the latest record
 * for each unique (tutor, date, branch, startTime) combination.
 */
export function dedupeAttendances<T extends DedupeableAttendance>(records: T[]): T[] {
  const seen = new Set<string>();
  const result: T[] = [];

  for (const record of records) {
    const key = buildAttendanceDedupeKey(record);
    if (!seen.has(key)) {
      seen.add(key);
      result.push(record);
    }
  }

  return result;
}
