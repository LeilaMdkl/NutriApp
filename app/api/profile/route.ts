import { NextResponse } from 'next/server';
import { getServerSupabase, getActiveProfileId } from '@/lib/supabase-server';
import { NutrientId, DietType } from '@/lib/nutrients-rules';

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

export async function GET() {
  const supabase = await getServerSupabase();
  if (!supabase) {
    return NextResponse.json(
      { connected: false, message: 'Supabase non configuré (.env.local manquant).' },
      { status: 200 }
    );
  }

  const profileId = await getActiveProfileId();

  const { data: profile, error: profileError } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', profileId)
    .maybeSingle();

  if (profileError) {
    return NextResponse.json({ error: profileError.message }, { status: 500 });
  }

  const { data: deficiencies, error: defError } = await supabase
    .from('user_deficiencies')
    .select('nutrient_id')
    .eq('profile_id', profileId);

  if (defError) {
    return NextResponse.json({ error: defError.message }, { status: 500 });
  }

  return NextResponse.json({
    connected: true,
    profile,
    nutrients: (deficiencies ?? []).map((row) => row.nutrient_id),
  });
}

export async function POST(request: Request) {
  const supabase = await getServerSupabase();
  if (!supabase) {
    return NextResponse.json(
      { error: 'Configure NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY dans .env.local.' },
      { status: 503 }
    );
  }

  try {
    const profileId = await getActiveProfileId();
    const body = await request.json();

    const diet: DietType =
      typeof body.diet === 'string' && VALID_DIETS.includes(body.diet as DietType)
        ? (body.diet as DietType)
        : 'omnivore';

    const drinksCoffeeOrTea =
      typeof body.drinksCoffeeOrTea === 'boolean' ? body.drinksCoffeeOrTea : true;

    const coffeeTime =
      typeof body.coffeeTime === 'string' && /^\d{2}:\d{2}$/.test(body.coffeeTime)
        ? body.coffeeTime
        : '08:00';

    const lunchTime =
      typeof body.lunchTime === 'string' && /^\d{2}:\d{2}$/.test(body.lunchTime)
        ? body.lunchTime
        : '12:30';

    const nutrients: NutrientId[] = Array.isArray(body.nutrients)
      ? body.nutrients.filter((id: unknown): id is NutrientId =>
          typeof id === 'string' && VALID_NUTRIENTS.includes(id as NutrientId)
        )
      : [];

    const { error: upsertError } = await supabase
      .from('user_profiles')
      .upsert({
        id: profileId,
        diet,
        drinks_coffee_or_tea: drinksCoffeeOrTea,
        coffee_time: coffeeTime,
        lunch_time: lunchTime,
        updated_at: new Date().toISOString(),
      });

    if (upsertError) {
      return NextResponse.json({ error: upsertError.message }, { status: 500 });
    }

    const { error: deleteError } = await supabase
      .from('user_deficiencies')
      .delete()
      .eq('profile_id', profileId);

    if (deleteError) {
      return NextResponse.json({ error: deleteError.message }, { status: 500 });
    }

    if (nutrients.length > 0) {
      const rowsToInsert = nutrients.map((nutrientId) => ({
        profile_id: profileId,
        nutrient_id: nutrientId,
      }));

      const { error: insertError } = await supabase
        .from('user_deficiencies')
        .insert(rowsToInsert);

      if (insertError) {
        return NextResponse.json({ error: insertError.message }, { status: 500 });
      }
    }

    return NextResponse.json({ ok: true, savedNutrients: nutrients }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Corps de requête invalide.' }, { status: 400 });
  }
}