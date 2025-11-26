
import { CoffeeBean, Equipment, BrewMethod, RoastLevel, BrewLog } from './types';

export const INITIAL_EQUIPMENT: Equipment[] = [
  { id: '1', name: 'Hario V60', type: 'Brewer', imageUrl: 'https://picsum.photos/200/200?random=1' },
  { id: '2', name: 'Baratza Encore', type: 'Grinder', imageUrl: 'https://picsum.photos/200/200?random=2' },
];

export const MOCK_BEANS: CoffeeBean[] = [
  {
    id: 'b1',
    name: 'Ethiopia Yirgacheffe',
    roaster: 'Blue Bottle',
    origin: 'Ethiopia',
    roastLevel: RoastLevel.Light,
    process: 'Washed',
    roastDate: new Date(Date.now() - 1209600000).toISOString().split('T')[0], // 2 weeks ago
    tastingNotes: ['Jasmine', 'Lemon', 'Honey'],
    dateAdded: new Date().toISOString(),
    imageUrl: 'https://picsum.photos/300/300?random=3',
    archived: false
  },
  {
    id: 'b2',
    name: 'Colombia Huila',
    roaster: 'Stumptown',
    origin: 'Colombia',
    roastLevel: RoastLevel.Medium,
    process: 'Washed',
    roastDate: new Date(Date.now() - 2592000000).toISOString().split('T')[0], // 30 days ago
    tastingNotes: ['Caramel', 'Nutty', 'Orange'],
    dateAdded: new Date(Date.now() - 86400000).toISOString(),
    imageUrl: 'https://picsum.photos/300/300?random=4',
    archived: false
  }
];

export const MOCK_LOGS: BrewLog[] = [
  {
    id: 'l1',
    beanId: 'b1',
    date: new Date().toISOString(),
    rating: 4.5,
    notes: 'Really distinct floral notes today. Grinded slightly finer.',
    tasteProfile: { acidity: 4, sweetness: 4, body: 2, bitterness: 1, finish: 4 },
    recipe: {
        id: 'r1',
        method: BrewMethod.V60,
        style: 'Standard Pour Over',
        coffeeAmount: 20,
        waterAmount: 320,
        temperature: 96,
        grindSize: 'Medium-Fine',
        description: 'Standard V60 Pour Over',
        steps: []
    }
  }
];

export const GEAR_CATALOG: Record<string, string[]> = {
  Brewer: ['Hario V60', 'Chemex', 'Aeropress', 'Kalita Wave', 'Origami Dripper', 'French Press', 'Moka Pot', 'Generic Brewer'],
  Grinder: ['Baratza Encore', 'Fellow Ode', 'Commandante C40', 'Timemore C2', 'Niche Zero', 'Generic Hand Grinder', 'Generic Electric Grinder'],
  Kettle: ['Fellow Stagg', 'Hario Buono', 'Brewista Artisan', 'Generic Gooseneck', 'Generic Electric Kettle'],
  Scale: ['Acaia Pearl', 'Hario Scale', 'Timemore Black Mirror', 'Generic Kitchen Scale'],
  Machine: ['Breville Barista Express', 'Gaggia Classic', 'La Marzocco Linea Mini', 'Rancilio Silvia', 'Generic Espresso Machine']
};

// Maps Equipment Type to potential drink styles
export const DRINK_STYLES: Record<string, string[]> = {
    'Machine': ['Espresso', 'Americano', 'Latte', 'Cappuccino', 'Flat White', 'Cortado', 'Iced Latte', 'Iced Americano', 'Lungo'],
    'Brewer': ['Standard Brew', 'Japanese Iced (Flash Brew)', 'Strong Concentrate', 'Bypass Brew'],
    'French Press': ['Immersion', 'Cold Brew', 'French Press Concentrate'],
    'Aeropress': ['Standard Plunge', 'Inverted Method', 'Espresso-Style (Concentrate)', 'Iced Aeropress'],
    'Moka Pot': ['Stovetop Espresso', 'Cuban Coffee', 'Iced Moka']
};
