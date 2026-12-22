import { useMemo } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  getElapsedWorkingHoursFromStart,
  isSameOperator,
  normalizeProcessName,
  OPERATOR_COLORS,
  parseTimeToDate,
} from '../../domain/monitorMetrics';
import type {
  MonitorMachineItem,
  OperatorColorToken,
  OperatorMetricData,
  ProcessGroupCard,
} from '../../types/monitor';
import type { RawRegistroProducao } from '../../types/supervisao';

interface OperadorGraficosCascataProps {
  card: ProcessGroupCard;
  opData: OperatorMetricData;
  dbRegistros: RawRegistroProducao[];
  procHistPPH: number;
  getMachineOperatorData: (machine: MonitorMachineItem) => OperatorMetricData;
}

interface CompOperatorMeta extends OperatorMetricData {
  dataKey: string;
  color: OperatorColorToken;
  mRecords: RawRegistroProducao[];
}

export function OperadorGraficosCascata({
  card,
  opData,
  dbRegistros,
  procHistPPH,
  getMachineOperatorData,
}: OperadorGraficosCascataProps) {
  const individualHourlyData = useMemo(() => {
    const hourSlots = ['07h', '08h', '09h', '10h', '11h', '12h', '13h', '14h', '15h', '16h', '17h'];
    const opRecords = opData.registros || [];
    const totalConforme = Number(opData.totalPecas || 0);
    const pphReal = Number(opData.pphReal || 0);

    return hourSlots.map((slot, idx) => {
      const slotHour = parseInt(slot.replace('h', ''), 10);
      const elapsedWorking = getElapsedWorkingHoursFromStart(7, slotHour);
      const mediaT30 = Math.round(elapsedWorking * (procHistPPH || 30));
      const mediaHistOperadora = Math.round(elapsedWorking * (pphReal > 0 ? pphReal : procHistPPH || 30));

      let mediaOperadora = 0;
      if (opRecords.length > 0) {
        const recordsUpToSlot = opRecords.filter((r) => {
          const d = parseTimeToDate(r.horario_termino || r.created_at, r.data);
          return d.getHours() <= slotHour;
        });
        const cumulativeTotal = recordsUpToSlot.reduce(
          (sum, r) => sum + (Number(r.quantidade ?? r.quantidade_pecas ?? r.producao_conforme) || 0),
          0
        );
        const cumulativeRefugo = recordsUpToSlot.reduce(
          (sum, r) => sum + (Number(r.refugo ?? r.refugo_hoje ?? r.pcs_refugo) || 0),
          0
        );
        const cumulativeRetraTerc = recordsUpToSlot.reduce(
          (sum, r) => sum + (Number(r.retrabalho_terceiro ?? r.retra_terceiro ?? r.retrabalho_externo) || 0),
          0
        );
        mediaOperadora = Math.max(0, cumulativeTotal - (cumulativeRefugo + cumulativeRetraTerc));
      } else if (totalConforme > 0) {
        const currentSlotIdx = 7; // 14h
        if (idx <= currentSlotIdx) {
          mediaOperadora = Math.round(totalConforme * ((idx + 1) / (currentSlotIdx + 1)));
        } else {
          mediaOperadora = Math.round(totalConforme + pphReal * (idx - currentSlotIdx));
        }
      } else {
        mediaOperadora = 0;
      }

      return {
        hora: slot,
        mediaOperadora,
        mediaT30,
        mediaHistOperadora,
      };
    });
  }, [opData, procHistPPH]);

  const { compHourlyData, allOpsMeta } = useMemo(() => {
    const hourSlots = ['07h', '08h', '09h', '10h', '11h', '12h', '13h', '14h', '15h', '16h', '17h'];
    const normalizedProc = normalizeProcessName(card.processoAtual);

    const opsList: CompOperatorMeta[] = (card.machines || []).map((m, idx) => {
      const singleOpData = getMachineOperatorData(m);
      const mRecords = dbRegistros.filter((r) => {
        const rProc = String(r.operacao_nome || r.processo_nome || r.processo || '')
          .trim()
          .toUpperCase();
        if (normalizeProcessName(rProc) !== normalizedProc) return false;
        if (singleOpData.opName && singleOpData.opName !== '-' && !singleOpData.opName.startsWith('MÁQ')) {
          return isSameOperator(r.operadora_nome || r.operadora, singleOpData.opName);
        }
        const rNum = String(r.num_maquina || r.numero_maquina || r.maquina_id || r.maquina || '')
          .trim()
          .toUpperCase();
        return Boolean(singleOpData.maqNum && rNum === String(singleOpData.maqNum).toUpperCase());
      });

      return {
        ...singleOpData,
        dataKey: `op_${idx}`,
        color: OPERATOR_COLORS[idx % OPERATOR_COLORS.length],
        mRecords,
      };
    });

    const hourly = hourSlots.map((slot, sIdx) => {
      const slotHour = parseInt(slot.replace('h', ''), 10);
      const point: Record<string, string | number> = { hora: slot };

      opsList.forEach((op) => {
        if (op.mRecords && op.mRecords.length > 0) {
          const recordsUpToSlot = op.mRecords.filter((r) => {
            const d = parseTimeToDate(r.horario_termino || r.created_at, r.data);
            return d.getHours() <= slotHour;
          });
          const total = recordsUpToSlot.reduce(
            (sum, r) => sum + (Number(r.quantidade ?? r.quantidade_pecas ?? r.producao_conforme) || 0),
            0
          );
          const ref = recordsUpToSlot.reduce(
            (sum, r) => sum + (Number(r.refugo ?? r.refugo_hoje ?? r.pcs_refugo) || 0),
            0
          );
          const retP = recordsUpToSlot.reduce(
            (sum, r) => sum + (Number(r.retrabalho_proprio ?? r.retra_proprio ?? r.retrabalho_interno) || 0),
            0
          );
          point[op.dataKey] = Math.max(0, total - (ref + retP));
        } else if (op.totalPecas > 0) {
          const currentSlotIdx = 7; // 14h
          const opTotal = Number(op.totalPecas || 0);
          const opPph = Number(op.pphReal || 0);
          if (sIdx <= currentSlotIdx) {
            point[op.dataKey] = Math.round(opTotal * ((sIdx + 1) / (currentSlotIdx + 1)));
          } else {
            point[op.dataKey] = Math.round(opTotal + opPph * (sIdx - currentSlotIdx));
          }
        } else {
          point[op.dataKey] = 0;
        }
      });

      const elapsedWorking = getElapsedWorkingHoursFromStart(7, slotHour);
      point.mediaT30 = Math.round(elapsedWorking * (procHistPPH || 30));

      return point;
    });

    return { compHourlyData: hourly, allOpsMeta: opsList };
  }, [card, dbRegistros, getMachineOperatorData, procHistPPH]);

  return (
    <div className="bg-[#F7F5F0] border border-purple-800/40 rounded-xl p-3 shadow-xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* GRÁFICO 1: RITMO INDIVIDUAL */}
        <div className="bg-[#F7F5F0] border border-[#D6D1C6] rounded-lg p-2.5 flex flex-col gap-1.5">
          <div className="flex items-center justify-between border-b border-[#D6D1C6] pb-1.5">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-mono font-bold text-[#182026] uppercase tracking-wider">
                RITMO: {opData.opName}
              </span>
              <span className="text-[9.5px] font-mono text-[#64748B] bg-[#F7F5F0] px-1.5 py-0.2 rounded border border-[#D6D1C6]">
                MÁQ {opData.maqNum}
              </span>
            </div>
            <span className="text-[10px] font-mono font-bold text-blue-400">
              {opData.pphReal} PPH • {opData.totalPecas} pçs
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-[9px] font-mono font-bold pt-0.5">
            <span className="text-blue-400">Hoje ({opData.pphReal} PPH)</span>
            <span className="flex items-center gap-1 text-pink-400">
              <span className="w-2 h-0.5 bg-pink-500 inline-block" />
              Meta T30 ({procHistPPH} PPH)
            </span>
            <span className="text-purple-400">Média T30 Op</span>
          </div>

          <div className="w-full h-[155px] min-h-[155px] bg-[#F7F5F0] p-1.5 rounded border border-[#D6D1C6]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={individualHourlyData}>
                <CartesianGrid stroke="#22232e" strokeDasharray="3 3" />
                <XAxis dataKey="hora" stroke="#71717a" fontSize={9} tickLine={false} />
                <YAxis hide={true} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#3f3f46',
                    borderRadius: '6px',
                    fontSize: '10px',
                    fontFamily: 'monospace',
                  }}
                  formatter={(val, name) => {
                    if (val == null) return ['', ''];
                    if (name === 'mediaOperadora') return [`${val} pçs`, 'Produção Real Hoje'];
                    if (name === 'mediaT30') return [`${val} pçs`, 'Meta Processo T30'];
                    if (name === 'mediaHistOperadora') return [`${val} pçs`, 'Média Op T30'];
                    return [`${val} pçs`, String(name ?? '')];
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="mediaOperadora"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#2563eb', stroke: '#3b82f6' }}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="mediaT30"
                  stroke="#ec4899"
                  strokeWidth={1.5}
                  strokeDasharray="3 3"
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="mediaHistOperadora"
                  stroke="#a855f7"
                  strokeWidth={2}
                  dot={{ r: 2.5, fill: '#a855f7', stroke: '#a855f7' }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* GRÁFICO 2: COMPARATIVO DA OPERAÇÃO */}
        <div className="bg-[#F7F5F0] border border-[#D6D1C6] rounded-lg p-2.5 flex flex-col gap-1.5">
          <div className="flex items-center justify-between border-b border-[#D6D1C6] pb-1.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className="text-[11px] font-mono font-bold text-[#182026] uppercase tracking-wider whitespace-normal break-words leading-tight"
                title={card.processoAtual}
              >
                COMPARATIVO: {card.processoAtual}
              </span>
            </div>
            <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-950/40 px-1.5 py-0.2 rounded border border-amber-600/40 shrink-0">
              Meta T30: {procHistPPH} PPH
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[9px] font-mono font-bold pt-0.5">
            {allOpsMeta.map((op) => (
              <span key={op.dataKey} className={op.color.text}>
                {op.opName} ({op.pphReal} PPH)
              </span>
            ))}
            <span className="flex items-center gap-1 text-amber-400">
              <span className="w-2 h-0.5 bg-amber-500 inline-block" />
              Média T30
            </span>
          </div>

          <div className="w-full h-[155px] min-h-[155px] bg-[#F7F5F0] p-1.5 rounded border border-[#D6D1C6]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={compHourlyData}>
                <CartesianGrid stroke="#22232e" strokeDasharray="3 3" />
                <XAxis dataKey="hora" stroke="#71717a" fontSize={9} tickLine={false} />
                <YAxis hide={true} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#3f3f46',
                    borderRadius: '6px',
                    fontSize: '10px',
                    fontFamily: 'monospace',
                  }}
                  formatter={(val, name) => {
                    if (name === 'mediaT30') {
                      return [`${val ?? 0} pçs`, `Meta T30 (${procHistPPH} PPH)`];
                    }
                    const found = allOpsMeta.find((o) => o.dataKey === name);
                    return [
                      `${val ?? 0} pçs`,
                      found ? `${found.opName} (${found.pphReal} PPH)` : String(name ?? ''),
                    ];
                  }}
                />
                {allOpsMeta.map((op) => (
                  <Line
                    key={op.dataKey}
                    type="monotone"
                    dataKey={op.dataKey}
                    stroke={op.color.stroke}
                    strokeWidth={2}
                    dot={{ r: 2.5, fill: op.color.fill, stroke: op.color.stroke }}
                    isAnimationActive={false}
                  />
                ))}
                <Line
                  type="monotone"
                  dataKey="mediaT30"
                  stroke="#f59e0b"
                  strokeWidth={1.5}
                  strokeDasharray="3 3"
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
