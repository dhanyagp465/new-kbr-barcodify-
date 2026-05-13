export interface HealthProfile {
  name?: string;
  age?: number;
  heightCm?: number;
  weightKg?: number;
  sex?: "male" | "female" | "other";
  activityLevel?: "sedentary" | "light" | "moderate" | "active";
  goal?: "lose" | "maintain" | "gain";
  allergies: string[]; // e.g. ["peanut","gluten","dairy","soy","egg","shellfish"]
  conditions: string[]; // e.g. ["diabetes","hypertension","cholesterol","celiac"]
  dietary: string[]; // e.g. ["vegan","vegetarian","halal","kosher"]
}

const KEY = "barcodeify.healthProfile";

export const defaultProfile: HealthProfile = {
  allergies: [],
  conditions: [],
  dietary: [],
};

export function loadProfile(): HealthProfile {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultProfile;
    return { ...defaultProfile, ...JSON.parse(raw) };
  } catch {
    return defaultProfile;
  }
}

export function saveProfile(p: HealthProfile) {
  localStorage.setItem(KEY, JSON.stringify(p));
  window.dispatchEvent(new CustomEvent("healthProfileUpdated"));
}

export function calcBMI(p: HealthProfile): { bmi: number | null; category: string } {
  if (!p.heightCm || !p.weightKg) return { bmi: null, category: "—" };
  const m = p.heightCm / 100;
  const bmi = +(p.weightKg / (m * m)).toFixed(1);
  let category = "Healthy";
  if (bmi < 18.5) category = "Underweight";
  else if (bmi < 25) category = "Healthy";
  else if (bmi < 30) category = "Overweight";
  else category = "Obese";
  return { bmi, category };
}

export interface PersonalAdvice {
  suitability: "good" | "ok" | "avoid";
  warnings: string[];
  positives: string[];
}

const ALLERGEN_KEYWORDS: Record<string, string[]> = {
  peanut: ["peanut", "groundnut", "arachis"],
  treenut: ["almond", "cashew", "hazelnut", "walnut", "pecan", "pistachio"],
  gluten: ["wheat", "barley", "rye", "gluten", "spelt", "malt"],
  dairy: ["milk", "lactose", "whey", "casein", "butter", "cheese", "cream"],
  soy: ["soy", "soya", "soybean"],
  egg: ["egg", "albumin"],
  shellfish: ["shrimp", "crab", "lobster", "prawn", "shellfish"],
  fish: ["fish", "anchovy", "salmon", "tuna", "cod"],
  sesame: ["sesame", "tahini"],
};

const NON_VEGAN = ["milk", "egg", "honey", "gelatin", "whey", "casein", "lard", "anchovy", "fish", "meat", "chicken", "beef", "pork"];

