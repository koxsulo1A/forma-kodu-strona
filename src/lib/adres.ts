// Adres biura w jednym zapisie, tak jak znacznik {{adres}} (src/lib/zmienne.mjs): „ul. Prądzyńskiego 3, 50-434 Wrocław”.
// Stopka, klauzule formularzy, polityka i Profil Firmy w Google mają mieć ten sam zapis (NAP, R-006).
export function adresPelny(firma: { adres: { ulica: string; kod: string; miasto: string } }): string {
  return `ul. ${firma.adres.ulica}, ${firma.adres.kod} ${firma.adres.miasto}`;
}
