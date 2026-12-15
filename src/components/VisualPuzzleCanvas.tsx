import React from 'react';
import { VisualPuzzleType } from '../types/quiz';

interface VisualPuzzleCanvasProps {
  type: VisualPuzzleType;
}

function regularPolygonPoints(cx: number, cy: number, r: number, sides: number, startAngle = -Math.PI / 2): string {
  const pts: string[] = [];
  for (let i = 0; i < sides; i++) {
    const angle = startAngle + (i * 2 * Math.PI) / sides;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`);
  }
  return pts.join(' ');
}

function QuestionBox({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={6}
        fill="#EFF6FF"
        stroke="#1D4ED8"
        strokeWidth={1.75}
        strokeDasharray="4 3"
      />
      <text
        x={x + w / 2}
        y={y + h / 2 + 8}
        textAnchor="middle"
        fill="#1D4ED8"
        fontSize="24"
        fontWeight="700"
        fontFamily="Outfit, sans-serif"
      >
        ?
      </text>
    </g>
  );
}

export const VisualPuzzleCanvas: React.FC<VisualPuzzleCanvasProps> = ({ type }) => {
  return (
    <div className="my-5 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 sm:p-6 flex items-center justify-center overflow-x-auto">
      {type === 'polygon_sides' && (
        <svg viewBox="0 0 460 110" className="w-full max-w-[460px] h-auto" role="img" aria-label="भुजा बढ्दो क्रममा रहेका बहुभुज आकृतिहरू">
          {[3, 4, 5].map((sides, idx) => {
            const x = 18 + idx * 112;
            const cx = x + 42;
            const cy = 54;
            return (
              <g key={sides}>
                <rect x={x} y={12} width={84} height={84} rx={6} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1.25} />
                <polygon
                  points={regularPolygonPoints(cx, cy, 24, sides, sides === 4 ? Math.PI / 4 : -Math.PI / 2)}
                  fill="#EFF6FF"
                  stroke="#0F172A"
                  strokeWidth={2}
                />
                <text x={x + 98} y={60} textAnchor="middle" fill="#64748B" fontSize="16">→</text>
              </g>
            );
          })}
          <QuestionBox x={354} y={12} w={84} h={84} />
        </svg>
      )}

      {type === 'arrow_rotate_90' && (
        <svg viewBox="0 0 460 110" className="w-full max-w-[460px] h-auto" role="img" aria-label="घडीको दिशामा ९० डिग्री घुम्दै गएको तीर">
          {[0, 90, 180].map((deg, idx) => {
            const x = 18 + idx * 112;
            const cx = x + 42;
            const cy = 54;
            return (
              <g key={deg}>
                <rect x={x} y={12} width={84} height={84} rx={6} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1.25} />
                <g transform={`rotate(${deg} ${cx} ${cy})`}>
                  <line x1={cx} y1={cy + 20} x2={cx} y2={cy - 16} stroke="#0F172A" strokeWidth={2.5} strokeLinecap="round" />
                  <polyline points={`${cx - 10},${cy - 7} ${cx},${cy - 18} ${cx + 10},${cy - 7}`} fill="none" stroke="#0F172A" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
                </g>
                <text x={x + 98} y={60} textAnchor="middle" fill="#64748B" fontSize="16">→</text>
              </g>
            );
          })}
          <QuestionBox x={354} y={12} w={84} h={84} />
        </svg>
      )}

      {type === 'dot_grid_shift' && (
        <svg viewBox="0 0 510 105" className="w-full max-w-[510px] h-auto" role="img" aria-label="३ बाई ३ कोठामा कालो थोप्ला सर्ने क्रम">
          {[
            [0, 0],
            [1, 0],
            [2, 0],
            [0, 1],
          ].map(([col, row], idx) => {
            const ox = 10 + idx * 100;
            const oy = 14;
            const cell = 24;
            return (
              <g key={idx}>
                <rect x={ox} y={oy} width={cell * 3} height={cell * 3} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.5} />
                {[1, 2].map((i) => (
                  <g key={i}>
                    <line x1={ox + i * cell} y1={oy} x2={ox + i * cell} y2={oy + cell * 3} stroke="#CBD5E1" strokeWidth={1} />
                    <line x1={ox} y1={oy + i * cell} x2={ox + cell * 3} y2={oy + i * cell} stroke="#CBD5E1" strokeWidth={1} />
                  </g>
                ))}
                <circle cx={ox + col * cell + cell / 2} cy={oy + row * cell + cell / 2} r={6.5} fill="#0F172A" />
                <text x={ox + 86} y={56} textAnchor="middle" fill="#64748B" fontSize="14">→</text>
              </g>
            );
          })}
          <QuestionBox x={410} y={14} w={72} h={72} />
        </svg>
      )}

      {type === 'shading_alternation' && (
        <svg viewBox="0 0 460 110" className="w-full max-w-[460px] h-auto" role="img" aria-label="चार खण्ड भएको वृत्तमा रङ्गिएको खण्डको क्रम">
          {[
            'M 60 54 L 60 24 A 30 30 0 0 1 90 54 Z', // Top-Right
            'M 172 54 L 142 54 A 30 30 0 0 1 172 24 Z', // Top-Left
            'M 284 54 L 284 84 A 30 30 0 0 1 254 54 Z', // Bottom-Left
          ].map((pathD, idx) => {
            const cx = 60 + idx * 112;
            const cy = 54;
            return (
              <g key={idx}>
                <rect x={cx - 42} y={12} width={84} height={84} rx={6} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1.25} />
                <circle cx={cx} cy={cy} r={30} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.75} />
                <path d={pathD} fill="#1D4ED8" />
                <line x1={cx - 30} y1={cy} x2={cx + 30} y2={cy} stroke="#0F172A" strokeWidth={1.25} />
                <line x1={cx} y1={cy - 30} x2={cx} y2={cy + 30} stroke="#0F172A" strokeWidth={1.25} />
                <text x={cx + 56} y={60} textAnchor="middle" fill="#64748B" fontSize="16">→</text>
              </g>
            );
          })}
          <QuestionBox x={354} y={12} w={84} h={84} />
        </svg>
      )}

      {type === 'matrix_shape_count' && (
        <svg viewBox="0 0 300 264" className="w-full max-w-[290px] h-auto" role="img" aria-label="३ बाई ३ आकृति संख्या म्याट्रिक्स">
          {[0, 1, 2].map((row) =>
            [0, 1, 2].map((col) => {
              const x = 14 + col * 92;
              const y = 12 + row * 82;
              if (row === 2 && col === 2) {
                return <QuestionBox key="q" x={x} y={y} w={82} h={72} />;
              }
              const count = col + 1;
              const spacing = 22;
              const startX = x + 41 - ((count - 1) * spacing) / 2;
              const cy = y + 36;
              return (
                <g key={`${row}-${col}`}>
                  <rect x={x} y={y} width={82} height={72} rx={6} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1.25} />
                  {Array.from({ length: count }).map((_, k) => {
                    const cx = startX + k * spacing;
                    if (row === 0) {
                      return <circle key={k} cx={cx} cy={cy} r={7.5} fill="#0F172A" />;
                    }
                    if (row === 1) {
                      return <rect key={k} x={cx - 7} y={cy - 7} width={14} height={14} fill="#1D4ED8" />;
                    }
                    return (
                      <polygon
                        key={k}
                        points={`${cx},${cy - 8} ${cx - 8},${cy + 7} ${cx + 8},${cy + 7}`}
                        fill="#0F172A"
                      />
                    );
                  })}
                </g>
              );
            })
          )}
        </svg>
      )}

      {type === 'cube_faces_net' && (
        <svg viewBox="0 0 280 170" className="w-full max-w-[280px] h-auto" role="img" aria-label="त्रि-आयामिक घन आकृति">
          {/* Isometric wireframe + shaded cube */}
          <polygon points="140,22 206,54 140,86 74,54" fill="#EFF6FF" stroke="#0F172A" strokeWidth={2} strokeLinejoin="round" />
          <polygon points="74,54 140,86 140,152 74,120" fill="#FFFFFF" stroke="#0F172A" strokeWidth={2} strokeLinejoin="round" />
          <polygon points="206,54 140,86 140,152 206,120" fill="#E2E8F0" stroke="#0F172A" strokeWidth={2} strokeLinejoin="round" />
          {/* Hidden back edges */}
          <line x1="140" y1="22" x2="140" y2="88" stroke="#94A3B8" strokeWidth={1.25} strokeDasharray="4 4" />
          <line x1="74" y1="120" x2="140" y2="88" stroke="#94A3B8" strokeWidth={1.25} strokeDasharray="4 4" />
          <line x1="206" y1="120" x2="140" y2="88" stroke="#94A3B8" strokeWidth={1.25} strokeDasharray="4 4" />
          {/* Vertex dots */}
          {[
            [140, 22],
            [206, 54],
            [140, 86],
            [74, 54],
            [74, 120],
            [140, 152],
            [206, 120],
            [140, 88],
          ].map(([vx, vy], i) => (
            <circle key={i} cx={vx} cy={vy} r={3.5} fill={i === 7 ? '#94A3B8' : '#1D4ED8'} />
          ))}
        </svg>
      )}

      {type === 'matrix_xor_lines' && (
        <svg viewBox="0 0 300 264" className="w-full max-w-[290px] h-auto" role="img" aria-label="रेखा खप्ट्याउने XOR म्याट्रिक्स">
          {/* Each cell defines subset of edges: T(top), B(bottom), L(left), R(right), D1(diag \), D2(diag /) */}
          {(
            [
              [['T', 'L'], ['L', 'R'], ['T', 'R']],
              [['T', 'B', 'L'], ['T', 'B'], ['L']],
              [['L', 'T'], ['L', 'B'], null],
            ] as Array<Array<string[] | null>>
          ).map((rowArr, row) =>
            rowArr.map((edges, col) => {
              const x = 14 + col * 92;
              const y = 12 + row * 82;
              if (!edges) {
                return <QuestionBox key="q" x={x} y={y} w={82} h={72} />;
              }
              const x1 = x + 20;
              const x2 = x + 62;
              const y1 = y + 16;
              const y2 = y + 56;
              return (
                <g key={`${row}-${col}`}>
                  <rect x={x} y={y} width={82} height={72} rx={6} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1.25} />
                  {/* Guide corners */}
                  {[
                    [x1, y1],
                    [x2, y1],
                    [x1, y2],
                    [x2, y2],
                  ].map(([px, py], idx) => (
                    <circle key={idx} cx={px} cy={py} r={2} fill="#CBD5E1" />
                  ))}
                  {edges.includes('T') && <line x1={x1} y1={y1} x2={x2} y2={y1} stroke="#0F172A" strokeWidth={3} strokeLinecap="round" />}
                  {edges.includes('B') && <line x1={x1} y1={y2} x2={x2} y2={y2} stroke="#0F172A" strokeWidth={3} strokeLinecap="round" />}
                  {edges.includes('L') && <line x1={x1} y1={y1} x2={x1} y2={y2} stroke="#0F172A" strokeWidth={3} strokeLinecap="round" />}
                  {edges.includes('R') && <line x1={x2} y1={y1} x2={x2} y2={y2} stroke="#0F172A" strokeWidth={3} strokeLinecap="round" />}
                </g>
              );
            })
          )}
        </svg>
      )}

      {type === 'nested_rotation' && (
        <svg viewBox="0 0 510 105" className="w-full max-w-[510px] h-auto" role="img" aria-label="४५ डिग्री घडीको दिशामा घुम्ने भित्री सूचक">
          {[0, 45, 90, 135].map((deg, idx) => {
            const x = 10 + idx * 100;
            const cx = x + 36;
            const cy = 50;
            return (
              <g key={deg}>
                <rect x={x} y={14} width={72} height={72} rx={6} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.5} />
                <circle cx={cx} cy={cy} r={24} fill="none" stroke="#E2E8F0" strokeWidth={1.25} />
                <g transform={`rotate(${deg} ${cx} ${cy})`}>
                  <polygon points={`${cx},${cy - 21} ${cx - 8},${cy + 6} ${cx + 8},${cy + 6}`} fill="#1D4ED8" />
                </g>
                <circle cx={cx} cy={cy} r={3} fill="#0F172A" />
                <text x={x + 86} y={56} textAnchor="middle" fill="#64748B" fontSize="14">→</text>
              </g>
            );
          })}
          <QuestionBox x={410} y={14} w={72} h={72} />
        </svg>
      )}

      {type === 'matrix_latin_square' && (
        <svg viewBox="0 0 300 264" className="w-full max-w-[290px] h-auto" role="img" aria-label="३ बाई ३ ल्याटिन आकृति तथा रङ्ग म्याट्रिक्स">
          {(
            [
              [
                { shape: 'circle', fill: '#FFFFFF' },
                { shape: 'square', fill: '#94A3B8' },
                { shape: 'triangle', fill: '#0F172A' },
              ],
              [
                { shape: 'square', fill: '#0F172A' },
                { shape: 'triangle', fill: '#FFFFFF' },
                { shape: 'circle', fill: '#94A3B8' },
              ],
              [
                { shape: 'triangle', fill: '#94A3B8' },
                { shape: 'circle', fill: '#0F172A' },
                null,
              ],
            ] as Array<Array<{ shape: 'circle' | 'square' | 'triangle'; fill: string } | null>>
          ).map((rowArr, row) =>
            rowArr.map((item, col) => {
              const x = 14 + col * 92;
              const y = 12 + row * 82;
              if (!item) {
                return <QuestionBox key="q" x={x} y={y} w={82} h={72} />;
              }
              const cx = x + 41;
              const cy = y + 36;
              return (
                <g key={`${row}-${col}`}>
                  <rect x={x} y={y} width={82} height={72} rx={6} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1.25} />
                  {item.shape === 'circle' && (
                    <circle cx={cx} cy={cy} r={18} fill={item.fill} stroke="#0F172A" strokeWidth={2} />
                  )}
                  {item.shape === 'square' && (
                    <rect x={cx - 17} y={cy - 17} width={34} height={34} fill={item.fill} stroke="#0F172A" strokeWidth={2} />
                  )}
                  {item.shape === 'triangle' && (
                    <polygon
                      points={`${cx},${cy - 19} ${cx - 19},${cy + 15} ${cx + 19},${cy + 15}`}
                      fill={item.fill}
                      stroke="#0F172A"
                      strokeWidth={2}
                      strokeLinejoin="round"
                    />
                  )}
                </g>
              );
            })
          )}
        </svg>
      )}

      {type === 'cube_painted_cut' && (
        <svg viewBox="0 0 260 190" className="w-full max-w-[260px] h-auto" role="img" aria-label="३ बाई ३ बाई ३ मा काटिएको नीलो रङ्ग लगाइएको घन">
          {/* Top face 3x3 grid */}
          {(() => {
            const ox = 130;
            const oy = 20;
            const dx = 28;
            const dy = 14;
            const vh = 28;
            const polys: React.ReactNode[] = [];
            // Top face
            for (let r = 0; r < 3; r++) {
              for (let c = 0; c < 3; c++) {
                const p1x = ox + (c - r) * dx;
                const p1y = oy + (c + r) * dy;
                const pts = `${p1x},${p1y} ${p1x + dx},${p1y + dy} ${p1x},${p1y + 2 * dy} ${p1x - dx},${p1y + dy}`;
                polys.push(
                  <polygon key={`t-${r}-${c}`} points={pts} fill="#DBEAFE" stroke="#1E3A8A" strokeWidth={1.25} />
                );
              }
            }
            // Left face (r = 2 fixed along front-left edge, c goes 0..2, z goes 0..2)
            for (let z = 0; z < 3; z++) {
              for (let r = 0; r < 3; r++) {
                const bx = ox - 3 * dx + r * dx;
                const by = oy + 3 * dy + r * dy + z * vh;
                const pts = `${bx},${by} ${bx + dx},${by + dy} ${bx + dx},${by + dy + vh} ${bx},${by + vh}`;
                polys.push(
                  <polygon key={`l-${z}-${r}`} points={pts} fill="#93C5FD" stroke="#1E3A8A" strokeWidth={1.25} />
                );
              }
            }
            // Right face
            for (let z = 0; z < 3; z++) {
              for (let c = 0; c < 3; c++) {
                const bx = ox + c * dx;
                const by = oy + 6 * dy - c * dy + z * vh;
                const pts = `${bx},${by} ${bx + dx},${by - dy} ${bx + dx},${by - dy + vh} ${bx},${by + vh}`;
                polys.push(
                  <polygon key={`r-${z}-${c}`} points={pts} fill="#3B82F6" stroke="#1E3A8A" strokeWidth={1.25} />
                );
              }
            }
            return polys;
          })()}
        </svg>
      )}
    </div>
  );
};
