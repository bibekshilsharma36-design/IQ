import React from 'react';
import { formatNepaliDecimal, toNepaliNumber } from '../utils/scoring';

interface IqBellCurveProps {
  iqScore: number;
  compact?: boolean;
}

export const IqBellCurve: React.FC<IqBellCurveProps> = ({ iqScore, compact = false }) => {
  const minIq = 55;
  const maxIq = 145;
  const mean = 100;
  const sd = 15;

  const width = 520;
  const height = compact ? 175 : 210;
  const padLeft = 28;
  const padRight = 28;
  const padTop = 34;
  const padBottom = 34;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const iqToX = (val: number) => {
    const clamped = Math.max(minIq, Math.min(maxIq, val));
    return padLeft + ((clamped - minIq) / (maxIq - minIq)) * chartW;
  };

  const pdf = (x: number) => Math.exp(-0.5 * Math.pow((x - mean) / sd, 2));

  const points: string[] = [];
  const areaPoints: string[] = [];
  const steps = 90;
  const baselineY = padTop + chartH;

  areaPoints.push(`${iqToX(minIq).toFixed(1)},${baselineY.toFixed(1)}`);
  for (let i = 0; i <= steps; i++) {
    const iq = minIq + (i / steps) * (maxIq - minIq);
    const x = iqToX(iq);
    const y = baselineY - pdf(iq) * (chartH - 8);
    points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    areaPoints.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  areaPoints.push(`${iqToX(maxIq).toFixed(1)},${baselineY.toFixed(1)}`);

  const markerX = iqToX(iqScore);
  const markerY = baselineY - pdf(Math.max(minIq, Math.min(maxIq, iqScore))) * (chartH - 8);

  const ticks = [70, 85, 100, 115, 130, 145];

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto"
        role="img"
        aria-label={`IQ सामान्य वितरण वक्र, स्कोर ${formatNepaliDecimal(iqScore, 1)}`}
      >
        <defs>
          <linearGradient id="iqCurveFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Subtle vertical gridlines at SD ticks */}
        {ticks.map((tick) => {
          const tx = iqToX(tick);
          return (
            <g key={tick}>
              <line
                x1={tx}
                y1={padTop}
                x2={tx}
                y2={baselineY}
                stroke={tick === 100 ? '#94A3B8' : '#E2E8F0'}
                strokeWidth={tick === 100 ? 1.25 : 1}
                strokeDasharray={tick === 100 ? '4 4' : undefined}
              />
              <text
                x={tx}
                y={baselineY + 18}
                textAnchor="middle"
                fill="#64748B"
                fontSize="11"
                fontFamily="IBM Plex Mono, Noto Sans Devanagari, sans-serif"
              >
                {toNepaliNumber(tick)}
              </text>
            </g>
          );
        })}

        {/* Baseline axis */}
        <line x1={padLeft} y1={baselineY} x2={width - padRight} y2={baselineY} stroke="#CBD5E1" strokeWidth={1.25} />

        {/* Bell curve area and stroke */}
        <polygon points={areaPoints.join(' ')} fill="url(#iqCurveFill)" />
        <polyline
          points={points.join(' ')}
          fill="none"
          stroke="#1E293B"
          strokeWidth={2}
          strokeLinejoin="round"
        />

        {/* Active IQ vertical drop line & point */}
        <line
          x1={markerX}
          y1={markerY}
          x2={markerX}
          y2={baselineY}
          stroke="#1D4ED8"
          strokeWidth={2}
        />
        <circle cx={markerX} cy={markerY} r={5.5} fill="#1D4ED8" stroke="#FFFFFF" strokeWidth={2} />

        {/* Crisp callout label above marker */}
        <g transform={`translate(${Math.max(66, Math.min(width - 66, markerX))}, ${Math.max(18, markerY - 14)})`}>
          <rect x={-44} y={-14} width={88} height={22} rx={4} fill="#0F172A" />
          <text
            x={0}
            y={1}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="11"
            fontWeight="600"
            fontFamily="IBM Plex Mono, Noto Sans Devanagari, sans-serif"
          >
            IQ {formatNepaliDecimal(iqScore, 1)}
          </text>
        </g>
      </svg>
    </div>
  );
};
