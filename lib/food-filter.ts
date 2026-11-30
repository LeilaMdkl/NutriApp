import { DietType, FoodSource } from '@/lib/nutrients-rules';

/**
 * Normalise une chaîne (minuscules, sans accents) pour une recherche tolérante.
 */
export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * Filtre les aliments compatibles avec le régime et une requête texte optionnelle.
 */
export function filterFoodsByDietAndQuery(
  foods: FoodSource[],
  diet: DietType,
  query: string
): FoodSource[] {
  const normalizedQuery = normalizeSearchText(query);

  return foods.filter((food) => {
    if (!food.diets.includes(diet)) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = normalizeSearchText(
      `${food.name} ${food.amount} ${food.note ?? ''}`
    );
    return haystack.includes(normalizedQuery);
  });
}