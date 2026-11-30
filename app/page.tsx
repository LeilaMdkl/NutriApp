'use client';

import { useState, useMemo } from 'react';
import {
  NUTRIENT_RULES,
  NutrientId,
  DietType,
} from '@/lib/nutrients-rules';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const DIET_LABELS: Record<DietType, string> = {
  omnivore: 'Omnivore',
  pescatarian: 'Pescétarien',
  vegetarian: 'Végétarien',
  vegan: 'Végétalien',
};

export default function NutriAppCoach() {
  const [selectedNutrients, setSelectedNutrients] = useState<NutrientId[]>(['iron', 'vit_d']);
  const [diet, setDiet] = useState<DietType>('omnivore');
  const [drinksCoffeeOrTea, setDrinksCoffeeOrTea] = useState<boolean>(true);

  const toggleNutrient = (id: NutrientId) => {
    setSelectedNutrients((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Détection intelligente des conflits entre nutriments sélectionnés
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

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-900 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* En-tête */}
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

        {/* Étape 1 : Profil & Carences */}
        <Card>
          <CardHeader>
            <CardTitle>1. Tes carences & habitudes</CardTitle>
            <CardDescription>
              Aucune donnée médicale n’est stockée en ligne : tout est calculé directement sur ton appareil.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Sélection des carences */}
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

            {/* Régime alimentaire */}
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

            {/* Habitude Café / Thé */}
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
          </CardContent>
        </Card>

        {/* Alertes croisées intelligentes */}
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
                  • {alert}
                </p>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Résultats détaillés par carence */}
        {selectedNutrients.length === 0 ? (
          <p className="text-center text-zinc-500 py-8">
            Sélectionne au moins une carence ci-dessus pour générer tes recommandations.
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {selectedNutrients.map((id) => {
              const rule = NUTRIENT_RULES[id];
              const compatibleFoods = rule.topFoods.filter((f) => f.diets.includes(diet));
              const compatibleCombos = rule.mealCombos.filter((c) => c.diets.includes(diet));

              return (
                <Card key={id} className="flex flex-col justify-between">
                  <CardHeader>
                    <CardTitle className="text-xl text-emerald-800">{rule.name}</CardTitle>
                    <CardDescription>{rule.shortDesc}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-5 text-sm">
                    {/* Top aliments */}
                    <div>
                      <h3 className="font-semibold mb-1.5">Aliments à privilégier ({DIET_LABELS[diet]})</h3>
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
                    </div>

                    {/* Boosters */}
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

                    {/* Inhibiteurs */}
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

                    {/* Combo repas */}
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

                    {/* Conseil complément */}
                    <div className="pt-2 border-t text-xs text-zinc-600">
                      <strong>Si tu prends un complément :</strong> {rule.supplementTip}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Mention légale claire */}
        <footer className="text-xs text-zinc-500 border-t pt-4">
          Outil d’information nutritionnelle et d’organisation culinaire. Ne remplace pas un avis médical : valide toujours la posologie de tes compléments avec ton médecin ou pharmacien.
        </footer>
      </div>
    </main>
  );
}