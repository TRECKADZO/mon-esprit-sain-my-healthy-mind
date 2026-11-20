// Liste partagée des pays francophones (Afrique, Europe, Amérique, Caraïbes)
export const COUNTRIES = [
  { code: "DZ", fr: "Algérie", en: "Algeria", flag: "🇩🇿" },
  { code: "BE", fr: "Belgique", en: "Belgium", flag: "🇧🇪" },
  { code: "BJ", fr: "Bénin", en: "Benin", flag: "🇧🇯" },
  { code: "BF", fr: "Burkina Faso", en: "Burkina Faso", flag: "🇧🇫" },
  { code: "BI", fr: "Burundi", en: "Burundi", flag: "🇧🇮" },
  { code: "CM", fr: "Cameroun", en: "Cameroon", flag: "🇨🇲" },
  { code: "CA", fr: "Canada", en: "Canada", flag: "🇨🇦" },
  { code: "CF", fr: "République centrafricaine", en: "Central African Republic", flag: "🇨🇫" },
  { code: "KM", fr: "Comores", en: "Comoros", flag: "🇰🇲" },
  { code: "CG", fr: "Congo-Brazzaville", en: "Congo-Brazzaville", flag: "🇨🇬" },
  { code: "CD", fr: "RD Congo", en: "DR Congo", flag: "🇨🇩" },
  { code: "CI", fr: "Côte d'Ivoire", en: "Ivory Coast", flag: "🇨🇮" },
  { code: "DJ", fr: "Djibouti", en: "Djibouti", flag: "🇩🇯" },
  { code: "FR", fr: "France", en: "France", flag: "🇫🇷" },
  { code: "GA", fr: "Gabon", en: "Gabon", flag: "🇬🇦" },
  { code: "GN", fr: "Guinée", en: "Guinea", flag: "🇬🇳" },
  { code: "HT", fr: "Haïti", en: "Haiti", flag: "🇭🇹" },
  { code: "LU", fr: "Luxembourg", en: "Luxembourg", flag: "🇱🇺" },
  { code: "MG", fr: "Madagascar", en: "Madagascar", flag: "🇲🇬" },
  { code: "ML", fr: "Mali", en: "Mali", flag: "🇲🇱" },
  { code: "MA", fr: "Maroc", en: "Morocco", flag: "🇲🇦" },
  { code: "MR", fr: "Mauritanie", en: "Mauritania", flag: "🇲🇷" },
  { code: "MU", fr: "Maurice", en: "Mauritius", flag: "🇲🇺" },
  { code: "MC", fr: "Monaco", en: "Monaco", flag: "🇲🇨" },
  { code: "NE", fr: "Niger", en: "Niger", flag: "🇳🇪" },
  { code: "RW", fr: "Rwanda", en: "Rwanda", flag: "🇷🇼" },
  { code: "SN", fr: "Sénégal", en: "Senegal", flag: "🇸🇳" },
  { code: "SC", fr: "Seychelles", en: "Seychelles", flag: "🇸🇨" },
  { code: "CH", fr: "Suisse", en: "Switzerland", flag: "🇨🇭" },
  { code: "TD", fr: "Tchad", en: "Chad", flag: "🇹🇩" },
  { code: "TG", fr: "Togo", en: "Togo", flag: "🇹🇬" },
  { code: "TN", fr: "Tunisie", en: "Tunisia", flag: "🇹🇳" },
];

export const getCountryName = (code, language = "fr") => {
  const country = COUNTRIES.find((c) => c.code === code);
  if (!country) return code;
  return language === "fr" ? country.fr : country.en;
};

export const getCountryFlag = (code) =>
  COUNTRIES.find((c) => c.code === code)?.flag || "🌍";