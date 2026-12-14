// Adres biura w jednym zapisie, tak jak znacznik {{adres}} (src/lib/zmienne.mjs): „ul. Prądzyńskiego 3, 50-434 Wrocław”.
// Stopka, klauzule formularzy, polityka i Profil Firmy w Google mają mieć ten sam zapis (NAP, R-006).
export function adresPelny(firma: { adres: { ulica: string; kod: string; miasto: string } }): string {
  return `ul. ${firma.adres.ulica}, ${firma.adres.kod} ${firma.adres.miasto}`;
}

// Godziny biura do wyświetlenia: „Mo-Fr 09:00-17:00” → „pn–pt 9–17” (półpauza w zakresach, bez zer wiodących).
export function godzinyBiura(firma: { godziny_otwarcia: string[] }): string {
  return firma.godziny_otwarcia
    .map((g) => g.replace('Mo-Fr', 'pn–pt').replace(/(\d\d):00-(\d\d):00/, (_, a, b) => `${Number(a)}–${Number(b)}`).replace(/(\d\d):00/g, (_, h) => String(Number(h))))
    .join(', ');
}
