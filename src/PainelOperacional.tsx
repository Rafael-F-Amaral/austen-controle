import { useState, useCallback } from 'react';
import { ShieldCheck, MessageSquare } from 'lucide-react';
import { AustenAppShell, type AustenNavItem } from './shell/AustenAppShell';

// Real-time Supervision imports
import { RealtimeProvider } from './lib/realtimeContext';
import PainelBordo from './components/PainelBordo';
import MonitorProcessos from './components/MonitorProcessos';
import Apontamentos from './components/Apontamentos';
import HistoricoAprovados from './components/HistoricoAprovados';
import ColetorQrEstacao from './components/ColetorQrEstacao';
import Configuracoes from './components/Configuracoes';

interface DashboardProps {
  userEmail: string;
  onLogout: () => void;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
  mode: string;
}

const navItems: ReadonlyArray<AustenNavItem> = [
  { id: 'painel-bordo', label: 'Painel Geral', path: '/' },
  { id: 'graficos-meta', label: 'Monitor de Processos', path: '/graficos-meta' },
  { id: 'apontamentos', label: 'Apontamentos', path: '/apontamentos' },
  { id: 'historico-aprovados', label: 'Aprovação de Produção', path: '/historico-aprovados' },
  { id: 'scanner-caixas', label: 'Scanner de Produção', path: '/scanner-caixas' },
  { id: 'configuracoes', label: 'Configurações', path: '/configuracoes' },
];

export default function Dashboard({ userEmail, onLogout, addToast, mode: _mode }: DashboardProps) {
  const [activePath, setActivePath] = useState<string>('/');

  const handleSelectNav = useCallback((item: AustenNavItem) => {
    setActivePath(item.path ?? '/');
  }, []);

  const navigateExternalRoute = useCallback((route: '/logs' | '/mensagens') => {
    window.history.pushState({}, '', route);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, []);

  const renderContent = () => {
    switch (activePath) {
      case '/':
        return <PainelBordo />;
      case '/graficos-meta':
        return <MonitorProcessos />;
      case '/apontamentos':
        return <Apontamentos />;
      case '/historico-aprovados':
        return <HistoricoAprovados />;
      case '/scanner-caixas':
        return <ColetorQrEstacao />;
      case '/configuracoes':
        return <Configuracoes addToast={addToast} />;
      default:
        return <PainelBordo />;
    }
  };

  const adminShortcuts = (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => navigateExternalRoute('/logs')}
        title="Auditoria de logs"
        aria-label="Abrir auditoria de logs"
        className="h-8 px-2.5 rounded-[8px] border border-[var(--austen-hairline)] bg-white/[0.03] hover:bg-white/[0.07] hover:border-[var(--austen-hairline-strong)] text-xs font-medium text-[var(--austen-ink-muted)] hover:text-[#182026] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
      >
        <ShieldCheck className="size-3.5 text-amber-400 shrink-0" aria-hidden="true" />
        <span className="hidden xl:inline">Auditoria</span>
      </button>
      <button
        type="button"
        onClick={() => navigateExternalRoute('/mensagens')}
        title="Canal de mensagens"
        aria-label="Abrir canal de mensagens"
        className="h-8 px-2.5 rounded-[8px] border border-[var(--austen-hairline)] bg-white/[0.03] hover:bg-white/[0.07] hover:border-[var(--austen-hairline-strong)] text-xs font-medium text-[var(--austen-ink-muted)] hover:text-[#182026] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
      >
        <MessageSquare className="size-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
        <span className="hidden xl:inline">Mensagens</span>
      </button>
    </div>
  );

  return (
    <RealtimeProvider addToast={addToast}>
      <AustenAppShell
        moduleId="supervisao"
        moduleLabel="Controle"
        navItems={navItems}
        activeId={activePath}
        onSelectNav={handleSelectNav}
        userLabel={userEmail || 'admin@austen.local'}
        onLogout={onLogout}
        headerRightExtra={adminShortcuts}
        footerRight="Controle Industrial v1.0.0"
      >
        <div className="flex-1 flex flex-col min-h-0" id="dashboard-viewport">
          {renderContent()}
        </div>
      </AustenAppShell>
    </RealtimeProvider>
  );
}
