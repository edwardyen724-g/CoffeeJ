

export enum BrewMethod {
  V60 = 'V60',
  Aeropress = 'Aeropress',
  FrenchPress = 'French Press',
  Chemex = 'Chemex',
  Espresso = 'Espresso',
  MokaPot = 'Moka Pot',
  KalitaWave = 'Kalita Wave'
}

export enum RoastLevel {
  Light = 'Light',
  MediumLight = 'Medium-Light',
  Medium = 'Medium',
  MediumDark = 'Medium-Dark',
  Dark = 'Dark'
}

export interface CoffeeBean {
  id: string;
  name: string;
  roaster: string;
  origin: string;
  roastLevel: RoastLevel;
  process?: string;
  roastDate?: string; // ISO Date string YYYY-MM-DD
  tastingNotes: string[];
  imageUrl?: string;
  dateAdded: string;
  archived: boolean;
}

export interface Equipment {
  id: string;
  name: string;
  type: 'Brewer' | 'Grinder' | 'Kettle' | 'Scale' | 'Machine';
  imageUrl?: string;
}

export interface BrewStep {
  time: number; // Cumulative seconds from start of brew when this step ends
  instruction: string;
  waterAmount?: number; // grams cumulative
}

export interface Recipe {
  id: string;
  method: BrewMethod;
  style?: string; // e.g. "Iced Latte", "Flash Brew", "Standard"
  coffeeAmount: number; // grams
  waterAmount: number; // grams
  temperature: number; // celsius
  grindSize: string; // descriptive e.g. "Medium-Fine"
  steps: BrewStep[];
  description: string;
}

export interface TasteProfile {
  acidity: number; // 1-5
  sweetness: number;
  body: number;
  bitterness: number;
  finish: number;
}

export interface BrewLog {
  id: string;
  beanId: string;
  date: string;
  recipe: Recipe;
  rating: number; // 1-5
  notes: string;
  tasteProfile: TasteProfile;
  imageUrl?: string; // Photo of the finished cup
}

export type ViewState = 'HOME' | 'SCAN_BEAN' | 'SCAN_TOOL' | 'PRE_BREW' | 'BREW_GUIDE' | 'JOURNAL' | 'TOOLS' | 'BEAN_DETAILS' | 'ARCHIVE' | 'ROTATION_LIST' | 'BREW_METHOD_SELECTION';