import { NextResponse } from 'next/server';
import { getServerSupabase, getActiveProfileId } from '@/lib/supabase-server';

export async function GET(request: Request) {
  const supabase = await getServerSupabase();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase non configuré.' }, { status: 500 });
  }

  const profileId = await getActiveProfileId();
  const { searchParams } = new URL(request.url);
  const logDate = searchParams.get('date') || new Date().toISOString().slice(0, 10);

  const { data, error } = await supabase
    .from('daily_logs')
    .select('nutrient_id')
    .eq('profile_id', profileId)
    .eq('log_date', logDate);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const completedIds = (data ?? []).map((row) => row.nutrient_id);
  return NextResponse.json({ completedIds });
}

export async function POST(request: Request) {
  const supabase = await getServerSupabase();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase non configuré.' }, { status: 500 });
  }

  const profileId = await getActiveProfileId();
  const body = await request.json();
  const { date, nutrientId, completed } = body as {
    date?: string;
    nutrientId?: string;
    completed?: boolean;
  };

  if (!date || !nutrientId || typeof completed !== 'boolean') {
    return NextResponse.json(
      { error: 'Paramètres manquants (date, nutrientId, completed).' },
      { status: 400 }
    );
  }

  if (completed) {
    const { error } = await supabase.from('daily_logs').upsert(
      {
        profile_id: profileId,
        log_date: date,
        nutrient_id: nutrientId,
      },
      { onConflict: 'profile_id,log_date,nutrient_id' }
    );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  } else {
    const { error } = await supabase
      .from('daily_logs')
      .delete()
      .eq('profile_id', profileId)
      .eq('log_date', date)
      .eq('nutrient_id', nutrientId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true });
}