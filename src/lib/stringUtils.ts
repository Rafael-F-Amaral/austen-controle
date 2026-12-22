// Austen Controle — String normalization utilities
/**
 * Utilitários para normalização e busca de strings insensíveis a acentos e caixa alta/baixa.
 */

export function removerAcentos(str: string | null | undefined): string {
  if (!str) return '';
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function matchSemAcento(texto: string | null | undefined, termoBusca: string | null | undefined): boolean {
  if (!termoBusca || !termoBusca.trim()) return true;
  if (!texto) return false;
  return removerAcentos(texto).includes(removerAcentos(termoBusca));
}

export function igualSemAcento(strA: string | null | undefined, strB: string | null | undefined): boolean {
  if (!strA && !strB) return true;
  if (!strA || !strB) return false;
  return removerAcentos(strA) === removerAcentos(strB);
}
