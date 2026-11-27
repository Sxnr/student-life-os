/** Minúsculas y sin tildes, para buscar "habitos" y encontrar "Hábitos". */
export function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}
