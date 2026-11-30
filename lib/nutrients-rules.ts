export type NutrientId = 'iron' | 'vit_d' | 'vit_b12' | 'magnesium' | 'vit_b9' | 'zinc';

export type DietType = 'omnivore' | 'pescatarian' | 'vegetarian' | 'vegan';

export interface FoodSource {
  name: string;
  amount: string;
  diets: DietType[];
  note?: string;
}

export interface Booster {
  nutrient: string;
  examples: string[];
  explanation: string;
}

export interface Inhibitor {
  substance: string;
  examples: string[];
  delayHours: number;
  warning: string;
}

export interface MealCombo {
  title: string;
  description: string;
  diets: DietType[];
}

export interface NutrientRule {
  id: NutrientId;
  name: string;
  shortDesc: string;
  supplementTip: string;
  topFoods: FoodSource[];
  boosters: Booster[];
  inhibitors: Inhibitor[];
  mealCombos: MealCombo[];
}

export const NUTRIENT_RULES: Record<NutrientId, NutrientRule> = {
  iron: {
    id: 'iron',
    name: 'Fer',
    shortDesc: 'Transport de l’oxygène, énergie et réduction de la fatigue.',
    supplementTip: 'À prendre idéalement le matin à jeun ou 1h avant un repas avec de la vitamine C, loin du café/thé.',
    topFoods: [
      { name: 'Boudin noir cuit', amount: '22 mg / 100g', diets: ['omnivore'], note: 'Fer héminique très assimilable' },
      { name: 'Foie de veau ou volaille', amount: '8 à 10 mg / 100g', diets: ['omnivore'] },
      { name: 'Palourdes / Moules cuites', amount: '6 à 15 mg / 100g', diets: ['omnivore', 'pescatarian'] },
      { name: 'Graines de courge', amount: '8,8 mg / 100g', diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'] },
      { name: 'Lentilles cuites', amount: '3,3 mg / 100g', diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'] },
      { name: 'Tofu ferme', amount: '2,7 mg / 100g', diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'] },
    ],
    boosters: [
      {
        nutrient: 'Vitamine C',
        examples: ['Jus de citron frais', 'Poivron rouge cru', 'Kiwi', 'Persil frais', 'Brocoli vapeur'],
        explanation: 'Multiplie jusqu’à 3x l’absorption du fer d’origine végétale.'
      }
    ],
    inhibitors: [
      {
        substance: 'Tanins & Polyphénols',
        examples: ['Thé noir ou vert', 'Café', 'Infusions riches en tanins', 'Vin rouge'],
        delayHours: 2,
        warning: 'Réduit l’absorption du fer jusqu’à 60 %. Espacer d’au moins 2 heures.'
      },
      {
        substance: 'Calcium en grande quantité',
        examples: ['Lait', 'Yaourt', 'Fromage', 'Compléments de calcium'],
        delayHours: 2,
        warning: 'Le calcium entre en compétition avec le fer lors de la digestion.'
      }
    ],
    mealCombos: [
      {
        title: 'Salade de lentilles & poivrons crus citronnés',
        description: 'Le fer des lentilles est directement activé par la vitamine C du poivron cru et du citron.',
        diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan']
      },
      {
        title: 'Moules marinières & persil frais',
        description: 'Association naturelle de fer héminique et de vitamine C.',
        diets: ['omnivore', 'pescatarian']
      }
    ]
  },

  vit_d: {
    id: 'vit_d',
    name: 'Vitamine D',
    shortDesc: 'Immunité, santé osseuse, tonus musculaire.',
    supplementTip: 'Vitamine liposoluble : toujours la prendre pendant un repas contenant des graisses.',
    topFoods: [
      { name: 'Huile de foie de morue', amount: '250 µg / 100g', diets: ['omnivore', 'pescatarian'] },
      { name: 'Hareng, maquereau ou sardines', amount: '10 à 15 µg / 100g', diets: ['omnivore', 'pescatarian'] },
      { name: 'Saumon ou truite', amount: '8 à 12 µg / 100g', diets: ['omnivore', 'pescatarian'] },
      { name: 'Jaune d’œuf', amount: '3,2 µg / 100g', diets: ['omnivore', 'pescatarian', 'vegetarian'] },
      { name: 'Champignons exposés aux UV', amount: '2 à 10 µg / 100g', diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'] }
    ],
    boosters: [
      {
        nutrient: 'Lipides (Bonnes graisses)',
        examples: ['Huile d’olive ou de colza', 'Avocat', 'Noix / Amandes', 'Poissons gras'],
        explanation: 'Indispensables pour solubiliser et absorber la vitamine D dans l’intestin.'
      },
      {
        nutrient: 'Magnésium',
        examples: ['Amandes', 'Chocolat noir > 70 %', 'Céréales complètes'],
        explanation: 'Le magnésium est nécessaire pour convertir la vitamine D en sa forme active.'
      }
    ],
    inhibitors: [
      {
        substance: 'Prise à jeun sans lipides',
        examples: ['Grand verre d’eau seul le matin'],
        delayHours: 0,
        warning: 'Sans corps gras au même moment, l’absorption chute drastiquement.'
      }
    ],
    mealCombos: [
      {
        title: 'Tartine avocat, œuf mollet & graines',
        description: 'Les lipides de l’avocat maximisent l’assimilation de la vitamine D du jaune d’œuf (ou de ton complément).',
        diets: ['omnivore', 'pescatarian', 'vegetarian']
      },
      {
        title: 'Sardines à l’huile d’olive sur pain complet',
        description: 'Apport massif de vitamine D déjà baignée dans ses lipides d’absorption.',
        diets: ['omnivore', 'pescatarian']
      }
    ]
  },

  vit_b12: {
    id: 'vit_b12',
    name: 'Vitamine B12',
    shortDesc: 'Système nerveux, formation des globules rouges, énergie.',
    supplementTip: 'Privilégier la forme méthylcobalamine ou cyanocobalamine. Aucune source végétale fiable sans supplémentation.',
    topFoods: [
      { name: 'Foie (veau, agneau, volaille)', amount: '60 µg / 100g', diets: ['omnivore'] },
      { name: 'Palourdes / Huîtres / Moules', amount: '20 à 90 µg / 100g', diets: ['omnivore', 'pescatarian'] },
      { name: 'Maquereau / Sardines', amount: '9 à 15 µg / 100g', diets: ['omnivore', 'pescatarian'] },
      { name: 'Œufs entiers', amount: '1,1 µg / 100g', diets: ['omnivore', 'pescatarian', 'vegetarian'] },
      { name: 'Emmental / Fromages affinés', amount: '1,5 à 3 µg / 100g', diets: ['omnivore', 'pescatarian', 'vegetarian'] }
    ],
    boosters: [
      {
        nutrient: 'Vitamine B9 (Folates)',
        examples: ['Épinards', 'Mâche', 'Asperges', 'Pois chiches'],
        explanation: 'Travaille en duo avec la B12 pour la synthèse de l’ADN et des globules rouges.'
      }
    ],
    inhibitors: [
      {
        substance: 'Mégadoses de Vitamine C simultanées',
        examples: ['Complément de vitamine C > 1000 mg pris au même instant'],
        delayHours: 2,
        warning: 'De très fortes doses de vitamine C en comprimé peuvent dégrader la B12 dans l’estomac.'
      }
    ],
    mealCombos: [
      {
        title: 'Omelette aux épinards frais & fromage',
        description: 'Associe la B12 des œufs et du fromage avec les folates (B9) des épinards.',
        diets: ['omnivore', 'pescatarian', 'vegetarian']
      }
    ]
  },

  magnesium: {
    id: 'magnesium',
    name: 'Magnésium',
    shortDesc: 'Gestion du stress, sommeil, récupération musculaire.',
    supplementTip: 'Privilégier le bisglycinate ou citrate de magnésium (meilleure tolérance digestive) le soir ou réparti dans la journée.',
    topFoods: [
      { name: 'Graines de courge / tournesol', amount: '500 mg / 100g', diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'] },
      { name: 'Chocolat noir 85 %', amount: '200 mg / 100g', diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'] },
      { name: 'Amandes & Noix du Brésil', amount: '250 mg / 100g', diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'] },
      { name: 'Sarrasin / Quinoa cuit', amount: '65 à 85 mg / 100g', diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'] },
      { name: 'Épinards cuits', amount: '80 mg / 100g', diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'] }
    ],
    boosters: [
      {
        nutrient: 'Vitamine B6 & Taurine',
        examples: ['Banane', 'Saumon', 'Pois chiches', 'Pistaches'],
        explanation: 'Facilite l’entrée du magnésium à l’intérieur des cellules.'
      }
    ],
    inhibitors: [
      {
        substance: 'Excès de caféine ou d’alcool',
        examples: ['Cafés multiples', 'Sodas caféinés'],
        delayHours: 2,
        warning: 'Augmente l’élimination urinaire du magnésium.'
      }
    ],
    mealCombos: [
      {
        title: 'Bowl sarrasin, épinards, pois chiches & graines de courge',
        description: 'Un concentré de magnésium et de vitamine B6 pour une assimilation cellulaire optimale.',
        diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan']
      }
    ]
  },

  vit_b9: {
    id: 'vit_b9',
    name: 'Vitamine B9 (Folates)',
    shortDesc: 'Renouvellement cellulaire, énergie, équilibre nerveux.',
    supplementTip: 'Sensible à la chaleur : privilégier les légumes verts crus ou cuits brièvement à la vapeur.',
    topFoods: [
      { name: 'Foie de volaille', amount: '580 µg / 100g', diets: ['omnivore'] },
      { name: 'Épinards crus / Mâche / Cresson', amount: '140 à 190 µg / 100g', diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'] },
      { name: 'Lentilles & Pois chiches cuits', amount: '170 µg / 100g', diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'] },
      { name: 'Asperges / Brocoli vapeur', amount: '110 à 150 µg / 100g', diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'] }
    ],
    boosters: [
      {
        nutrient: 'Vitamine C & B12',
        examples: ['Agrumes', 'Poivrons', 'Œufs'],
        explanation: 'La vitamine C protège les folates de l’oxydation et la B12 les active.'
      }
    ],
    inhibitors: [
      {
        substance: 'Cuisson prolongée à l’eau',
        examples: ['Légumes bouillis longtemps'],
        delayHours: 0,
        warning: 'La vitamine B9 est hydrosoluble et détruite par la chaleur excessive.'
      }
    ],
    mealCombos: [
      {
        title: 'Salade de mâche, pois chiches, avocat & agrumes',
        description: '100 % cru ou déjà cuit, zéro perte de folates à la cuisson.',
        diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan']
      }
    ]
  },

  zinc: {
    id: 'zinc',
    name: 'Zinc',
    shortDesc: 'Immunité, cicatrisation, santé de la peau et des cheveux.',
    supplementTip: 'À prendre à distance du fer et du calcium (compétition d’absorption).',
    topFoods: [
      { name: 'Huîtres', amount: '20 à 40 mg / 100g', diets: ['omnivore', 'pescatarian'] },
      { name: 'Bœuf braisé', amount: '8 mg / 100g', diets: ['omnivore'] },
      { name: 'Graines de courge & Sésame', amount: '7,5 mg / 100g', diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan'] },
      { name: 'Comté / Morbier', amount: '4 mg / 100g', diets: ['omnivore', 'pescatarian', 'vegetarian'] }
    ],
    boosters: [
      {
        nutrient: 'Protéines & Trempage des graines',
        examples: ['Trempage des légumineuses/graines avant cuisson'],
        explanation: 'Réduit l’acide phytique qui bloque le zinc végétal.'
      }
    ],
    inhibitors: [
      {
        substance: 'Compléments de Fer ou Calcium',
        examples: ['Gélule de fer prise au même repas'],
        delayHours: 2,
        warning: 'Le fer et le zinc utilisent les mêmes transporteurs intestinaux.'
      }
    ],
    mealCombos: [
      {
        title: 'Houmous maison (pois chiches + tahini sésame)',
        description: 'Le sésame et les pois chiches trempés libèrent un zinc bien plus biodisponible.',
        diets: ['omnivore', 'pescatarian', 'vegetarian', 'vegan']
      }
    ]
  }
};