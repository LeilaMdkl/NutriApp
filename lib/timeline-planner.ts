export interface TimelineSlot {
  id: string;
  timeLabel: string;
  title: string;
  detail: string;
  tone: 'emerald' | 'amber' | 'sky';
}

/**
 * Convertit une chaîne "HH:MM" (ex: "08:00") en minutes depuis minuit.
 */
export function parseTimeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return 8 * 60; // Valeur par défaut : 08:00
  }
  return hours * 60 + minutes;
}

/**
 * Formate un nombre de minutes depuis minuit en chaîne "HH:MM" (gère le passage à minuit).
 */
export function formatMinutesToTime(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const hours = Math.floor(normalized / 60);
  const minutes = normalized % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/**
 * Génère des créneaux indicatifs à partir des habitudes déclarées par l'utilisateur.
 */
export function buildDailyTimeline(params: {
  hasIron: boolean;
  hasVitD: boolean;
  drinksCoffeeOrTea: boolean;
  coffeeTime: string; // ex: "08:00"
  lunchTime: string;  // ex: "12:30"
}): TimelineSlot[] {
  const slots: TimelineSlot[] = [];
  const coffeeMin = parseTimeToMinutes(params.coffeeTime);
  const lunchMin = parseTimeToMinutes(params.lunchTime);

  if (params.drinksCoffeeOrTea) {
    slots.push({
      id: 'coffee',
      timeLabel: formatMinutesToTime(coffeeMin),
      title: 'Café / Thé du matin',
      detail: params.hasIron
        ? 'Fenêtre à surveiller : éviter la prise de fer dans les 2h qui précèdent ou suivent.'
        : 'Pense à garder une bonne hydratation dans la matinée.',
      tone: 'amber',
    });
  }

  if (params.hasIron) {
    // Si l'utilisateur boit son café tôt, on propose une prise au moins 2h après (ou avant si compatible)
    const ironMin = params.drinksCoffeeOrTea ? coffeeMin + 120 : coffeeMin;
    slots.push({
      id: 'iron',
      timeLabel: formatMinutesToTime(ironMin),
      title: 'Repère Fer (repas ou complément)',
      detail: params.drinksCoffeeOrTea
        ? 'Espacé d’au moins 2h de ton café/thé. À associer idéalement à une source de vitamine C.'
        : 'À associer à une source de vitamine C (citron, poivron, kiwi) pour optimiser l’absorption.',
      tone: 'emerald',
    });
  }

  if (params.hasVitD) {
    slots.push({
      id: 'vit_d',
      timeLabel: formatMinutesToTime(lunchMin),
      title: 'Repère Vitamine D (avec lipides)',
      detail: 'La vitamine D étant liposoluble, privilégie un repas contenant des graisses (huile d’olive, avocat, œuf, poisson).',
      tone: 'sky',
    });
  }

  return slots.sort(
    (a, b) => parseTimeToMinutes(a.timeLabel) - parseTimeToMinutes(b.timeLabel)
  );
}