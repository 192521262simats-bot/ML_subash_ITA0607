import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { EvaluationReport, NavTab, PreprocessedDataset } from '../types/recommender';

interface PerformanceDashboardViewProps {
  evaluation: EvaluationReport | null;
  preprocessed: PreprocessedDataset | null;
  onChangeTargetUser: (userId: string) => void;
  onNavigate: (tab: NavTab) => void;
}

export const PerformanceDashboardView: React.FC<PerformanceDashboardViewProps> = ({
  evaluation,
  preprocessed,
  onChangeTargetUser,
  onNavigate,
}) => {
  const [hoveredPoint, setHoveredPoint] = useState<{
    actual: number;
    predicted: number;
    userId: string;
    productName: string;
  } | null>(null);
  const [hoveredErrBin, setHoveredErrBin] = useState<string | null>(null);
  const [hoveredSimBin, setHoveredSimBin] = useState<string | null>(null);

  if (!evaluation) {
    return (
      <div className="mx-auto max-w-6xl px-4 pt-12 pb-12 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-10 text-center">
          <p className="font-mono text-[11px] tracking-[0.16em] text-slate-500 uppercase">
            MODULE 3 · OUTPUT
          </p>
          <h1 className="mt-2 text-2xl font-bold text-white">No evaluation run yet</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
            Run the Recommendation Engine pipeline first to view live RMSE, MAE, Precision@K,
            Recall@K, and evaluation charts.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('engine')}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#1d7afc] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#196ce4]"
          >
            <span>Go to Recommendation Engine</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  const maxScale = evaluation.maxScale;
  const maxErrCount = Math.max(1, ...evaluation.errorHistogram.map((b) => b.count));
  const maxSimCount = Math.max(1, ...evaluation.similarityHistogram.map((b) => b.count));

  const accuracyBars = [
    { label: 'RMSE', value: evaluation.rmse, color: 'from-cyan-500 to-sky-400' },
    { label: 'MAE', value: evaluation.mae, color: 'from-cyan-500 to-sky-400' },
    { label: 'Prec@K', value: evaluation.precisionAtK, color: 'from-cyan-500 to-sky-400' },
    { label: 'Recall@K', value: evaluation.recallAtK, color: 'from-cyan-500 to-sky-400' },
  ];
  const maxAccVal = Math.max(1, ...accuracyBars.map((b) => b.value));

  // SVG coordinate helpers for Predicted vs Actual scatter plot
  const svgW = 460;
  const svgH = 220;
  const padL = 34;
  const padR = 16;
  const padT = 16;
  const padB = 26;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const minVal = 0.8;
  const maxVal = maxScale + 0.2;

  const toX = (val: number) =>
    padL + ((val - minVal) / (maxVal - minVal)) * plotW;
  const toY = (val: number) =>
    padT + plotH - ((val - minVal) / (maxVal - minVal)) * plotH;

  const userIds = preprocessed?.analytics.userIds ?? [evaluation.targetUserId];

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 pb-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] tracking-[0.16em] text-slate-500 uppercase">
            MODULE 3 · OUTPUT
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Performance <span className="text-[#5ca8ff]">Dashboard</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400">
            Run the Recommendation Engine page first — this dashboard pulls live RMSE, MAE,
            Precision@K, and Recall@K from your last run, plus full evaluation charts.
          </p>
        </div>

        <div className="flex items-center gap-2.5 rounded-lg border border-slate-800/80 bg-[#0a1526]/90 px-3.5 py-2 text-xs">
          <span className="font-mono text-slate-400">
            {evaluation.algorithm === 'item-based' ? 'Item-Based CF' : 'User-Based CF'} · K=
            {evaluation.kNeighbors} ·{' '}
            {evaluation.similarityMetric === 'cosine' ? 'Cosine' : 'Pearson'}
          </span>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-5">
          <p className="font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">
            RMSE
          </p>
          <p className="mt-2 font-mono text-3xl font-bold text-sky-400 tabular-nums">
            {evaluation.rmse.toFixed(3)}
          </p>
          <p className="mt-1.5 text-xs text-slate-400">Root mean squared error</p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-5">
          <p className="font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">
            MAE
          </p>
          <p className="mt-2 font-mono text-3xl font-bold text-emerald-400 tabular-nums">
            {evaluation.mae.toFixed(3)}
          </p>
          <p className="mt-1.5 text-xs text-slate-400">Mean absolute error</p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-5">
          <p className="font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">
            PRECISION@K
          </p>
          <p className="mt-2 font-mono text-3xl font-bold text-amber-400 tabular-nums">
            {evaluation.precisionAtK.toFixed(3)}
          </p>
          <p className="mt-1.5 text-xs text-slate-400">Of recommended, % relevant</p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-5">
          <p className="font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">
            RECALL@K
          </p>
          <p className="mt-2 font-mono text-3xl font-bold text-cyan-400 tabular-nums">
            {evaluation.recallAtK.toFixed(3)}
          </p>
          <p className="mt-1.5 text-xs text-slate-400">Of relevant, % recommended</p>
        </div>
      </div>

      {/* 4 Charts Grid (2x2) */}
      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Chart 1: Predicted vs Actual Ratings Scatter */}
        <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold text-white">
              Predicted vs Actual Ratings
            </h2>
            {hoveredPoint && (
              <span className="font-mono text-[11px] text-cyan-300 tabular-nums">
                {hoveredPoint.userId} · Act {hoveredPoint.actual.toFixed(1)} / Pred{' '}
                {hoveredPoint.predicted.toFixed(2)}
              </span>
            )}
          </div>

          <div className="mt-4">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="h-56 w-full overflow-visible"
              role="img"
              aria-label="Predicted vs Actual Ratings scatter plot"
            >
              {/* Grid lines */}
              {[1, 2, 3, 4, 5].map((step) => {
                const tickVal = maxScale === 10 ? step * 2 : step;
                const y = toY(tickVal);
                return (
                  <g key={tickVal}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={svgW - padR}
                      y2={y}
                      stroke="rgba(148,163,184,0.12)"
                      strokeWidth="1"
                    />
                    <text
                      x={padL - 8}
                      y={y + 3}
                      textAnchor="end"
                      className="fill-slate-500 font-mono text-[9px]"
                    >
                      {tickVal}
                    </text>
                  </g>
                );
              })}

              {/* Axes labels */}
              <text
                x={padL + 4}
                y={padT + 8}
                className="fill-slate-400 font-mono text-[10px]"
              >
                Predicted ↑
              </text>
              <text
                x={svgW / 2}
                y={svgH - 4}
                textAnchor="middle"
                className="fill-slate-400 font-mono text-[10px]"
              >
                Actual Rating →
              </text>

              {/* Ideal fit diagonal y=x */}
              <line
                x1={toX(1)}
                y1={toY(1)}
                x2={toX(maxScale)}
                y2={toY(maxScale)}
                stroke="#f43f5e"
                strokeWidth="1.6"
                strokeDasharray="5 4"
                opacity="0.85"
              />

              {/* Scatter Points */}
              {evaluation.scatterPoints.map((pt, i) => (
                <circle
                  key={i}
                  cx={toX(pt.actual)}
                  cy={toY(pt.predicted)}
                  r={3.1}
                  fill="#22d3ee"
                  opacity={0.78}
                  className="cursor-pointer transition-opacity hover:opacity-100"
                  onMouseEnter={() => setHoveredPoint(pt)}
                  onMouseLeave={() => setHoveredPoint(null)}
                />
              ))}
            </svg>
          </div>
        </div>

        {/* Chart 2: Prediction Error Distribution */}
        <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold text-white">
              Prediction Error Distribution
            </h2>
            {hoveredErrBin && (
              <span className="font-mono text-[11px] text-sky-300">{hoveredErrBin}</span>
            )}
          </div>

          <div className="mt-6 flex h-48 items-end gap-1.5 px-1 pt-4">
            {evaluation.errorHistogram.map((bin, idx) => {
              const pct = Math.max(5, (bin.count / maxErrCount) * 100);
              return (
                <div
                  key={idx}
                  onMouseEnter={() =>
                    setHoveredErrBin(
                      `Error [${bin.min.toFixed(1)}, ${bin.max.toFixed(1)}]: ${bin.count} predictions`
                    )
                  }
                  onMouseLeave={() => setHoveredErrBin(null)}
                  className="flex h-full flex-1 flex-col items-center justify-end"
                >
                  <div
                    className="w-full rounded-t bg-[#2574f4] transition-colors hover:bg-sky-400"
                    style={{ height: `${pct * 0.88}%` }}
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-slate-400 tabular-nums">
            <span>{evaluation.errorHistogram[0]?.min.toFixed(1)}</span>
            <span>0.0</span>
            <span>
              +{evaluation.errorHistogram[evaluation.errorHistogram.length - 1]?.max.toFixed(1)}
            </span>
          </div>
        </div>

        {/* Chart 3: Accuracy Metrics Overview */}
        <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-6">
          <h2 className="text-[15px] font-semibold text-white">Accuracy Metrics Overview</h2>

          <div className="mt-6 flex h-52 items-end justify-around gap-4 px-4 pt-6">
            {accuracyBars.map((bar) => {
              const pct = Math.max(8, (bar.value / maxAccVal) * 100);
              return (
                <div
                  key={bar.label}
                  className="flex h-full flex-1 flex-col items-center justify-end"
                >
                  <span className="mb-1.5 font-mono text-[11px] font-semibold text-slate-300 tabular-nums">
                    {bar.value.toFixed(3)}
                  </span>
                  <div
                    className={`w-full max-w-[52px] rounded-t-md bg-gradient-to-t ${bar.color}`}
                    style={{ height: `${pct * 0.78}%` }}
                  />
                  <span className="mt-2.5 font-mono text-[11px] text-slate-400">
                    {bar.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart 4: Similarity Score Distribution */}
        <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold text-white">
              Similarity Score Distribution
            </h2>
            {hoveredSimBin && (
              <span className="font-mono text-[11px] text-violet-300">{hoveredSimBin}</span>
            )}
          </div>

          <div className="mt-6 flex h-48 items-end gap-1.5 px-1 pt-4">
            {evaluation.similarityHistogram.map((bin, idx) => {
              const pct = Math.max(5, (bin.count / maxSimCount) * 100);
              return (
                <div
                  key={idx}
                  onMouseEnter={() =>
                    setHoveredSimBin(
                      `Sim ${bin.min.toFixed(2)}–${bin.max.toFixed(2)}: ${bin.count} pairs`
                    )
                  }
                  onMouseLeave={() => setHoveredSimBin(null)}
                  className="flex h-full flex-1 flex-col items-center justify-end"
                >
                  <div
                    className="w-full rounded-t bg-violet-500 transition-colors hover:bg-violet-400"
                    style={{ height: `${pct * 0.88}%` }}
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-slate-400 tabular-nums">
            <span>0.0</span>
            <span>0.5</span>
            <span>1.0</span>
          </div>
        </div>
      </div>

      {/* Final Output: Recommendation Results */}
      <section className="mt-12 border-t border-slate-800/70 pt-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] tracking-[0.16em] text-slate-500 uppercase">
              FINAL OUTPUT
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-white">
              Recommendation Results
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <label
              htmlFor="dashboard-user-select"
              className="text-xs font-medium text-slate-400"
            >
              Inspect user:
            </label>
            <select
              id="dashboard-user-select"
              value={evaluation.targetUserId}
              onChange={(e) => onChangeTargetUser(e.target.value)}
              className="rounded-lg border border-slate-700/80 bg-[#0a1526] px-3 py-1.5 font-mono text-xs text-sky-300 focus:border-blue-500 focus:outline-none"
            >
              {userIds.slice(0, 40).map((id) => (
                <option key={id} value={id}>
                  {id}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-5">
          <p className="mb-4 text-xs text-slate-400">
            Recommendations delivered for{' '}
            <span className="font-mono font-semibold text-sky-400">
              {evaluation.targetUserId}
            </span>
          </p>

          <div className="divide-y divide-slate-800/60">
            {evaluation.recommendations.map((rec) => {
              const barPct = Math.max(8, (rec.predictedRating / maxScale) * 100);
              return (
                <div
                  key={rec.productId}
                  title={rec.topReason}
                  className="grid grid-cols-[28px_1fr_140px_48px] items-center gap-3 py-3 text-sm"
                >
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {rec.rank}
                  </span>
                  <div className="min-w-0">
                    <span className="block truncate font-medium text-slate-100">
                      {rec.name}
                    </span>
                    <span className="block truncate text-[11px] text-slate-500">
                      {rec.category} · {rec.topReason}
                    </span>
                  </div>
                  <div className="hidden sm:block h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-[#2574f4]"
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                  <span className="text-right font-mono text-xs font-semibold text-sky-400 tabular-nums">
                    {rec.predictedRating.toFixed(2)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
