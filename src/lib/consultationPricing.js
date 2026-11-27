// Fourchette de prix imposée pour les consultations (tous types confondus)
export const MIN_CONSULTATION_PRICE = 10000;
export const MAX_CONSULTATION_PRICE = 25000;

export const PRICE_RANGE_LABEL = "10 000 à 25 000 FCFA";

export const isPriceInRange = (value) => {
  const n = Number(value);
  return Number.isFinite(n) && n >= MIN_CONSULTATION_PRICE && n <= MAX_CONSULTATION_PRICE;
};