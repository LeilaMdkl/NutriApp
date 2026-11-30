export interface DailyChecklistState {
  dateKey: string; // Format "YYYY-MM-DD" en heure locale
  completedIds: string[];
}

/**
 * Retourne la clé de date locale au format "YYYY-MM-DD" (ex: "2026-11-30").
 * Évite les décalages de fuseau horaire liés à toISOString() en UTC.
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Charge l'état du jour et réinitialise automatiquement si la date a changé.
 */
export function loadDailyChecklist(rawJson: string | null, todayKey: string): string[] {
  if (!rawJson) return [];
  try {
    const parsed = JSON.parse(rawJson) as Partial<DailyChecklistState>;
    if (parsed.dateKey !== todayKey || !Array.isArray(parsed.completedIds)) {
      return [];
    }
    return parsed.completedIds.filter((id): id is string => typeof id === 'string');
  } catch {
    return [];
  }
}