import { type ReactNode, useEffect, useState } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import { AustenLogo } from './AustenLogo';
import { cn } from './cn';

export interface AustenNavItem {
  id: string;
  label: string;
  path?: string;
}

export interface AustenAppShellProps {
  moduleId:
    | 'hub'
    | 'apontamento'
    | 'analise'
    | 'senhas'
    | 'rh'
    | 'supervisao'
    | 'logs'
    | 'bottle'
    | 'externo';
  moduleLabel: string;
  navItems: ReadonlyArray<AustenNavItem>;
  activeId: string;
  onSelectNav: (item: AustenNavItem) => void;
  userLabel?: string;
  onLogout: () => void;
  defaultCollapsed?: boolean;
  headerRightExtra?: ReactNode;
  sidebarExtra?: ReactNode;
  footerRight?: ReactNode;
  hideFooter?: boolean;
  fullBleedMain?: boolean;
  children?: ReactNode;
}

/**
 * Shell Editorial Stone + Deep Petrol (#16202A + #EAE7DF):
 * - No Portal (`hub`): rail lateral esquerdo permanente em Petróleo Profundo (#16202A)
 *   para eliminar barras brancas empilhadas no topo e dar âncora visual real.
 * - Nos apps filhos standalone: barra superior em Petróleo Profundo (#16202A) + sub-barra Pedra (#E2DED4).
 * - Nos apps filhos embarcados no iframe do Portal: exibe APENAS a sub-barra Pedra limpa.
 */