export function personalizeProduct(
  profile: HealthProfile,
  ingredients: string,
  nutriments: { sugars: number; salt: number; fat: number; proteins: number; fiber: number; energy: number }
): PersonalAdvice {
  const ing = (ingredients || "").toLowerCase();
  const warnings: string[] = [];
  const positives: string[] = [];
  let suitability: PersonalAdvice["suitability"] = "good";

  // Allergies — hard avoid
  for (const a of profile.allergies) {
    const keys = ALLERGEN_KEYWORDS[a] || [a];
    if (keys.some((k) => ing.includes(k))) {
      warnings.push(`Contains ${a} (allergy)`);
      suitability = "avoid";
    }
  }

  // Dietary preferences
  if (profile.dietary.includes("vegan") && NON_VEGAN.some((k) => ing.includes(k))) {
    warnings.push("Not vegan");
    if (suitability !== "avoid") suitability = "avoid";
  }
  if (profile.dietary.includes("vegetarian") && ["meat", "chicken", "beef", "pork", "fish", "gelatin"].some((k) => ing.includes(k))) {
    warnings.push("Not vegetarian");
    if (suitability !== "avoid") suitability = "avoid";
  }

  // Conditions — graded
  if (profile.conditions.includes("diabetes") && nutriments.sugars > 10) {
    warnings.push(`High sugar (${nutriments.sugars}g) — diabetes`);
    if (suitability === "good") suitability = "ok";
    if (nutriments.sugars > 20) suitability = "avoid";
  }
  if (profile.conditions.includes("hypertension") && nutriments.salt > 1.0) {
    warnings.push(`High salt (${nutriments.salt}g) — hypertension`);
    if (suitability === "good") suitability = "ok";
    if (nutriments.salt > 1.5) suitability = "avoid";
  }
  if (profile.conditions.includes("cholesterol") && nutriments.fat > 17.5) {
    warnings.push(`High fat (${nutriments.fat}g) — cholesterol`);
    if (suitability === "good") suitability = "ok";
  }
  if (profile.conditions.includes("celiac") && ALLERGEN_KEYWORDS.gluten.some((k) => ing.includes(k))) {
    warnings.push("Contains gluten — celiac");
    suitability = "avoid";
  }

  // Goal-based positives
  if (profile.goal === "lose" && nutriments.energy > 0 && nutriments.energy < 150) positives.push("Low calorie");
  if (profile.goal === "gain" && nutriments.proteins > 10) positives.push("High protein");
  if (nutriments.fiber > 6) positives.push("High fiber");
  if (nutriments.proteins > 15) positives.push("Protein-rich");

  return { suitability, warnings, positives };
}

// Healthy Coins
const COINS_KEY = "barcodeify.coins";
const EARNED_KEY = "barcodeify.coinsEarned";
const REDEEMED_KEY = "barcodeify.coinsRedeemed";
const SCANNED_KEY = "barcodeify.coinsScanned"; // dedupe by barcode

export interface CoinStats {
  current: number;
  earned: number;
  redeemed: number;
  valueInINR: number;
}

export function getCoins(): number {
  return Number(localStorage.getItem(COINS_KEY) || 0);
}

export function getCoinStats(): CoinStats {
  const current = getCoins();
  const earned = Number(localStorage.getItem(EARNED_KEY) || 0);
  const redeemed = Number(localStorage.getItem(REDEEMED_KEY) || 0);
  return {
    current,
    earned,
    redeemed,
    valueInINR: current * 0.5 // 10 coins = 5rs, so 1 coin = 0.5rs
  };
}

export function awardCoins(barcode: string): number {
  let scanned: string[] = [];
  try {
    const raw = localStorage.getItem(SCANNED_KEY);
    if (raw) scanned = JSON.parse(raw);
    if (!Array.isArray(scanned)) scanned = [];
  } catch (e) {
    console.error("Failed to parse scanned products:", e);
    scanned = [];
  }
  
  if (scanned.includes(barcode)) return 0;
  
  const award = 10; // Flat 10 coins per scan as requested
  
  const currentTotal = getCoins() + award;
  const earnedTotal = Number(localStorage.getItem(EARNED_KEY) || 0) + award;
  
  localStorage.setItem(COINS_KEY, String(currentTotal));
  localStorage.setItem(EARNED_KEY, String(earnedTotal));
  localStorage.setItem(SCANNED_KEY, JSON.stringify([...scanned, barcode]));
  
  window.dispatchEvent(new CustomEvent("coinsUpdated"));
  return award;
}

export function redeemCoins(amount: number): boolean {
  const current = getCoins();
  if (current < amount || amount < 100) return false;
  
  const nextTotal = current - amount;
  const redeemedTotal = Number(localStorage.getItem(REDEEMED_KEY) || 0) + amount;
  
  localStorage.setItem(COINS_KEY, String(nextTotal));
  localStorage.setItem(REDEEMED_KEY, String(redeemedTotal));
  
  window.dispatchEvent(new CustomEvent("coinsUpdated"));
  return true;
}