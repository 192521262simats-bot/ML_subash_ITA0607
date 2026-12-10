import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { DatasetAnalytics, DatasetConfig, RatingScale } from '../types/recommender';

interface DatasetAnalyticsViewProps {
  config: DatasetConfig;
  analytics: DatasetAnalytics | null;
  onGenerate: (nextConfig: DatasetConfig) => void;
}

export const DatasetAnalyticsView: React.FC<DatasetAnalyticsViewProps> = ({
  config,
  analytics,
  onGenerate,
}) => {
  const [numUsers, setNumUsers] = useState<number>(config.numUsers);
  const [numProducts, setNumProducts] = useState<number>(config.numProducts);
  const [ratingScale, setRatingScale] = useState<RatingScale>(config.ratingScale);
  const [missingThreshold, setMissingThreshold] = useState<number>(config.missingThreshold);
  const [hoveredCell, setHoveredCell] = useState<{
    userId: string;
    productId: string;
    productName: string;
    rating: number | null;
  } | null>(null);
  const [hoveredBar, setHoveredBar] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate({
      ...config,
      numUsers: Math.max(15, Math.min(400, Number(numUsers) || 120)),
      numProducts: Math.max(12, Math.min(150, Number(numProducts) || 50)),
      ratingScale,
      missingThreshold: Math.max(5, Math.min(80, Number(missingThreshold) || 30)),
      seed:
        Math.round(numUsers) * 131 +
        Math.round(numProducts) * 37 +
        Math.round(missingThreshold) * 17 +
        (ratingScale === '1-10' ? 997 : 401),
    });
  };

  const maxRatingCount = analytics
    ? Math.max(1, ...analytics.ratingDistribution.map((d) => d.count))
    : 1;
  const maxUserActivity = analytics
    ? Math.max(1, ...analytics.userActivityBins.map((b) => b.count))
    : 1;
  const maxPopCount = analytics
    ? Math.max(1, ...analytics.productPopularity.map((p) => p.count))
    : 1;
  const maxCatCount = analytics
    ? Math.max(1, ...analytics.categoryCounts.map((c) => c.count))
    : 1;
  const maxScaleNum = analytics?.config.ratingScale === '1-10' ? 10 : 5;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 pb-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <p className="font-mono text-[11px] tracking-[0.16em] text-slate-500 uppercase">
          MODULE 1 · OUTPUT
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Dataset <span className="text-[#5ca8ff]">Analytics</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400">
          Generate a synthetic dataset (or inspect parameters) to see preprocessing statistics,
          missing-value analysis, rating distribution, user activity, and product popularity.
        </p>
      </div>

      {/* Parameter Form Card */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="analytics-users"
              className="mb-1.5 block text-xs font-medium text-slate-400"
            >
              Number of users
            </label>
            <input
              id="analytics-users"
              type="number"
              min={15}
              max={400}
              value={numUsers}
              onChange={(e) => setNumUsers(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700/80 bg-[#07101f] px-3.5 py-2.5 font-mono text-sm text-white tabular-nums focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="analytics-products"
              className="mb-1.5 block text-xs font-medium text-slate-400"
            >
              Number of products
            </label>
            <input
              id="analytics-products"
              type="number"
              min={12}
              max={150}
              value={numProducts}
              onChange={(e) => setNumProducts(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700/80 bg-[#07101f] px-3.5 py-2.5 font-mono text-sm text-white tabular-nums focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="analytics-scale"
              className="mb-1.5 block text-xs font-medium text-slate-400"
            >
              Rating scale
            </label>
            <select
              id="analytics-scale"
              value={ratingScale}
              onChange={(e) => setRatingScale(e.target.value as RatingScale)}
              className="w-full rounded-lg border border-slate-700/80 bg-[#07101f] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="1-5">1–5 stars</option>
              <option value="1-10">1–10 scale</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="analytics-threshold"
              className="mb-1.5 block text-xs font-medium text-slate-400"
            >
              Missing value threshold (%)
            </label>
            <input
              id="analytics-threshold"
              type="number"
              min={5}
              max={80}
              value={missingThreshold}
              onChange={(e) => setMissingThreshold(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700/80 bg-[#07101f] px-3.5 py-2.5 font-mono text-sm text-white tabular-nums focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="mt-5">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-[#1d7afc] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:bg-[#196ce4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Generate &amp; analyze dataset</span>
          </button>
        </div>
      </form>

      {analytics && (
        <div className="mt-10 space-y-6">
          {/* Summary Header + 5 KPI Cards */}
          <div>
            <p className="font-mono text-[11px] tracking-[0.16em] text-slate-500 uppercase">
              DATASET STATISTICS
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-white">
              Cleaned dataset summary
            </h2>

            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-4">
                <p className="font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">
                  USERS RETAINED
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
                  {analytics.usersRetained}
                </p>
              </div>

              <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-4">
                <p className="font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">
                  PRODUCTS RETAINED
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
                  {analytics.productsRetained}
                </p>
              </div>

              <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-4">
                <p className="font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">
                  TOTAL RATINGS
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-sky-400 tabular-nums">
                  {analytics.totalRatings.toLocaleString()}
                </p>
              </div>

              <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-4">
                <p className="font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">
                  MATRIX DENSITY
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-cyan-400 tabular-nums">
                  {analytics.matrixDensity.toFixed(1)}%
                </p>
              </div>

              <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-4">
                <p className="font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">
                  MISSING %
                </p>
                <p className="mt-2 font-mono text-2xl font-bold text-amber-400 tabular-nums">
                  {analytics.missingPercent}%
                </p>
              </div>
            </div>
          </div>

          {/* Row 1: Missing Values Analysis & Rating Distribution */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Missing Values Analysis */}
            <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[15px] font-semibold text-white">
                  Missing Values Analysis
                </h3>
                {hoveredCell && (
                  <span className="font-mono text-[11px] text-slate-300 tabular-nums">
                    {hoveredCell.userId} · {hoveredCell.productId}:{' '}
                    {hoveredCell.rating !== null ? `${hoveredCell.rating}★` : 'Missing'}
                  </span>
                )}
              </div>

              <div className="mt-5 flex flex-col gap-1.5">
                {analytics.missingSampleGrid.map((row, rIdx) => (
                  <div key={rIdx} className="flex gap-1.5">
                    {row.map((cell, cIdx) => (
                      <div
                        key={cIdx}
                        onMouseEnter={() => setHoveredCell(cell)}
                        onMouseLeave={() => setHoveredCell(null)}
                        title={`${cell.userId} · ${cell.productName}: ${
                          cell.rating !== null ? cell.rating : 'Missing'
                        }`}
                        className={`flex-1 aspect-square rounded-[3px] transition-transform duration-100 hover:scale-110 ${
                          cell.rating !== null
                            ? 'bg-emerald-600/55 border border-emerald-500/30'
                            : 'bg-rose-500/75 border border-rose-400/40'
                        }`}
                      />
                    ))}
                  </div>
                ))}
              </div>

              <p className="mt-4 text-xs text-slate-400">
                Red cells indicate missing ratings (sparse interactions) in a sample of the
                user-item matrix.
              </p>
            </div>

            {/* Rating Distribution */}
            <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-semibold text-white">Rating Distribution</h3>
                <span className="font-mono text-[11px] text-slate-500">
                  {analytics.config.ratingScale === '1-10' ? '1–10 scale' : '1–5 stars'}
                </span>
              </div>

              <div className="mt-6 flex h-56 items-end justify-between gap-2.5 px-2 pt-6">
                {analytics.ratingDistribution.map((bar) => {
                  const heightPct = Math.max(6, (bar.count / maxRatingCount) * 100);
                  return (
                    <div
                      key={bar.label}
                      className="flex flex-1 flex-col items-center h-full justify-end group"
                    >
                      <span className="mb-1.5 font-mono text-[11px] font-semibold text-slate-300 tabular-nums">
                        {bar.count}
                      </span>
                      <div
                        className="w-full max-w-[44px] rounded-t-md bg-gradient-to-t from-amber-500 to-yellow-400 transition-opacity group-hover:opacity-90"
                        style={{ height: `${heightPct * 0.78}%` }}
                      />
                      <span className="mt-2 font-mono text-[11px] text-slate-400">
                        {bar.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Row 2: User Activity Analysis & Product Popularity Analysis */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* User Activity Analysis */}
            <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[15px] font-semibold text-white">
                  User Activity Analysis
                </h3>
                {hoveredBar && (
                  <span className="font-mono text-[11px] text-sky-300">{hoveredBar}</span>
                )}
              </div>

              <div className="mt-6 flex h-48 items-end gap-1.5 px-1 pt-4">
                {analytics.userActivityBins.map((bin, idx) => {
                  const pct = Math.max(6, (bin.count / maxUserActivity) * 100);
                  return (
                    <div
                      key={idx}
                      onMouseEnter={() =>
                        setHoveredBar(`${bin.min}–${bin.max} ratings: ${bin.count} users`)
                      }
                      onMouseLeave={() => setHoveredBar(null)}
                      className="flex h-full flex-1 flex-col items-center justify-end"
                    >
                      <div
                        className="w-full rounded-t bg-[#2574f4] transition-colors hover:bg-sky-400"
                        style={{ height: `${pct * 0.85}%` }}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-slate-400 tabular-nums">
                <span>{analytics.userActivityBins[0]?.min ?? 0} ratings</span>
                <span>
                  {analytics.userActivityBins[analytics.userActivityBins.length - 1]?.max ?? 0}{' '}
                  ratings
                </span>
              </div>

              <p className="mt-3 text-xs text-slate-400">
                Distribution of how many ratings each user has given.
              </p>
            </div>

            {/* Product Popularity Analysis */}
            <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-6">
              <h3 className="text-[15px] font-semibold text-white">
                Product Popularity Analysis
              </h3>

              <div className="mt-4 space-y-2.5">
                {analytics.productPopularity.map((item) => {
                  const pct = Math.max(8, (item.count / maxPopCount) * 100);
                  return (
                    <div
                      key={item.code}
                      className="grid grid-cols-[140px_1fr_44px] items-center gap-3 text-xs"
                    >
                      <span className="truncate text-slate-300" title={item.name}>
                        {item.name}
                      </span>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800/80">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-right font-mono text-[11px] text-slate-300 tabular-nums">
                        {item.count}
                      </span>
                    </div>
                  );
                })}
              </div>

              <p className="mt-4 text-xs text-slate-400">
                Top products ranked by number of ratings received.
              </p>
            </div>
          </div>

          {/* Row 3: Product Category Analysis & Category Engagement Score */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Product Category Analysis */}
            <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-6">
              <h3 className="text-[15px] font-semibold text-white">
                Product Category Analysis
              </h3>

              <div className="mt-5 space-y-3.5">
                {analytics.categoryCounts.map((cat) => {
                  const pct = Math.max(8, (cat.count / maxCatCount) * 100);
                  return (
                    <div
                      key={cat.category}
                      className="grid grid-cols-[115px_1fr_52px] items-center gap-3 text-xs"
                    >
                      <span className="truncate text-slate-300">{cat.category}</span>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800/80">
                        <div
                          className="h-full rounded-full bg-violet-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-right font-mono text-[11px] text-slate-300 tabular-nums">
                        {cat.count}
                      </span>
                    </div>
                  );
                })}
              </div>

              <p className="mt-5 text-xs text-slate-400">
                Distribution of ratings across product categories (Electronics, Clothing, Books,
                Home &amp; Kitchen, Sports).
              </p>
            </div>

            {/* Category Engagement Score */}
            <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-6">
              <h3 className="text-[15px] font-semibold text-white">
                Category Engagement Score
              </h3>

              <div className="mt-5 space-y-3.5">
                {analytics.categoryEngagement.map((cat) => {
                  const pct = Math.max(8, (cat.avgRating / maxScaleNum) * 100);
                  return (
                    <div
                      key={cat.category}
                      className="grid grid-cols-[115px_1fr_52px] items-center gap-3 text-xs"
                    >
                      <span className="truncate text-slate-300">{cat.category}</span>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800/80">
                        <div
                          className="h-full rounded-full bg-cyan-400"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-right font-mono text-[11px] text-slate-300 tabular-nums">
                        {cat.avgRating.toFixed(2)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <p className="mt-5 text-xs text-slate-400">
                Average rating per category — higher = more user satisfaction.
              </p>
            </div>
          </div>

          {/* User-Item Interaction Matrix Preview Table */}
          <div className="pt-4">
            <p className="font-mono text-[11px] tracking-[0.16em] text-slate-500 uppercase">
              PREVIEW
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-white">
              User-Item Interaction Matrix
            </h2>

            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-800/80 bg-[#0a1526]/90">
              <table className="w-full min-w-[700px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800/80 bg-[#07101f]/70">
                    <th className="px-4 py-3 font-mono text-[11px] font-medium text-slate-400">
                      User \ Product
                    </th>
                    {analytics.previewProducts.map((prod) => (
                      <th
                        key={prod.code}
                        title={prod.name}
                        className="px-3 py-3 text-center font-mono text-[11px] font-medium text-slate-400"
                      >
                        {prod.code}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {analytics.previewRows.map((row) => (
                    <tr
                      key={row.userId}
                      className="transition-colors hover:bg-slate-800/25"
                    >
                      <td className="px-4 py-2.5 font-mono text-xs font-semibold text-slate-300">
                        {row.userId}
                      </td>
                      {row.ratings.map((val, cIdx) => (
                        <td key={cIdx} className="px-3 py-2 text-center">
                          {val !== null ? (
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded border border-cyan-500/30 bg-cyan-950/50 font-mono text-[11px] font-semibold text-cyan-300 tabular-nums">
                              {val}
                            </span>
                          ) : (
                            <span className="font-mono text-slate-600">-</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
