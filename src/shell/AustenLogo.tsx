import { useState } from 'react';
import { cn } from './cn';

export interface AustenLogoProps {
  moduleLabel?: string;
  compact?: boolean;
  /** 'dark' para fundo branco (padrão Claro Arquitetônico); 'light' para painel escuro do login */
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Marca oficial unificada Austen — mesma posição e proporção em todos os apps.
 * Usa /austen_logo_white.png (invertido para tinta escura #0F172A sobre fundo branco).
 */
export function AustenLogo({
  moduleLabel,
  compact = false,
  tone = 'dark',
  className,
}: AustenLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const isLightOnDark = tone === 'light';

  if (compact) {
    return (
      <div className={cn('inline-flex items-center gap-2.5 select-none min-w-0', className)}>
        {!imgFailed ? (
          <img
            src="/austen_logo_white.png"
            alt="Austen"
            onError={() => setImgFailed(true)}
            className={cn(
              'h-5 w-auto object-contain shrink-0',
              !isLightOnDark && 'brightness-0 opacity-90'
            )}
          />
        ) : (
          <span
            className={cn(
              'austen-display inline-flex items-center gap-1.5 text-[15px] font-bold tracking-tight',
              isLightOnDark ? 'text-white' : 'text-[#182026]'
            )}
          >
            <span
              aria-hidden="true"
              className="size-2 rounded-full shrink-0"
              style={{ backgroundColor: 'var(--austen-accent)' }}
            />
            AUSTEN
          </span>
        )}
        {moduleLabel ? (
          <span
            className={cn(
              'text-xs font-semibold pl-2.5 border-l truncate',
              isLightOnDark
                ? 'text-slate-300 border-white/20'
                : 'text-[#475569] border-[#C2BCB0]'
            )}
          >
            {moduleLabel}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col items-start gap-1.5 select-none min-w-0', className)}>
      {!imgFailed ? (
        <img
          src="/austen_logo_white.png"
          alt="Austen"
          onError={() => setImgFailed(true)}
          className={cn(
            'h-7 w-auto object-contain',
            !isLightOnDark && 'brightness-0 opacity-90'
          )}
        />
      ) : (
        <span
          className={cn(
            'austen-display inline-flex items-center gap-2 text-lg font-bold tracking-tight',
            isLightOnDark ? 'text-white' : 'text-[#182026]'
          )}
        >
          <span
            aria-hidden="true"
            className="size-2.5 rounded-full shrink-0"
            style={{ backgroundColor: 'var(--austen-accent)' }}
          />
          AUSTEN
        </span>
      )}
      {moduleLabel ? (
        <span
          className={cn(
            'text-xs font-semibold tracking-wide truncate',
            isLightOnDark ? 'text-slate-300' : ''
          )}
          style={isLightOnDark ? undefined : { color: 'var(--austen-accent)' }}
        >
          {moduleLabel}
        </span>
      ) : null}
    </div>
  );
}
