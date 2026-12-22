import type { ImageMetadata } from 'astro';
// Schemat image() w kolekcjach zwraca typ z opcjonalnym „format”, a <Image> wymaga pełnego ImageMetadata. W czasie działania to ten sam obiekt.
export const jakoObraz = (o: Omit<ImageMetadata, 'format'> & { format?: string }) => o as ImageMetadata;
