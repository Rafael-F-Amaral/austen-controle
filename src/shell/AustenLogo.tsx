import { useState } from 'react';
import { cn } from './cn';

export interface AustenLogoProps {
  moduleLabel?: string;
  compact?: boolean;
  /** Tamanho explícito do logotipo */
  size?: 'sm' | 'md' | 'lg';
  /** 'dark' para fundo claro; 'light' para painel escuro (#16202A) */
  tone?: 'dark' | 'light';
  /** Pinta o logotipo e o rótulo com a cor mineral do módulo (var(--austen-accent)) */
  tinted?: boolean;
  className?: string;
}

/**
 * Marca oficial unificada Austen — módulo sempre centralizado abaixo do logotipo Austen.
 */
export function AustenLogo({
  moduleLabel,
  compact = false,
  size,
  tone = 'dark',
  tinted = false,
  className,
}: AustenLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const isLightOnDark = tone === 'light';
  const resolvedSize = size ?? (compact ? 'sm' : 'md');

  const logoSizeClass =
    resolvedSize === 'lg'
      ? 'h-11 w-[160px]'
      : resolvedSize === 'sm'
        ? 'h-4'
        : 'h-7';

  const imgHeightClass =
    resolvedSize === 'lg' ? 'h-11' : resolvedSize === 'sm' ? 'h-4' : 'h-7';

  const labelSizeClass =
    resolvedSize === 'lg'
      ? 'text-[13px] tracking-[0.06em]'
      : resolvedSize === 'sm'
        ? 'text-[10px] tracking-wide'
        : 'text-[11px] tracking-wide';

  return (
    <div
      className={cn(
        'inline-flex flex-col items-center justify-center select-none min-w-0',
        resolvedSize === 'lg' ? 'gap-1.5' : resolvedSize === 'sm' ? 'gap-0.5' : 'gap-1',
        className
      )}
    >
      {!imgFailed ? (
        tinted ? (
          <div
            role="img"
            aria-label="Austen"
            className={cn('shrink-0', logoSizeClass)}
            style={{
              backgroundColor: 'var(--austen-accent)',
              WebkitMaskImage: 'url(/austen_logo_white.png)',
              maskImage: 'url(/austen_logo_white.png)',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              WebkitMaskSize: 'contain',
              maskSize: 'contain',
              WebkitMaskPosition: 'center',
              maskPosition: 'center',
            }}
          />
        ) : (
          <img
            src="/austen_logo_white.png"
            alt="Austen"
            onError={() => setImgFailed(true)}
            className={cn(
              'w-auto object-contain shrink-0',
              imgHeightClass,
              !isLightOnDark && 'brightness-0 opacity-95'
            )}
          />
        )
      ) : (
        <span
          className={cn(
            'austen-display inline-flex items-center justify-center gap-1.5 font-bold tracking-tight leading-none',
            resolvedSize === 'lg'
              ? 'text-2xl'
              : resolvedSize === 'sm'
                ? 'text-[14px]'
                : 'text-lg',
            tinted ? '' : isLightOnDark ? 'text-white' : 'text-[#16202A]'
          )}
          style={tinted ? { color: 'var(--austen-accent)' } : undefined}
        >
          AUSTEN
        </span>
      )}
      {moduleLabel ? (
        <span
          className={cn(
            'font-semibold text-center leading-tight truncate max-w-full',
            labelSizeClass,
            isLightOnDark ? 'text-[#CBD5E1]' : 'text-[#182026]'
          )}
        >
          {moduleLabel}
        </span>
      ) : null}
    </div>
  );
}
