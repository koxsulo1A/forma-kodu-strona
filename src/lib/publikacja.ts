// Jedna flaga publikacji (R-060). Importują ją Seo.astro (meta robots) i Opinie.astro (podgląd opinii).
// TYMCZASOWE (Kacper 02.12): cała strona z noindex do czasu domknięcia zaślepek i dat.
// Po publikacji ustaw false (i usuń wpis X-Robots-Tag z public/_headers). Przy false podgląd opinii się nie włącza.
export const TYMCZASOWY_NOINDEX = true;
