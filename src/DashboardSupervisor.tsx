import { useState, useEffect, useRef } from 'react';
import {
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  GitBranch,
  History,
  ClipboardCheck,
  Scan,
  Settings,
  ShieldCheck,
  MessageSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Real-time Supervision imports
import { RealtimeProvider } from './lib/realtimeContext';
import PainelBordo from './components/PainelBordo';
import MonitorProcessos from './components/MonitorProcessos';
import Apontamentos from './components/Apontamentos';
import HistoricoAprovados from './components/HistoricoAprovados';
import ScannerCaixas from './components/ScannerCaixas';
import Configuracoes from './components/Configuracoes';

interface DashboardProps {
  userEmail: string;
  onLogout: () => void;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
  mode: string;
}

const menuItems = [
  { id: 'painel-bordo', label: 'Painel Geral', icon: LayoutDashboard, path: '/' },
  { id: 'graficos-meta', label: 'Monitor de Processos', icon: GitBranch, path: '/graficos-meta' },
  { id: 'apontamentos', label: 'Apontamentos', icon: History, path: '/apontamentos' },
  { id: 'historico-aprovados', label: 'Aprovação de Produção', icon: ClipboardCheck, path: '/historico-aprovados' },
  { id: 'scanner-caixas', label: 'Scanner de Produção', icon: Scan, path: '/scanner-caixas' },
  { id: 'configuracoes', label: 'Configurações', icon: Settings, path: '/configuracoes' },
] as const;

export default function Dashboard({ userEmail, onLogout, addToast, mode: _mode }: DashboardProps) {
  const [activePath, setActivePath] = useState<string>('/');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Fecha o dropdown do menu ao clicar fora dele
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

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
        return <ScannerCaixas />;
      case '/configuracoes':
        return <Configuracoes addToast={addToast} />;
      default:
        return <PainelBordo />;
    }
  };

  return (
    <RealtimeProvider addToast={addToast}>
      <div className="w-full min-h-screen flex flex-col relative z-10 bg-[#06080D] text-zinc-100 font-sans selection:bg-[#9d4edd]/25">
        
        {/* ========================================================
            BARRA SUPERIOR DE NAVEGAÇÃO (MENU SUPERIOR SEM SIDEBAR)
           ======================================================== */}
        <header 
          id="dashboard-header-bar"
          className="sticky top-0 z-40 bg-[#0A0D14]/95 backdrop-blur-xl border-b border-white/[0.08] px-3 sm:px-6 h-15 flex items-center justify-between shrink-0 shadow-[0_10px_30px_rgba(0,0,0,0.6)]"
        >
          {/* LADO ESQUERDO: BRAND COM LOGO OFICIAL E SUBTÍTULO ROXO */}
          <div className="flex items-center gap-3 select-none">
            <div className="flex flex-col items-start leading-none py-1">
              <img 
                src="/austen_logo_white.png" 
                alt="Austen" 
                className="h-6 w-auto object-contain" 
              />
              <span className="text-[9px] font-bold text-[#c77dff] tracking-[0.25em] uppercase font-sans mt-0.5 pl-0.5">
                Controle
              </span>
            </div>
          </div>

          {/* CENTRO: NAVEGAÇÃO DOS MENUS SUPERIORES (SEM SIDEBAR - ROXO AUSTEN) */}
          <nav className="hidden lg:flex items-center gap-1.5 p-1 bg-black/50 border border-white/[0.08] rounded-xl shadow-inner">
            {menuItems.filter(item => item.id !== 'configuracoes').map((item) => {
              const isActive = activePath === item.path;
              return (
                <button
                  key={item.id}
                  id={`top-tab-${item.id}`}
                  onClick={() => setActivePath(item.path)}
                  className={`px-3.5 py-1.5 rounded-lg font-mono text-xs uppercase tracking-wider font-bold transition-all duration-200 cursor-pointer select-none ${
                    isActive
                      ? 'bg-[#7B2CBF] text-white shadow-[0_0_15px_rgba(123,44,191,0.45)] border border-[#9d4edd]'
                      : 'text-zinc-400 hover:text-white hover:bg-white/[0.05] border border-transparent'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* LADO DIREITO: MENU DO OPERADOR & MOBILE */}
          <div className="relative flex items-center gap-2" ref={menuRef}>
            {/* Menu Hambúrguer / Perfil do Operador */}
            <button 
              id="hamburger-nav-toggle"
              className="p-2.5 rounded-lg bg-black/60 border border-white/[0.08] hover:border-purple-500/30 text-zinc-300 hover:text-white transition-all cursor-pointer flex items-center justify-center shadow-sm"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              title="Menu do Terminal"
              aria-label="Abrir menu de opções e sessão"
            >
              {isMenuOpen ? <X className="w-4 h-4 text-white" /> : <Menu className="w-4 h-4 text-zinc-300" />}
            </button>

            {/* POPOVER DO OPERADOR E NAVEGAÇÃO MOBILE */}
            <AnimatePresence>
              {isMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -10 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 top-13 w-72 bg-[#0B0E17]/98 backdrop-blur-2xl border border-white/[0.12] rounded-2xl shadow-2xl p-3.5 z-50 flex flex-col gap-3 font-sans"
                >
                  {/* IDENTIDADE DO OPERADOR */}
                  <div className="p-2.5 rounded-xl bg-black/50 border border-white/[0.06] flex flex-col">
                    <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">
                      Supervisor Conectado
                    </span>
                    <p className="text-xs font-bold text-white truncate font-mono mt-0.5" title={userEmail}>
                      {userEmail || 'admin@austen.local'}
                    </p>
                    <span className="text-[10px] font-semibold text-[#c77dff] mt-1 uppercase font-mono">
                      Acesso Administrativo
                    </span>
                  </div>

                  {/* NAVEGAÇÃO (VISÍVEL NO MOBILE / TABLET) */}
                  <div className="flex flex-col gap-1 lg:hidden border-t border-b border-white/[0.06] py-2">
                    <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest px-2 mb-1">
                      Módulos de Controle
                    </span>
                    {menuItems.filter((item) => item.id !== 'configuracoes').map((item) => {
                      const isActive = activePath === item.path;
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            setActivePath(item.path);
                            setIsMenuOpen(false);
                          }}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg font-mono text-xs transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-[#7B2CBF]/20 text-[#c77dff] font-bold border border-[#7B2CBF]/40'
                              : 'text-zinc-300 hover:text-white hover:bg-white/[0.04]'
                          }`}
                        >
                          <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#c77dff]' : 'text-zinc-400'}`} />
                          <span className="uppercase tracking-wider">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* FERRAMENTAS ADMINISTRATIVAS (DESKTOP & MOBILE) */}
                  <div className="flex flex-col gap-1 border-b border-white/[0.06] pb-2">
                    <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest px-2 mb-1">
                      Administração & Auditoria
                    </span>
                    <button
                      onClick={() => {
                        setActivePath('/configuracoes');
                        setIsMenuOpen(false);
                      }}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg font-mono text-xs transition-colors cursor-pointer ${
                        activePath === '/configuracoes'
                          ? 'bg-[#7B2CBF]/20 text-[#c77dff] font-bold border border-[#7B2CBF]/40'
                          : 'text-zinc-300 hover:text-white hover:bg-white/[0.04]'
                      }`}
                    >
                      <Settings className={`w-3.5 h-3.5 ${activePath === '/configuracoes' ? 'text-[#c77dff]' : 'text-zinc-400'}`} />
                      <span className="uppercase tracking-wider">Configurações</span>
                    </button>
                    <button
                      onClick={() => {
                        setIsMenuOpen(false);
                        window.history.pushState({}, '', '/logs');
                        window.dispatchEvent(new PopStateEvent('popstate'));
                      }}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg font-mono text-xs text-zinc-300 hover:text-amber-300 hover:bg-amber-500/10 transition-colors cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                      <span className="uppercase tracking-wider">Auditoria (/logs)</span>
                    </button>
                    <button
                      onClick={() => {
                        setIsMenuOpen(false);
                        window.history.pushState({}, '', '/mensagens');
                        window.dispatchEvent(new PopStateEvent('popstate'));
                      }}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg font-mono text-xs text-zinc-300 hover:text-emerald-300 hover:bg-emerald-500/10 transition-colors cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="uppercase tracking-wider">Mensagens (/mensagens)</span>
                    </button>
                  </div>

                  {/* LOGOUT */}
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-red-500/20 to-red-600/20 hover:from-red-500/30 hover:to-red-600/30 border border-red-500/40 text-red-300 hover:text-white font-mono text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98 uppercase tracking-wider"
                    title="Encerrar Sessão Ativa"
                  >
                    <LogOut className="w-3.5 h-3.5 text-red-400" />
                    <span>Desconectar Sessão</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* ========================================================
            VIEWPORT PRINCIPAL (LARGURA TOTAL E EXPERIÊNCIA FLUIDA)
           ======================================================== */}
        <main className="flex-1 flex flex-col min-h-0 relative z-10 w-full overflow-y-auto" id="dashboard-viewport">
          <div className="flex-1 flex flex-col min-h-0">
            {renderContent()}
          </div>

          {/* RODAPÉ DO SISTEMA */}
          <footer className="h-10 border-t border-white/[0.06] bg-[#07090E]/90 backdrop-blur-md text-[10px] font-mono flex items-center justify-between px-4 sm:px-6 text-zinc-500 shrink-0">
            <span>AUSTEN Industrial OS © 2026</span>
            <span className="text-right text-[#c77dff] font-semibold">CONTROLE INDUSTRIAL VER. 1.0.0</span>
          </footer>
        </main>
      </div>
    </RealtimeProvider>
  );
}
