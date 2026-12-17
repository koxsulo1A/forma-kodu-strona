// Realizacje widoczne na stronie: bez „przykładów układu” (Kacper 01.12) i bez wpisów z polem `ukryta` (R-049).
import { getCollection, type CollectionEntry } from 'astro:content';

export const widoczna = (r: CollectionEntry<'realizacje'>) => r.data.typ !== 'przykład układu' && !r.data.ukryta;
export const realizacjeWidoczne = async () => (await getCollection('realizacje')).filter(widoczna);

// R-047/R-052: wpis klienta bez zgody „tak” nie pokazuje linku, zdjęć z projektu ani galerii (nazwa firmy w tytule: wpis ma ją wtedy zanonimizowaną).
export const zgodaKlienta = (d: CollectionEntry<'realizacje'>['data']) => d.typ !== 'klient' || d.zgoda_klienta === 'tak';
