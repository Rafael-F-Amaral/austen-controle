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
 * Paleta A: Badges de categoria usadas em StatusMaquinas e MonitorProcessos (tons /70 e border /40).
 * Mantida separada da Paleta B para preservar paridade visual exata por tela.
 */
export function getMonitorCategoryBadgeStyle(catName: string): string {
  const norm = (catName || '').toLowerCase();
  if (norm.includes('atuador') || norm.includes('linear') || norm.includes('solaris')) {
    return 'bg-teal-950/70 text-teal-300 border-teal-500/40';
  }
  if (norm.includes('válvula') || norm.includes('valvula') || norm.includes('painel') || norm.includes('painéis') || norm.includes('paineis')) {
    return 'bg-purple-950/70 text-purple-300 border-purple-500/40';
  }
  if (
    norm.includes('hidráulic') ||
    norm.includes('hidraulic') ||
    norm.includes('módulo') ||
    norm.includes('modulo') ||
    norm.includes('vortex')
  ) {
    return 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40';
  }
  if (norm.includes('calibra') || norm.includes('metrol')) {
    return 'bg-violet-950/70 text-violet-300 border-violet-500/40';
  }
  if (norm.includes('barramento') || norm.includes('elétric') || norm.includes('eletric')) {
    return 'bg-indigo-950/70 text-indigo-300 border-indigo-500/40';
  }
  if (norm.includes('servo') || norm.includes('conjunto') || norm.includes('apex')) {
    return 'bg-fuchsia-950/70 text-fuchsia-300 border-fuchsia-500/40';
  }
  if (norm.includes('controle') || norm.includes('clp')) {
    return 'bg-blue-950/70 text-blue-300 border-blue-500/40';
  }
  if (norm.includes('esd') || norm.includes('acondicionamento') || norm.includes('técnica') || norm.includes('tecnica')) {
    return 'bg-amber-950/70 text-amber-300 border-amber-500/40';
  }
  return 'bg-zinc-800 text-zinc-300 border-zinc-700';
}

/**
 * Paleta B: Badges de categoria usadas em Apontamentos e HistoricoAprovados (tons /40 e border /50).
 * Mantida separada da Paleta A para preservar paridade visual exata por tela.
 */
export function getApontamentoCategoryBadgeStyle(
  category: string,
  options: { includeEmbalagem?: boolean } = { includeEmbalagem: true }
): string {
  const norm = (category || '').toLowerCase();
  if (norm.includes('atuador') || norm.includes('solaris')) {
    return 'bg-cyan-950/40 text-cyan-300 border-cyan-700/50';
  }
  if (norm.includes('válvula') || norm.includes('valvula') || norm.includes('painel') || norm.includes('painéis')) {
    return 'bg-purple-950/40 text-purple-300 border-purple-700/50';
  }
  if (norm.includes('hidráulic') || norm.includes('hidraulic') || norm.includes('módulo') || norm.includes('vortex')) {
    return 'bg-emerald-950/40 text-emerald-300 border-emerald-700/50';
  }
  if (norm.includes('servo') || norm.includes('conjunto')) {
    return 'bg-amber-950/40 text-amber-300 border-amber-700/50';
  }
  if (norm.includes('calibra') || norm.includes('barramento')) {
    return 'bg-teal-950/40 text-teal-300 border-teal-700/50';
  }
  if (options.includeEmbalagem && (norm.includes('esd') || norm.includes('acondicionamento'))) {
    return 'bg-blue-950/40 text-blue-300 border-blue-700/50';
  }
  return 'bg-zinc-900 text-zinc-300 border-zinc-800';
}
