'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  NUTRIENT_RULES,
  NutrientId,
  DietType,
} from '@/lib/nutrients-rules';
import { buildDailyTimeline, TimelineSlot } from '@/lib/timeline-planner';
import { getLocalDateKey, loadDailyChecklist } from '@/lib/daily-tracker';
import { filterFoodsByDietAndQuery } from '@/lib/food-filter';
import type { ShoppingItem } from '@/app/api/plan/route';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AuthBanner from '@/components/ui/AuthBanner';

const PREFS_STORAGE_KEY = 'nutriapp_prefs_v1';
const DAILY_STORAGE_KEY = 'nutriapp_daily_v1';

const DIET_LABELS: Record<DietType, string> = {
  omnivore: 'Omnivore',
  pescatarian: 'Pescétarien',
  vegetarian: 'Végétarien',
  vegan: 'Végétalien',
};

const TONE_STYLES: Record<TimelineSlot['tone'], string> = {
  emerald: 'border-emerald-200 bg-emerald-50/80 text-emerald-950',
  amber: 'border-amber-200 bg-amber-50/80 text-amber-950',
  sky: 'border-sky-200 bg-sky-50/80 text-sky-950',
};

export default function NutriAppCoach() {
  const [selectedNutrients, setSelectedNutrients] = useState<NutrientId[]>(['iron', 'vit_d']);
  const [diet, setDiet] = useState<DietType>('omnivore');
  const [drinksCoffeeOrTea, setDrinksCoffeeOrTea] = useState<boolean>(true);
  const [coffeeTime, setCoffeeTime] = useState<string>('08:00');
  const [lunchTime, setLunchTime] = useState<string>('12:30');
  const [foodSearch, setFoodSearch] = useState<string>('');
  const [isHydrated, setIsHydrated] = useState<boolean>(false);

  const [todayKey, setTodayKey] = useState<string>('');
  const [completedDailyIds, setCompletedDailyIds] = useState<string[]>([]);

  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);
  const [checkedItems, setCheckedItems] = useState<string[]>([]);
  const [isLoadingPlan, setIsLoadingPlan] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const [isSyncingDb, setIsSyncingDb] = useState<boolean>(false);
  const [dbStatusMessage, setDbStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    const currentDateKey = getLocalDateKey();
    setTodayKey(currentDateKey);

    try {
      const rawPrefs = window.localStorage.getItem(PREFS_STORAGE_KEY);
      if (rawPrefs) {
        const parsed = JSON.parse(rawPrefs);
        if (Array.isArray(parsed.selectedNutrients)) {
          setSelectedNutrients(parsed.selectedNutrients);
        }
        if (parsed.diet && parsed.diet in DIET_LABELS) {
          setDiet(parsed.diet);
        }
        if (typeof parsed.drinksCoffeeOrTea === 'boolean') {
          setDrinksCoffeeOrTea(parsed.drinksCoffeeOrTea);
        }
        if (typeof parsed.coffeeTime === 'string') {
          setCoffeeTime(parsed.coffeeTime);
        }
        if (typeof parsed.lunchTime === 'string') {
          setLunchTime(parsed.lunchTime);
        }
      }

      const rawDaily = window.localStorage.getItem(DAILY_STORAGE_KEY);
      setCompletedDailyIds(loadDailyChecklist(rawDaily, currentDateKey));
    } catch {
      // Ignore si localStorage indisponible
    } finally {
      setIsHydrated(true);
    }

    fetch('/api/profile')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || !data.connected) return;
        if (data.profile) {
          if (data.profile.diet && data.profile.diet in DIET_LABELS) {
            setDiet(data.profile.diet);
          }
          if (typeof data.profile.drinks_coffee_or_tea === 'boolean') {
            setDrinksCoffeeOrTea(data.profile.drinks_coffee_or_tea);
          }
          if (typeof data.profile.coffee_time === 'string') {
            setCoffeeTime(data.profile.coffee_time);
          }
          if (typeof data.profile.lunch_time === 'string') {
            setLunchTime(data.profile.lunch_time);
          }
        }
        if (Array.isArray(data.nutrients)) {
          setSelectedNutrients(data.nutrients);
        }
      })
      .catch(() => {
        // Garde les préférences locales en cas d'indisponibilité réseau
      });

    fetch(`/api/daily-logs?date=${currentDateKey}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.completedIds)) {
          setCompletedDailyIds(data.completedIds);
        }
      })
      .catch(() => {
        // Garde les données locales en cas d'indisponibilité réseau
      });
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(
        PREFS_STORAGE_KEY,
        JSON.stringify({
          selectedNutrients,
          diet,
          drinksCoffeeOrTea,
          coffeeTime,
          lunchTime,
        })
      );
    } catch {
      // Ignore si quota dépassé
    }
  }, [selectedNutrients, diet, drinksCoffeeOrTea, coffeeTime, lunchTime, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(
        DAILY_STORAGE_KEY,
        JSON.stringify({
          dateKey: todayKey,
          completedIds: completedDailyIds,
        })
      );
    } catch {
      // Ignore si quota dépassé
    }
  }, [todayKey, completedDailyIds, isHydrated]);

  const toggleNutrient = (id: NutrientId) => {
    const nextNutrients = selectedNutrients.includes(id)
      ? selectedNutrients.filter((item) => item !== id)
      : [...selectedNutrients, id];

    setSelectedNutrients(nextNutrients);

    fetch('/api/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nutrients: nextNutrients,
        diet,
        drinksCoffeeOrTea,
        coffeeTime,
        lunchTime,
      }),
    }).catch(() => {
      // Garde la mise à jour locale même si le réseau échoue
    });
  };

  const toggleDailyTask = (taskId: string) => {
    const nextCompleted = !completedDailyIds.includes(taskId);

    setCompletedDailyIds((prev) =>
      nextCompleted ? [...prev, taskId] : prev.filter((id) => id !== taskId)
    );

    const dateKey = todayKey || getLocalDateKey();
    fetch('/api/daily-logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: dateKey,
        nutrientId: taskId,
        completed: nextCompleted,
      }),
    }).catch(() => {
      // Garde la mise à jour locale même si le réseau échoue
    });
  };

  const toggleCheckedItem = (name: string) => {
    setCheckedItems((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const handleGenerateShoppingList = async () => {
    setIsLoadingPlan(true);
    setApiError(null);

    try {
      const response = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nutrients: selectedNutrients,
          diet,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setApiError(data.error || 'Impossible de générer la liste.');
        setShoppingList([]);
        return;
      }

      setShoppingList(data.shoppingList);
      setCheckedItems([]);
    } catch {
      setApiError('Erreur réseau lors de la communication avec le serveur.');
    } finally {
      setIsLoadingPlan(false);
    }
  };

  const handleSaveToSupabase = async () => {
    setIsSyncingDb(true);
    setDbStatusMessage(null);

    try {
      const response = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nutrients: selectedNutrients,
          diet,
          drinksCoffeeOrTea,
          coffeeTime,
          lunchTime,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setDbStatusMessage(`⚠️ ${data.error || 'Erreur de sauvegarde BDD.'}`);
        return;
      }

      setDbStatusMessage('✅ Profil et carences enregistrés dans PostgreSQL (Supabase).');
    } catch {
      setDbStatusMessage('⚠️ Impossible de joindre /api/profile.');
    } finally {
      setIsSyncingDb(false);
    }
  };

  const crossAlerts = useMemo(() => {
    const alerts: string[] = [];
    if (selectedNutrients.includes('iron') && selectedNutrients.includes('zinc')) {
      alerts.push(
        'Conflit Fer + Zinc : Ne prends pas tes compléments de fer et de zinc en même temps (espace-les d’au moins 2h).'
      );
    }
    if (selectedNutrients.includes('iron') && drinksCoffeeOrTea) {
      alerts.push(
        'Alerte Café / Thé : Garde au moins 2 heures d’écart entre ton café/thé et tes repas riches en fer ou ton complément.'
      );
    }
    if (selectedNutrients.includes('vit_d') && selectedNutrients.includes('magnesium')) {
      alerts.push(
        'Synergie Vitamine D + Magnésium : Le magnésium aide ton corps à activer la vitamine D. Excellent duo !'
      );
    }
    return alerts;
  }, [selectedNutrients, drinksCoffeeOrTea]);

  const timelineSlots = useMemo(
    () =>
      buildDailyTimeline({
        hasIron: selectedNutrients.includes('iron'),
        hasVitD: selectedNutrients.includes('vit_d'),
        drinksCoffeeOrTea,
        coffeeTime,
        lunchTime,
      }),
    [selectedNutrients, drinksCoffeeOrTea, coffeeTime, lunchTime]
  );

  const completedCount = completedDailyIds.filter((id) =>
    timelineSlots.some((slot) => slot.id === id)
  ).length;

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-900 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <AuthBanner />
        <header className="space-y-2">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
            NutriApp • Coach Anti-Carences
          </span>
          <h1 className="text-3xl font-bold tracking-tight">
            Transforme ton bilan en plan d’action quotidien
          </h1>
          <p className="text-zinc-600">
            Coche les carences identifiées avec ton médecin pour obtenir les bons aliments, les synergies d’absorption et le timing idéal.
          </p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>1. Tes carences & habitudes</CardTitle>
            <CardDescription>
              Sauvegarde instantanée en local + synchronisation possible vers PostgreSQL (Supabase).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <p className="text-sm font-medium">Quelles carences veux-tu corriger ?</p>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(NUTRIENT_RULES) as NutrientId[]).map((id) => {
                  const active = selectedNutrients.includes(id);
                  return (
                    <Button
                      key={id}
                      type="button"
                      variant={active ? 'default' : 'outline'}
                      onClick={() => toggleNutrient(id)}
                      className={active ? 'bg-emerald-700 hover:bg-emerald-800' : ''}
                    >
                      {active ? '✓ ' : '+ '}
                      {NUTRIENT_RULES[id].name}
                    </Button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Ton régime alimentaire</p>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(DIET_LABELS) as DietType[]).map((d) => (
                  <Button
                    key={d}
                    type="button"
                    size="sm"
                    variant={diet === d ? 'default' : 'outline'}
                    onClick={() => setDiet(d)}
                  >
                    {DIET_LABELS[d]}
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-100">
              <div>
                <p className="text-sm font-medium">Consommes-tu du café ou du thé au quotidien ?</p>
                <p className="text-xs text-zinc-500">Utile pour calculer les fenêtres d’absorption du fer et du magnésium.</p>
              </div>
              <Button
                type="button"
                size="sm"
                variant={drinksCoffeeOrTea ? 'default' : 'outline'}
                onClick={() => setDrinksCoffeeOrTea(!drinksCoffeeOrTea)}
              >
                {drinksCoffeeOrTea ? 'Oui' : 'Non'}
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {drinksCoffeeOrTea && (
                <div className="space-y-1.5">
                  <label htmlFor="coffee-time" className="text-sm font-medium">
                    Heure de ton 1er café / thé
                  </label>
                  <Input
                    id="coffee-time"
                    type="time"
                    value={coffeeTime}
                    onChange={(e) => setCoffeeTime(e.target.value)}
                  />
                </div>
              )}
              <div className="space-y-1.5">
                <label htmlFor="lunch-time" className="text-sm font-medium">
                  Heure approximative du déjeuner
                </label>
                <Input
                  id="lunch-time"
                  type="time"
                  value={lunchTime}
                  onChange={(e) => setLunchTime(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="food-search" className="text-sm font-medium">
                Rechercher un aliment ou une précision (ex. lentilles, avocat, héminique)
              </label>
              <div className="flex gap-2">
                <Input
                  id="food-search"
                  type="text"
                  placeholder="Filtrer les aliments..."
                  value={foodSearch}
                  onChange={(e) => setFoodSearch(e.target.value)}
                />
                {foodSearch && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setFoodSearch('')}
                  >
                    Effacer
                  </Button>
                )}
              </div>
            </div>

            <div className="pt-2 border-t flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  onClick={handleGenerateShoppingList}
                  disabled={isLoadingPlan || selectedNutrients.length === 0}
                  className="bg-zinc-900 hover:bg-zinc-800"
                >
                  {isLoadingPlan ? 'Génération...' : 'Générer ma liste de courses'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleSaveToSupabase}
                  disabled={isSyncingDb}
                >
                  {isSyncingDb ? 'Sauvegarde...' : 'Sauvegarder sur Supabase'}
                </Button>
              </div>
            </div>

            {dbStatusMessage && (
              <p className="text-sm bg-zinc-100 p-3 rounded-lg border border-zinc-200">
                {dbStatusMessage}
              </p>
            )}

            {apiError && (
              <p className="text-sm text-rose-600 bg-rose-50 p-3 rounded-lg border border-rose-200">
                {apiError}
              </p>
            )}
          </CardContent>
        </Card>

        {shoppingList.length > 0 && (
          <Card className="border-emerald-200">
            <CardHeader>
              <CardTitle>Liste de courses optimisée ({shoppingList.length} articles)</CardTitle>
              <CardDescription>
                Clique sur un aliment pour le cocher pendant tes courses.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-2 sm:grid-cols-2">
                {shoppingList.map((item) => {
                  const isChecked = checkedItems.includes(item.name);
                  return (
                    <li key={item.name}>
                      <button
                        type="button"
                        onClick={() => toggleCheckedItem(item.name)}
                        className={`w-full text-left p-2.5 rounded-lg border transition flex items-start justify-between gap-2 ${
                          isChecked
                            ? 'bg-zinc-100 border-zinc-200 opacity-60 line-through'
                            : 'bg-white hover:bg-zinc-50 border-zinc-200'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-medium">{item.name}</p>
                          <p className="text-xs text-zinc-500">
                            {item.role} • {item.linkedNutrients.join(', ')}
                          </p>
                        </div>
                        <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-50 text-emerald-800">
                          {isChecked ? '✓' : 'À prendre'}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>
        )}

        {timelineSlots.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>2. Checklist & repères horaires du jour ({todayKey})</CardTitle>
                  <CardDescription>
                    Coche chaque étape réalisée : la progression se réinitialise automatiquement le lendemain.
                  </CardDescription>
                </div>
                <span className="text-xs font-mono font-semibold px-3 py-1 rounded-full bg-zinc-100 text-zinc-800">
                  {completedCount} / {timelineSlots.length} validés
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {timelineSlots.map((slot) => {
                const isDone = completedDailyIds.includes(slot.id);
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => toggleDailyTask(slot.id)}
                    className={`w-full text-left p-3 rounded-lg border transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      TONE_STYLES[slot.tone]
                    } ${isDone ? 'opacity-65' : ''}`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                      <span className="font-mono text-sm font-bold px-2.5 py-1 rounded bg-white/80 w-fit">
                        {slot.timeLabel}
                      </span>
                      <div className="space-y-0.5">
                        <p className={`text-sm font-semibold ${isDone ? 'line-through' : ''}`}>
                          {slot.title}
                        </p>
                        <p className="text-xs opacity-90">{slot.detail}</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded bg-white/90 w-fit">
                      {isDone ? '✓ Fait' : 'À valider'}
                    </span>
                  </button>
                );
              })}
            </CardContent>
          </Card>
        )}

        {crossAlerts.length > 0 && (
          <Card className="border-amber-300 bg-amber-50/70">
            <CardHeader>
              <CardTitle className="text-amber-900 text-lg">
                Règles prioritaires pour ton profil
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {crossAlerts.map((alert, idx) => (
                <p key={idx} className="text-sm text-amber-900">
- {alert}
                </p>
              ))}
            </CardContent>
          </Card>
        )}

        {selectedNutrients.length === 0 ? (
          <p className="text-center text-zinc-500 py-8">
            Sélectionne au moins une carence ci-dessus pour générer tes recommandations.
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {selectedNutrients.map((id) => {
              const rule = NUTRIENT_RULES[id];
              const compatibleFoods = filterFoodsByDietAndQuery(
                rule.topFoods,
                diet,
                foodSearch
              );
              const compatibleCombos = rule.mealCombos.filter((c) =>
                c.diets.includes(diet)
              );

              return (
                <Card key={id} className="flex flex-col justify-between">
                  <CardHeader>
                    <CardTitle className="text-xl text-emerald-800">{rule.name}</CardTitle>
                    <CardDescription>{rule.shortDesc}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-5 text-sm">
                    <div>
                      <h3 className="font-semibold mb-1.5">
                        Aliments à privilégier ({DIET_LABELS[diet]})
                      </h3>
                      {compatibleFoods.length === 0 ? (
                        <p className="text-xs text-zinc-500 italic">
                          Aucun aliment ne correspond à « {foodSearch} » pour ce régime.
                        </p>
                      ) : (
                        <ul className="space-y-1 text-zinc-700">
                          {compatibleFoods.map((food) => (
                            <li key={food.name} className="flex justify-between">
                              <span>{food.name}</span>
                              <span className="font-mono text-xs bg-zinc-100 px-2 py-0.5 rounded">
                                {food.amount}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="p-3 rounded-lg bg-emerald-50 text-emerald-950 space-y-1">
                      <h3 className="font-semibold">Boosters d’absorption</h3>
                      {rule.boosters.map((b) => (
                        <div key={b.nutrient}>
                          <p className="font-medium">
                            + {b.nutrient} ({b.examples.join(', ')})
                          </p>
                          <p className="text-xs text-emerald-800">{b.explanation}</p>
                        </div>
                      ))}
                    </div>

                    <div className="p-3 rounded-lg bg-rose-50 text-rose-950 space-y-1">
                      <h3 className="font-semibold">À éviter au même moment</h3>
                      {rule.inhibitors.map((inh) => (
                        <div key={inh.substance}>
                          <p className="font-medium">
                            {inh.substance} ({inh.examples.join(', ')})
                          </p>
                          <p className="text-xs text-rose-800">{inh.warning}</p>
                        </div>
                      ))}
                    </div>

                    {compatibleCombos.length > 0 && (
                      <div>
                        <h3 className="font-semibold mb-1">Idée d’assiette optimisée</h3>
                        {compatibleCombos.map((combo) => (
                          <div key={combo.title} className="p-2.5 border rounded-lg">
                            <p className="font-medium">{combo.title}</p>
                            <p className="text-xs text-zinc-600 mt-0.5">{combo.description}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="pt-2 border-t text-xs text-zinc-600">
                      <strong>Si tu prends un complément :</strong> {rule.supplementTip}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        <footer className="text-xs text-zinc-500 border-t pt-4">
          Outil d’information nutritionnelle et d’organisation culinaire. Ne remplace pas un avis médical : valide toujours la posologie de tes compléments avec ton médecin ou pharmacien.
        </footer>
      </div>
    </main>
  );
}