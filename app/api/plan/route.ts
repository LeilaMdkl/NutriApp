import { NextResponse } from 'next/server';
import {
  NUTRIENT_RULES,
  NutrientId,
  DietType,
} from '@/lib/nutrients-rules';

interface PlanRequestBody {
  nutrients?: unknown;
  diet?: unknown;
}

export interface ShoppingItem {
  name: string;
  role: 'Source principale' | 'Booster d’absorption';
  linkedNutrients: string[];
}

const VALID_NUTRIENTS: NutrientId[] = [
  'iron',
  'vit_d',
  'vit_b12',
  'magnesium',
  'vit_b9',
  'zinc',
];

const VALID_DIETS: DietType[] = [
  'omnivore',
  'pescatarian',
  'vegetarian',
  'vegan',
];

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PlanRequestBody;

    // 1. Validation stricte des données entrantes (sécurité & robustesse API)
    if (!Array.isArray(body.nutrients) || body.nutrients.length === 0) {
      return NextResponse.json(
        { error: 'Veuillez sélectionner au moins une carence.' },
        { status: 400 }
      );
    }

    const sanitizedNutrients = body.nutrients.filter((id): id is NutrientId =>
      typeof id === 'string' && VALID_NUTRIENTS.includes(id as NutrientId)
    );

    if (sanitizedNutrients.length === 0) {
      return NextResponse.json(
        { error: 'Aucune carence valide fournie.' },
        { status: 400 }
      );
    }

    const diet: DietType =
      typeof body.diet === 'string' && VALID_DIETS.includes(body.diet as DietType)
        ? (body.diet as DietType)
        : 'omnivore';

    // 2. Agrégation et déduplication de la liste de courses via une Map
    const shoppingMap = new Map<string, ShoppingItem>();

    for (const nutrientId of sanitizedNutrients) {
      const rule = NUTRIENT_RULES[nutrientId];

      // Ajout des top aliments compatibles avec le régime
      for (const food of rule.topFoods) {
        if (!food.diets.includes(diet)) continue;

        const key = food.name.toLowerCase();
        const existing = shoppingMap.get(key);

        if (existing) {
          if (!existing.linkedNutrients.includes(rule.name)) {
            existing.linkedNutrients.push(rule.name);
          }
        } else {
          shoppingMap.set(key, {
            name: food.name,
            role: 'Source principale',
            linkedNutrients: [rule.name],
          });
        }
      }

      // Ajout des exemples de boosters associés
      for (const booster of rule.boosters) {
        for (const example of booster.examples) {
          const key = example.toLowerCase();
          const existing = shoppingMap.get(key);

          if (existing) {
            if (!existing.linkedNutrients.includes(rule.name)) {
              existing.linkedNutrients.push(rule.name);
            }
          } else {
            shoppingMap.set(key, {
              name: example,
              role: 'Booster d’absorption',
              linkedNutrients: [rule.name],
            });
          }
        }
      }
    }

    const shoppingList = Array.from(shoppingMap.values());

    return NextResponse.json(
      {
        diet,
        count: shoppingList.length,
        shoppingList,
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Requête JSON invalide.' },
      { status: 400 }
    );
  }
}