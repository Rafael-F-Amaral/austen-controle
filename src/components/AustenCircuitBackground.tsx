import React from 'react';

export interface AustenCircuitBackgroundProps {
  className?: string;
  opacity?: number;
}

/**
 * AUSTEN │ AustenCircuitBackground
 * Padrão de Arte Vetorial Eletrônica Hiperdenso (Estilo 02: Malha de Barramentos & Serpentinas)
 * Preenche 100% do canvas com barramentos paralelos em 45°, meandros de equalização
 * temporal, conectores de borda banhados a ouro e vias metalizadas.
 * Conectado dinamicamente ao token CSS --module-accent de cada aplicação.
 */
export const AustenCircuitBackground: React.FC<AustenCircuitBackgroundProps> = ({
  className = '',
  opacity = 0.35,
}) => {
  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none z-0 overflow-hidden select-none ${className}`}
      style={{ opacity }}
    >
      <svg
        className="w-full h-full block"
        viewBox="0 0 1920 1080"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="auBusGridHatch" width="16" height="16" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="16" y2="16" stroke="#0E131F" strokeWidth="0.8" />
            <line x1="16" y1="0" x2="0" y2="16" stroke="#0E131F" strokeWidth="0.8" />
          </pattern>
        </defs>

        {/* Base Substrate */}
        <rect width="1920" height="1080" fill="#05060A" />
        <rect width="1920" height="1080" fill="url(#auBusGridHatch)" />

        {/* GOLD CONNECTOR FINGERS (LEFT MARGIN - EUROCARD DIN) */}
        <g fill="#D97706" opacity="0.85">
          <rect x="0" y="60" width="36" height="10" rx="1.5" />
          <rect x="0" y="90" width="36" height="10" rx="1.5" />
          <rect x="0" y="120" width="36" height="10" rx="1.5" />
          <rect x="0" y="150" width="36" height="10" rx="1.5" fill="var(--module-accent, #E11D48)" />
          <rect x="0" y="180" width="36" height="10" rx="1.5" />
          <rect x="0" y="210" width="36" height="10" rx="1.5" />
          <rect x="0" y="240" width="36" height="10" rx="1.5" fill="var(--module-accent, #E11D48)" />
          <rect x="0" y="270" width="36" height="10" rx="1.5" />
          <rect x="0" y="300" width="36" height="10" rx="1.5" />
          <rect x="0" y="330" width="36" height="10" rx="1.5" />
          <rect x="0" y="360" width="36" height="10" rx="1.5" fill="var(--module-accent, #E11D48)" />
          <rect x="0" y="390" width="36" height="10" rx="1.5" />
          <rect x="0" y="420" width="36" height="10" rx="1.5" />
          <rect x="0" y="450" width="36" height="10" rx="1.5" />
          <rect x="0" y="480" width="36" height="10" rx="1.5" fill="var(--module-accent, #E11D48)" />
          <rect x="0" y="510" width="36" height="10" rx="1.5" />
          <rect x="0" y="540" width="36" height="10" rx="1.5" />
          <rect x="0" y="570" width="36" height="10" rx="1.5" />
          <rect x="0" y="600" width="36" height="10" rx="1.5" fill="var(--module-accent, #E11D48)" />
          <rect x="0" y="630" width="36" height="10" rx="1.5" />
          <rect x="0" y="660" width="36" height="10" rx="1.5" />
          <rect x="0" y="690" width="36" height="10" rx="1.5" fill="var(--module-accent, #E11D48)" />
          <rect x="0" y="720" width="36" height="10" rx="1.5" />
          <rect x="0" y="750" width="36" height="10" rx="1.5" />
          <rect x="0" y="780" width="36" height="10" rx="1.5" />
          <rect x="0" y="810" width="36" height="10" rx="1.5" fill="var(--module-accent, #E11D48)" />
          <rect x="0" y="840" width="36" height="10" rx="1.5" />
          <rect x="0" y="870" width="36" height="10" rx="1.5" />
          <rect x="0" y="900" width="36" height="10" rx="1.5" fill="var(--module-accent, #E11D48)" />
          <rect x="0" y="930" width="36" height="10" rx="1.5" />
          <rect x="0" y="960" width="36" height="10" rx="1.5" />
          <rect x="0" y="990" width="36" height="10" rx="1.5" />
        </g>

        {/* GOLD CONNECTOR FINGERS (RIGHT MARGIN) */}
        <g fill="#D97706" opacity="0.85">
          <rect x="1884" y="60" width="36" height="10" rx="1.5" />
          <rect x="1884" y="90" width="36" height="10" rx="1.5" />
          <rect x="1884" y="120" width="36" height="10" rx="1.5" />
          <rect x="1884" y="150" width="36" height="10" rx="1.5" fill="var(--module-accent, #E11D48)" />
          <rect x="1884" y="180" width="36" height="10" rx="1.5" />
          <rect x="1884" y="210" width="36" height="10" rx="1.5" />
          <rect x="1884" y="240" width="36" height="10" rx="1.5" fill="var(--module-accent, #E11D48)" />
          <rect x="1884" y="270" width="36" height="10" rx="1.5" />
          <rect x="1884" y="300" width="36" height="10" rx="1.5" />
          <rect x="1884" y="330" width="36" height="10" rx="1.5" />
          <rect x="1884" y="360" width="36" height="10" rx="1.5" fill="var(--module-accent, #E11D48)" />
          <rect x="1884" y="390" width="36" height="10" rx="1.5" />
          <rect x="1884" y="420" width="36" height="10" rx="1.5" />
          <rect x="1884" y="450" width="36" height="10" rx="1.5" />
          <rect x="1884" y="480" width="36" height="10" rx="1.5" fill="var(--module-accent, #E11D48)" />
          <rect x="1884" y="510" width="36" height="10" rx="1.5" />
          <rect x="1884" y="540" width="36" height="10" rx="1.5" />
          <rect x="1884" y="570" width="36" height="10" rx="1.5" />
          <rect x="1884" y="600" width="36" height="10" rx="1.5" fill="var(--module-accent, #E11D48)" />
          <rect x="1884" y="630" width="36" height="10" rx="1.5" />
          <rect x="1884" y="660" width="36" height="10" rx="1.5" />
          <rect x="1884" y="690" width="36" height="10" rx="1.5" fill="var(--module-accent, #E11D48)" />
          <rect x="1884" y="720" width="36" height="10" rx="1.5" />
          <rect x="1884" y="750" width="36" height="10" rx="1.5" />
          <rect x="1884" y="780" width="36" height="10" rx="1.5" />
          <rect x="1884" y="810" width="36" height="10" rx="1.5" fill="var(--module-accent, #E11D48)" />
          <rect x="1884" y="840" width="36" height="10" rx="1.5" />
          <rect x="1884" y="870" width="36" height="10" rx="1.5" />
          <rect x="1884" y="900" width="36" height="10" rx="1.5" fill="var(--module-accent, #E11D48)" />
          <rect x="1884" y="930" width="36" height="10" rx="1.5" />
          <rect x="1884" y="960" width="36" height="10" rx="1.5" />
          <rect x="1884" y="990" width="36" height="10" rx="1.5" />
        </g>

        {/* 32 HIGH-DENSITY PARALLEL BUS HIGHWAYS (45° CHAMFERED) */}
        <g stroke="#1A2030" strokeWidth="1.6" fill="none">
          <path d="M 36 65 L 300 65 L 500 265 L 1400 265 L 1600 65 L 1884 65" />
          <path d="M 36 95 L 290 95 L 490 295 L 1400 295 L 1600 95 L 1884 95" />
          <path d="M 36 125 L 280 125 L 480 325 L 1400 325 L 1600 125 L 1884 125" />
          <path d="M 36 155 L 270 155 L 470 355 L 1400 355 L 1600 155 L 1884 155" stroke="var(--module-accent, #E11D48)" strokeWidth="1.8" className="au-bus-stream-fast" />
          <path d="M 36 185 L 260 185 L 460 385 L 1400 385 L 1600 185 L 1884 185" />
          <path d="M 36 215 L 250 215 L 450 415 L 1400 415 L 1600 215 L 1884 215" />
          <path d="M 36 245 L 240 245 L 440 445 L 1400 445 L 1600 245 L 1884 245" stroke="var(--module-accent, #E11D48)" strokeWidth="1.8" className="au-bus-stream" />
          <path d="M 36 275 L 230 275 L 430 475 L 1400 475 L 1600 275 L 1884 275" />
          <path d="M 36 305 L 220 305 L 420 505 L 1400 505 L 1600 305 L 1884 305" />
          <path d="M 36 335 L 210 335 L 410 535 L 1400 535 L 1600 335 L 1884 335" />
          <path d="M 36 365 L 200 365 L 400 565 L 1400 565 L 1600 365 L 1884 365" stroke="var(--module-accent, #E11D48)" strokeWidth="2" className="au-bus-stream-fast" />
          <path d="M 36 395 L 190 395 L 390 595 L 1400 595 L 1600 395 L 1884 395" />
          <path d="M 36 425 L 180 425 L 380 625 L 1400 625 L 1600 425 L 1884 425" />
          <path d="M 36 455 L 170 455 L 370 655 L 1400 655 L 1600 455 L 1884 455" />
          <path d="M 36 485 L 160 485 L 360 685 L 1400 685 L 1600 485 L 1884 485" stroke="var(--module-accent, #E11D48)" strokeWidth="1.8" className="au-bus-stream" />
          <path d="M 36 515 L 150 515 L 350 715 L 1400 715 L 1600 515 L 1884 515" />
          <path d="M 36 545 L 140 545 L 340 745 L 1400 745 L 1600 545 L 1884 545" />
          <path d="M 36 575 L 130 575 L 330 775 L 1400 775 L 1600 575 L 1884 575" />
          <path d="M 36 605 L 120 605 L 320 805 L 1400 805 L 1600 605 L 1884 605" stroke="var(--module-accent, #E11D48)" strokeWidth="2" className="au-bus-stream-fast" />
          <path d="M 36 635 L 110 635 L 310 835 L 1400 835 L 1600 635 L 1884 635" />
          <path d="M 36 665 L 100 665 L 300 865 L 1400 865 L 1600 665 L 1884 665" />
          <path d="M 36 695 L 90 695 L 290 895 L 1400 895 L 1600 695 L 1884 695" stroke="var(--module-accent, #E11D48)" strokeWidth="1.8" className="au-bus-stream" />
          <path d="M 36 725 L 80 725 L 280 925 L 1400 925 L 1600 725 L 1884 725" />
          <path d="M 36 755 L 70 755 L 270 955 L 1400 955 L 1600 755 L 1884 755" />
          <path d="M 36 785 L 60 785 L 260 985 L 1400 985 L 1600 785 L 1884 785" />
          <path d="M 36 815 L 60 815 L 250 1005 L 1400 1005 L 1600 815 L 1884 815" stroke="var(--module-accent, #E11D48)" strokeWidth="2" className="au-bus-stream-fast" />
          <path d="M 36 845 L 80 845 L 240 1005 L 1400 1005 L 1600 845 L 1884 845" />
          <path d="M 36 875 L 100 875 L 230 1005 L 1400 1005 L 1600 875 L 1884 875" />
          <path d="M 36 905 L 120 905 L 220 1005 L 1400 1005 L 1600 905 L 1884 905" stroke="var(--module-accent, #E11D48)" strokeWidth="1.8" className="au-bus-stream" />
          <path d="M 36 935 L 140 935 L 210 1005 L 1400 1005 L 1600 935 L 1884 935" />
          <path d="M 36 965 L 160 965 L 200 1005 L 1400 1005 L 1600 965 L 1884 965" />
          <path d="M 36 995 L 180 995 L 190 1005 L 1400 1005 L 1600 995 L 1884 995" />
        </g>

        {/* EQUALIZATION SERPENTINES (MEANDERS) */}
        <g stroke="var(--module-accent, #E11D48)" strokeWidth="2" fill="none">
          <path d="M 600 355 L 620 355 L 625 335 L 635 375 L 645 335 L 655 375 L 665 335 L 675 375 L 685 335 L 695 375 L 700 355 L 850 355" />
          <path d="M 600 365 L 620 365 L 625 345 L 635 385 L 645 345 L 655 385 L 665 345 L 675 385 L 685 345 L 695 385 L 700 365 L 850 365" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.8" />

          <path d="M 1050 565 L 1070 565 L 1075 540 L 1085 590 L 1095 540 L 1105 590 L 1115 540 L 1125 590 L 1135 540 L 1145 590 L 1150 565 L 1300 565" />
          <path d="M 1050 575 L 1070 575 L 1075 550 L 1085 600 L 1095 550 L 1105 600 L 1115 550 L 1125 600 L 1135 550 L 1145 600 L 1150 575 L 1300 575" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.8" />

          <path d="M 720 805 L 740 805 L 745 780 L 755 830 L 765 780 L 775 830 L 785 780 L 795 830 L 805 780 L 815 830 L 820 805 L 980 805" />
        </g>

        {/* ORTHOGONAL CROSSBARS */}
        <g stroke="#1F283C" strokeWidth="1.5" fill="none">
          <path d="M 960 0 L 960 200 L 910 250 L 910 800 L 960 850 L 960 1080" stroke="var(--module-accent, #E11D48)" strokeWidth="1.8" className="au-bus-stream" />
          <path d="M 975 0 L 975 200 L 925 250 L 925 800 L 975 850 L 975 1080" />
          <path d="M 990 0 L 990 200 L 940 250 L 940 800 L 990 850 L 990 1080" stroke="#FFFFFF" opacity="0.5" />
          <path d="M 1005 0 L 1005 200 L 955 250 L 955 800 L 1005 850 L 1005 1080" />
          <path d="M 1020 0 L 1020 200 L 970 250 L 970 800 L 1020 850 L 1020 1080" stroke="var(--module-accent, #E11D48)" strokeWidth="1.8" className="au-bus-stream" />
        </g>

        {/* METALIZED VIAS & DRILL HOLES */}
        <g fill="#05060A">
          <circle cx="500" cy="265" r="5" stroke="var(--module-accent, #E11D48)" strokeWidth="1.5" className="au-active-via" />
          <circle cx="500" cy="265" r="2" fill="var(--module-accent, #E11D48)" />
          <circle cx="490" cy="295" r="4.5" stroke="#374151" strokeWidth="1.2" />
          <circle cx="490" cy="295" r="1.8" fill="#FFFFFF" />
          <circle cx="480" cy="325" r="4.5" stroke="#374151" strokeWidth="1.2" />
          <circle cx="480" cy="325" r="1.8" fill="#FFFFFF" />
          <circle cx="470" cy="355" r="5" stroke="var(--module-accent, #E11D48)" strokeWidth="1.5" className="au-active-via" />
          <circle cx="470" cy="355" r="2" fill="var(--module-accent, #E11D48)" />

          <circle cx="1400" cy="265" r="5" stroke="var(--module-accent, #E11D48)" strokeWidth="1.5" className="au-active-via" />
          <circle cx="1400" cy="265" r="2" fill="var(--module-accent, #E11D48)" />
          <circle cx="1400" cy="355" r="5" stroke="var(--module-accent, #E11D48)" strokeWidth="1.5" className="au-active-via" />
          <circle cx="1400" cy="355" r="2" fill="var(--module-accent, #E11D48)" />
          <circle cx="1400" cy="445" r="5" stroke="var(--module-accent, #E11D48)" strokeWidth="1.5" className="au-active-via" />
          <circle cx="1400" cy="445" r="2" fill="var(--module-accent, #E11D48)" />
          <circle cx="1400" cy="565" r="5" stroke="var(--module-accent, #E11D48)" strokeWidth="1.5" className="au-active-via" />
          <circle cx="1400" cy="565" r="2" fill="var(--module-accent, #E11D48)" />
          <circle cx="1400" cy="685" r="5" stroke="var(--module-accent, #E11D48)" strokeWidth="1.5" className="au-active-via" />
          <circle cx="1400" cy="685" r="2" fill="var(--module-accent, #E11D48)" />
        </g>

        {/* SILKSCREEN BUS MARKINGS */}
        <g fill="#475569" fontFamily="'JetBrains Mono', monospace" fontSize="8">
          <text x="56" y="45" fontWeight="700" fill="#64748B">AUSTEN HIGH-SPEED BUS TAPESTRY // 128-LANE DIFFERENTIAL BACKPLANE</text>
          <text x="56" y="1040">PCIE GEN4 / DDR4 INTERCONNECT MESH │ IMPEDANCE CONTROLLED Z0 = 90Ω ± 5%</text>
          <text x="520" y="250" fill="var(--module-accent, #E11D48)">BUS_LANE[0..31] // ACTIVE DMA CHANNEL</text>
          <text x="1100" y="525" fill="#94A3B8">LENGTH_MATCHING_DELTA &lt; 0.15mm (SKEW CORRECTION)</text>
          <text x="1420" y="250">BREAKOUT_VIA_MATRIX_64B</text>
        </g>
      </svg>
    </div>
  );
};