export function AustenAppShell({
  moduleId,
  moduleLabel,
  navItems,
  activeId,
  onSelectNav,
  userLabel,
  onLogout,
  headerRightExtra,
  sidebarExtra,
  footerRight,
  hideFooter = false,
  fullBleedMain = false,
  children,
}: AustenAppShellProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isEmbedded] = useState<boolean>(() => {
    try {
      return moduleId !== 'hub' && typeof window !== 'undefined' && window.self !== window.top;
    } catch {
      return moduleId !== 'hub';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-austen-module', moduleId);
    document.documentElement.setAttribute('data-theme', 'light');
    document.documentElement.classList.remove('dark');
  }, [moduleId]);

  useEffect(() => {
    if (!isMobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMobileOpen]);

  // Layout específico do Portal: Rail lateral fixo em Petróleo Profundo (#16202A) + janela principal Pedra Quente
  if (moduleId === 'hub') {
    return (
      <div className="h-dvh w-full flex bg-[#EAE7DF] text-[#182026] overflow-hidden">
        {/* Rail Esquerdo Permanente (Desktop) */}
        <aside className="austen-rail-shell hidden md:flex flex-col w-56 shrink-0 h-full">
          <div className="px-5 py-5 border-b border-white/[0.08]">
            <AustenLogo moduleLabel={moduleLabel} tone="light" />
          </div>

          <nav aria-label="Módulos Austen" className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1">
            <span className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7D8C9B]">
              Módulos
            </span>
            {navItems.map((item) => {
              const isActive = activeId === item.id || activeId === item.path;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectNav(item)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'relative w-full text-left px-3 py-2.5 rounded-[9px] text-[13px] cursor-pointer transition-all duration-150 flex items-center justify-between gap-2',
                    isActive
                      ? 'bg-white/[0.11] text-white font-semibold'
                      : 'text-[#A6B3C0] hover:bg-white/[0.05] hover:text-white font-medium'
                  )}
                >
                  {isActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full"
                      style={{ backgroundColor: 'var(--austen-accent)' }}
                    />
                  ) : null}
                  <span className="truncate pl-1">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="px-3.5 py-4 border-t border-white/[0.08] flex flex-col gap-2.5 bg-black/15">
            {headerRightExtra ? <div className="flex flex-col gap-2">{headerRightExtra}</div> : null}
            {userLabel ? (
              <div className="px-1 text-xs font-medium text-[#CBD5E1] truncate" title={userLabel}>
                {userLabel}
              </div>
            ) : null}
            <button
              type="button"
              onClick={onLogout}
              className="w-full h-9 px-3 rounded-[9px] border border-white/12 bg-white/[0.05] hover:bg-white/[0.1] text-xs font-medium text-white inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <LogOut className="size-3.5" aria-hidden="true" />
              <span>Sair</span>
            </button>
          </div>
        </aside>

        {/* Área Principal do Portal */}
        <div className="flex-1 flex flex-col min-w-0 h-full">
          {/* Header Mobile do Portal */}
          <header className="austen-topbar flex md:hidden h-14 shrink-0 px-4 items-center justify-between gap-3">
            <AustenLogo moduleLabel={moduleLabel} compact tone="light" />
            <button
              type="button"
              onClick={() => setIsMobileOpen((v) => !v)}
              aria-label={isMobileOpen ? 'Fechar menu' : 'Abrir menu'}
              className="p-2 rounded-[8px] border border-white/15 bg-white/[0.06] text-white cursor-pointer"
            >
              {isMobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </header>

          {isMobileOpen ? (
            <div
              className="fixed inset-0 z-50 md:hidden bg-slate-950/55 backdrop-blur-xs flex"
              onMouseDown={(e) => {
                if (e.target === e.currentTarget) setIsMobileOpen(false);
              }}
            >
              <div className="austen-rail-shell w-64 max-w-[82vw] h-full flex flex-col">
                <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
                  <AustenLogo moduleLabel={moduleLabel} compact tone="light" />
                  <button
                    type="button"
                    onClick={() => setIsMobileOpen(false)}
                    className="p-1.5 text-slate-300 hover:text-white cursor-pointer"
                  >
                    <X className="size-4" />
                  </button>
                </div>
                <nav className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1">
                  {navItems.map((item) => {
                    const isActive = activeId === item.id || activeId === item.path;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onSelectNav(item);
                          setIsMobileOpen(false);
                        }}
                        className={cn(
                          'w-full text-left px-3 py-2.5 rounded-[9px] text-xs cursor-pointer',
                          isActive ? 'bg-white/12 text-white font-semibold' : 'text-slate-300'
                        )}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </nav>
                <div className="p-4 border-t border-white/10 flex flex-col gap-2">
                  {userLabel ? <div className="text-xs text-slate-300 truncate">{userLabel}</div> : null}
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileOpen(false);
                      onLogout();
                    }}
                    className="w-full h-9 rounded-[9px] border border-white/15 bg-white/10 text-xs font-medium text-white cursor-pointer"
                  >
                    Sair
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          <main className="flex-1 flex flex-col min-w-0 min-h-0">{children}</main>

          {!hideFooter ? (
            <footer className="h-9 shrink-0 border-t border-[#D6D1C6] bg-[#E2DED4] px-5 flex items-center justify-between text-[11px] text-[#5B6670]">
              <span className="truncate">Austen · {moduleLabel}</span>
              <span className="font-mono truncate">{footerRight ?? 'Sistema Operacional'}</span>
            </footer>
          ) : null}
        </div>
      </div>
    );
  }

  // Apps filhos (standalone: barra Petróleo Profundo + sub-barra Pedra; em iframe: apenas sub-barra Pedra)
  return (
    <div className="min-h-dvh w-full flex flex-col bg-[#EAE7DF] text-[#182026]">
      {!isEmbedded ? (
        <header className="austen-topbar h-14 shrink-0 sticky top-0 z-40 px-4 sm:px-6 flex items-center justify-between gap-4">
          <AustenLogo moduleLabel={moduleLabel} compact tone="light" />
          <div className="flex items-center gap-3 shrink-0">
            {headerRightExtra}
            {userLabel ? (
              <span className="hidden md:inline text-xs text-slate-300 truncate max-w-[180px]" title={userLabel}>
                {userLabel}
              </span>
            ) : null}
            <button
              type="button"
              onClick={onLogout}
              className="hidden sm:inline-flex items-center gap-1.5 h-8 px-3 rounded-[8px] border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] text-xs font-medium text-white cursor-pointer transition-colors"
            >
              <LogOut className="size-3.5" aria-hidden="true" />
              <span>Sair</span>
            </button>
            <button
              type="button"
              onClick={() => setIsMobileOpen((v) => !v)}
              aria-label={isMobileOpen ? 'Fechar menu' : 'Abrir menu'}
              className="sm:hidden p-2 rounded-[8px] border border-white/15 bg-white/[0.06] text-white cursor-pointer"
            >
              {isMobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </header>
      ) : null}

      {navItems.length > 0 || (isEmbedded && headerRightExtra) ? (
        <div
          className={cn(
            'austen-subbar shrink-0 px-4 sm:px-6 flex items-center justify-between gap-4 z-30',
            isEmbedded ? 'sticky top-0 h-12' : 'h-11'
          )}
        >
          <nav
            aria-label={`Navegação ${moduleLabel}`}
            className="flex items-center gap-1 overflow-x-auto austen-no-scrollbar h-full"
          >
            {navItems.map((item) => {
              const isActive = activeId === item.id || activeId === item.path;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectNav(item)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'relative h-full px-3.5 inline-flex items-center text-xs whitespace-nowrap cursor-pointer transition-colors',
                    isActive
                      ? 'text-[#182026] font-semibold'
                      : 'text-[#5B6670] hover:text-[#182026] font-medium'
                  )}
                >
                  {item.label}
                  {isActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-2 right-2 h-[2.5px] rounded-t-full"
                      style={{ backgroundColor: 'var(--austen-accent)' }}
                    />
                  ) : null}
                </button>
              );
            })}
          </nav>

          {isEmbedded && headerRightExtra ? (
            <div className="flex items-center gap-2 shrink-0">{headerRightExtra}</div>
          ) : null}
        </div>
      ) : null}

      {!isEmbedded && isMobileOpen ? (
        <div
          className="fixed inset-0 z-50 sm:hidden bg-slate-950/55 backdrop-blur-xs flex justify-end"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setIsMobileOpen(false);
          }}
        >
          <div className="austen-rail-shell w-72 max-w-[85vw] h-full flex flex-col">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <AustenLogo moduleLabel={moduleLabel} compact tone="light" />
              <button
                type="button"
                onClick={() => setIsMobileOpen(false)}
                className="p-1.5 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            {sidebarExtra ? (
              <div className="px-4 py-3 border-b border-white/10">{sidebarExtra}</div>
            ) : null}
            <nav className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1">
              {navItems.map((item) => {
                const isActive = activeId === item.id || activeId === item.path;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectNav(item);
                      setIsMobileOpen(false);
                    }}
                    className={cn(
                      'w-full text-left px-3.5 py-2.5 rounded-[9px] text-xs font-medium cursor-pointer',
                      isActive ? 'bg-white/12 text-white font-semibold' : 'text-slate-300 hover:text-white'
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
            <div className="px-4 py-4 border-t border-white/10 flex flex-col gap-2.5">
              {userLabel ? <div className="text-xs text-slate-300 truncate">{userLabel}</div> : null}
              <button
                type="button"
                onClick={() => {
                  setIsMobileOpen(false);
                  onLogout();
                }}
                className="w-full h-9 px-3 rounded-[9px] border border-white/15 bg-white/10 text-xs font-medium text-white inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="size-3.5" />
                <span>Sair</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <main className={cn('flex-1 flex flex-col min-w-0 min-h-0', fullBleedMain ? '' : 'w-full')}>
        {children}
      </main>

      {!hideFooter && !isEmbedded ? (
        <footer className="h-9 shrink-0 border-t border-[#D6D1C6] bg-[#E2DED4] px-5 flex items-center justify-between text-[11px] text-[#5B6670]">
          <span className="truncate">Austen · {moduleLabel}</span>
          <span className="font-mono truncate">{footerRight ?? 'Sistema Operacional'}</span>
        </footer>
      ) : null}
    </div>
  );
}
