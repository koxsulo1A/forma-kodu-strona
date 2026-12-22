// Czy strona potrzebuje okienka zgód (decyzje 2C + 8C, 24.11.2026): tylko gdy jest GA4.
// Jedno źródło dla okienka (BanerZgod) i przycisku „Ustawienia cookies” w stopce. Opinie (01.12) są częścią strony i zgody nie wymagają.
import { getEntry } from 'astro:content';

export async function ustawieniaZgod() {
  const seoG = (await getEntry('seoGlobalne', 'seo'))!.data;
  const ga4 = /^G-[A-Z0-9]{6,12}$/.test(seoG.ga4_id) ? seoG.ga4_id : '';
  return { ga4, potrzebne: !!ga4 };
}
