export const CANONICAL_CATEGORIES = [
  'Módulos Hidráulicos',
  'Atuadores Lineares',
  'Válvulas Proporcionais',
  'Painéis de Controle',
  'Conjuntos Servo',
  'Calibração Metrológica',
  'Barramentos Elétricos',
  'Acondicionamento ESD',
  'Sistemas Auxiliares',
] as const;

/**
 * Paleta A: Badges minerais de categoria sobre superfície alabastro (#F7F5F0).
 */
export function getMonitorCategoryBadgeStyle(catName: string): string {
  const norm = (catName || '').toLowerCase();
  if (norm.includes('atuador') || norm.includes('linear') || norm.includes('solaris')) {
    return 'bg-[#1C6E68]/10 text-[#14544F] border-[#1C6E68]/25';
  }
  if (norm.includes('válvula') || norm.includes('valvula') || norm.includes('painel') || norm.includes('painéis') || norm.includes('paineis')) {
    return 'bg-[#2563A8]/10 text-[#1D4E87] border-[#2563A8]/25';
  }
  if (
    norm.includes('hidráulic') ||
    norm.includes('hidraulic') ||
    norm.includes('módulo') ||
    norm.includes('modulo') ||
    norm.includes('vortex')
  ) {
    return 'bg-[#1F7A5A]/10 text-[#175E45] border-[#1F7A5A]/25';
  }
  if (norm.includes('calibra') || norm.includes('metrol')) {
    return 'bg-[#474A8A]/10 text-[#373A70] border-[#474A8A]/25';
  }
  if (norm.includes('barramento') || norm.includes('elétric') || norm.includes('eletric')) {
    return 'bg-[#2A628F]/10 text-[#1F4B6E] border-[#2A628F]/25';
  }
  if (norm.includes('servo') || norm.includes('conjunto') || norm.includes('apex')) {
    return 'bg-[#9E3B63]/10 text-[#7D2C4D] border-[#9E3B63]/25';
  }
  if (norm.includes('controle') || norm.includes('clp')) {
    return 'bg-[#24578A]/10 text-[#1B4269] border-[#24578A]/25';
  }
  if (norm.includes('esd') || norm.includes('acondicionamento') || norm.includes('técnica') || norm.includes('tecnica')) {
    return 'bg-[#B4690E]/10 text-[#8F5209] border-[#B4690E]/25';
  }
  return 'bg-[#E1DDD3] text-[#4A5560] border-[#C2BCB0]';
}

/**
 * Paleta B: Badges minerais de categoria usadas em Apontamentos e HistoricoAprovados.
 */
export function getApontamentoCategoryBadgeStyle(
  category: string,
  options: { includeEmbalagem?: boolean } = { includeEmbalagem: true }
): string {
  const norm = (category || '').toLowerCase();
  if (norm.includes('atuador') || norm.includes('solaris')) {
    return 'bg-[#1C6E68]/10 text-[#14544F] border-[#1C6E68]/25';
  }
  if (norm.includes('válvula') || norm.includes('valvula') || norm.includes('painel') || norm.includes('painéis')) {
    return 'bg-[#2563A8]/10 text-[#1D4E87] border-[#2563A8]/25';
  }
  if (norm.includes('hidráulic') || norm.includes('hidraulic') || norm.includes('módulo') || norm.includes('vortex')) {
    return 'bg-[#1F7A5A]/10 text-[#175E45] border-[#1F7A5A]/25';
  }
  if (norm.includes('servo') || norm.includes('conjunto')) {
    return 'bg-[#B4690E]/10 text-[#8F5209] border-[#B4690E]/25';
  }
  if (norm.includes('calibra') || norm.includes('barramento')) {
    return 'bg-[#2A628F]/10 text-[#1F4B6E] border-[#2A628F]/25';
  }
  if (options.includeEmbalagem && (norm.includes('esd') || norm.includes('acondicionamento'))) {
    return 'bg-[#474A8A]/10 text-[#373A70] border-[#474A8A]/25';
  }
  return 'bg-[#E1DDD3] text-[#4A5560] border-[#C2BCB0]';
}
