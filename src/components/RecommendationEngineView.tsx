import React, { useState } from 'react';
import { ArrowRight, Check, Play } from 'lucide-react';
import {
  CFAlgorithm,
  CFConfig,
  CFModelResult,
  DatasetConfig,
  EvaluationReport,
  NavTab,
  PreprocessedDataset,
  RatingScale,
  SimilarityMetric,
} from '../types/recommender';

interface RecommendationEngineViewProps {
  datasetConfig: DatasetConfig;
  cfConfig: CFConfig;
  targetUserId: string;
  topN: number;
  step1Done: boolean;
  step2Done: boolean;
  step3Done: boolean;
  preprocessed: PreprocessedDataset | null;
  cfResult: CFModelResult | null;
  evaluation: EvaluationReport | null;
  onRunStep1: (config: DatasetConfig) => PreprocessedDataset;
  onRunStep2: (config: CFConfig, prepOverride?: PreprocessedDataset) => CFModelResult;
  onRunStep3: (
    userId: string,
    n: number,
    prepOverride?: PreprocessedDataset,
    cfOverride?: CFModelResult
  ) => EvaluationReport;
  onNavigate: (tab: NavTab) => void;
}

export const RecommendationEngineView: React.FC<RecommendationEngineViewProps> = ({
  datasetConfig,
  cfConfig,
  targetUserId,
  topN,
  step1Done,
  step2Done,
  step3Done,
  preprocessed,
  cfResult,
  evaluation,
  onRunStep1,
  onRunStep2,
  onRunStep3,
  onNavigate,
}) => {
  // Local form states synced cleanly with user edits
  const [numUsers, setNumUsers] = useState<number>(datasetConfig.numUsers);
  const [numProducts, setNumProducts] = useState<number>(datasetConfig.numProducts);
  const [ratingScale, setRatingScale] = useState<RatingScale>(datasetConfig.ratingScale);
  const [missingThreshold, setMissingThreshold] = useState<number>(
    datasetConfig.missingThreshold
  );
  const [includePurchases, setIncludePurchases] = useState<boolean>(
    datasetConfig.includePurchases
  );
  const [includeBrowsing, setIncludeBrowsing] = useState<boolean>(
    datasetConfig.includeBrowsing
  );

  const [algorithm, setAlgorithm] = useState<CFAlgorithm>(cfConfig.algorithm);
  const [kNeighbors, setKNeighbors] = useState<number>(cfConfig.kNeighbors);
  const [similarityMetric, setSimilarityMetric] = useState<SimilarityMetric>(
    cfConfig.similarityMetric
  );

  const [userIdInput, setUserIdInput] = useState<string>(targetUserId);
  const [topNInput, setTopNInput] = useState<number>(topN);

  const buildDatasetConfig = (): DatasetConfig => ({
    numUsers: Math.max(15, Math.min(400, Number(numUsers) || 120)),
    numProducts: Math.max(12, Math.min(150, Number(numProducts) || 50)),
    ratingScale,
    missingThreshold: Math.max(5, Math.min(80, Number(missingThreshold) || 30)),
    includeRatings: true,
    includePurchases,
    includeBrowsing,
    seed:
      Math.round(numUsers) * 131 +
      Math.round(numProducts) * 37 +
      Math.round(missingThreshold) * 17 +
      (ratingScale === '1-10' ? 997 : 401),
  });

  const buildCFConfig = (): CFConfig => ({
    algorithm,
    kNeighbors: Math.max(1, Math.min(25, Number(kNeighbors) || 5)),
    similarityMetric,
  });

  const handleStep1Click = () => {
    onRunStep1(buildDatasetConfig());
  };

  const handleStep2Click = () => {
    const activePrep = step1Done && preprocessed ? preprocessed : onRunStep1(buildDatasetConfig());
    onRunStep2(buildCFConfig(), activePrep);
  };

  const handleStep3Click = () => {
    const activePrep = step1Done && preprocessed ? preprocessed : onRunStep1(buildDatasetConfig());
    const activeCF =
      step2Done && cfResult ? cfResult : onRunStep2(buildCFConfig(), activePrep);
    onRunStep3(userIdInput || 'U001', topNInput, activePrep, activeCF);
  };

  const validUserIds = preprocessed?.analytics.userIds ?? ['U001', 'U002', 'U003', 'U004', 'U005'];
  const maxScale = evaluation?.maxScale ?? (ratingScale === '1-10' ? 10 : 5);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 pb-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <p className="font-mono text-[11px] tracking-[0.16em] text-slate-500 uppercase">
          MODULES 1–3
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Recommendation <span className="text-[#5ca8ff]">Engine</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400">
          Run the full pipeline: preprocess data, compute item-based collaborative filtering with
          KNN and cosine similarity, then generate Top-N recommendations for any user.
        </p>
      </div>

      <div className="space-y-6">
        {/* STEP 1 */}
        <section className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-blue-500/15 border border-blue-500/30 font-mono text-xs font-bold text-sky-400">
                1
              </span>
              <div>
                <h2 className="text-[17px] font-bold text-white">
                  Data Collection &amp; Preprocessing
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Define dataset size, rating scale, and missing-value tolerance
                </p>
              </div>
            </div>

            <span
              className={`rounded-md border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider uppercase ${
                step1Done
                  ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-400'
                  : 'border-slate-700 bg-slate-800/70 text-slate-400'
              }`}
            >
              {step1Done ? 'DONE' : 'PENDING'}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Number of users
              </label>
              <input
                type="number"
                min={15}
                max={400}
                value={numUsers}
                onChange={(e) => setNumUsers(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-700/80 bg-[#07101f] px-3.5 py-2.5 font-mono text-sm text-white tabular-nums focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Number of products
              </label>
              <input
                type="number"
                min={12}
                max={150}
                value={numProducts}
                onChange={(e) => setNumProducts(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-700/80 bg-[#07101f] px-3.5 py-2.5 font-mono text-sm text-white tabular-nums focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Rating scale
              </label>
              <select
                value={ratingScale}
                onChange={(e) => setRatingScale(e.target.value as RatingScale)}
                className="w-full rounded-lg border border-slate-700/80 bg-[#07101f] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
              >
                <option value="1-5">1–5 stars</option>
                <option value="1-10">1–10 scale</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Missing value threshold (%)
              </label>
              <input
                type="number"
                min={5}
                max={80}
                value={missingThreshold}
                onChange={(e) => setMissingThreshold(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-700/80 bg-[#07101f] px-3.5 py-2.5 font-mono text-sm text-white tabular-nums focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Interaction signals */}
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-blue-500/35 bg-blue-500/10 px-3 py-1 text-xs font-medium text-sky-300">
              <Check className="h-3.5 w-3.5" />
              Product ratings
            </span>
            <button
              type="button"
              onClick={() => setIncludePurchases((p) => !p)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1 text-xs font-medium transition-colors ${
                includePurchases
                  ? 'border-blue-500/35 bg-blue-500/10 text-sky-300'
                  : 'border-slate-700/80 bg-slate-900/50 text-slate-400 hover:text-slate-200'
              }`}
            >
              {includePurchases && <Check className="h-3.5 w-3.5" />}
              Purchase history
            </button>
            <button
              type="button"
              onClick={() => setIncludeBrowsing((b) => !b)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1 text-xs font-medium transition-colors ${
                includeBrowsing
                  ? 'border-blue-500/35 bg-blue-500/10 text-sky-300'
                  : 'border-slate-700/80 bg-slate-900/50 text-slate-400 hover:text-slate-200'
              }`}
            >
              {includeBrowsing && <Check className="h-3.5 w-3.5" />}
              Browsing history
            </button>
          </div>

          <div className="mt-5">
            <button
              type="button"
              onClick={handleStep1Click}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1d7afc] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:bg-[#196ce4]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Run preprocessing</span>
            </button>
          </div>

          {step1Done && preprocessed && (
            <div className="mt-6 border-t border-slate-800/80 pt-5">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-slate-800 bg-[#07101f]/80 p-3.5">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">
                    USERS RETAINED
                  </p>
                  <p className="mt-1.5 font-mono text-xl font-bold text-white tabular-nums">
                    {preprocessed.analytics.usersRetained}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#07101f]/80 p-3.5">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">
                    PRODUCTS RETAINED
                  </p>
                  <p className="mt-1.5 font-mono text-xl font-bold text-emerald-400 tabular-nums">
                    {preprocessed.analytics.productsRetained}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#07101f]/80 p-3.5">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">
                    MATRIX DENSITY
                  </p>
                  <p className="mt-1.5 font-mono text-xl font-bold text-sky-400 tabular-nums">
                    {preprocessed.analytics.matrixDensity.toFixed(1)}%
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#07101f]/80 p-3.5">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">
                    TRAIN / TEST
                  </p>
                  <p className="mt-1.5 font-mono text-xl font-bold text-cyan-400 tabular-nums">
                    80% / 20%
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
                  <Check className="h-3.5 w-3.5" /> Cleaned dataset
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
                  <Check className="h-3.5 w-3.5" /> User-Item matrix
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
                  <Check className="h-3.5 w-3.5" /> Train/Test datasets
                </span>
              </div>
            </div>
          )}
        </section>

        {/* STEP 2 */}
        <section className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-blue-500/15 border border-blue-500/30 font-mono text-xs font-bold text-sky-400">
                2
              </span>
              <div>
                <h2 className="text-[17px] font-bold text-white">
                  Collaborative Filtering — Item-Based CF + KNN + Cosine
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Compute similarity matrix and predicted ratings
                </p>
              </div>
            </div>

            <span
              className={`rounded-md border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider uppercase ${
                step2Done
                  ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-400'
                  : 'border-slate-700 bg-slate-800/70 text-slate-400'
              }`}
            >
              {step2Done ? 'DONE' : 'PENDING'}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Algorithm
              </label>
              <select
                value={algorithm}
                onChange={(e) => setAlgorithm(e.target.value as CFAlgorithm)}
                className="w-full rounded-lg border border-slate-700/80 bg-[#07101f] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
              >
                <option value="item-based">Item-Based CF (primary)</option>
                <option value="user-based">User-Based CF</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                K — nearest neighbors
              </label>
              <input
                type="number"
                min={1}
                max={25}
                value={kNeighbors}
                onChange={(e) => setKNeighbors(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-700/80 bg-[#07101f] px-3.5 py-2.5 font-mono text-sm text-white tabular-nums focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Similarity metric
              </label>
              <select
                value={similarityMetric}
                onChange={(e) => setSimilarityMetric(e.target.value as SimilarityMetric)}
                className="w-full rounded-lg border border-slate-700/80 bg-[#07101f] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
              >
                <option value="cosine">Cosine Similarity (primary)</option>
                <option value="pearson">Pearson Correlation</option>
              </select>
            </div>
          </div>

          <div className="mt-5">
            <button
              type="button"
              onClick={handleStep2Click}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1d7afc] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:bg-[#196ce4]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Run collaborative filtering</span>
            </button>
          </div>

          {step2Done && cfResult && (
            <div className="mt-6 border-t border-slate-800/80 pt-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-slate-800 bg-[#07101f]/80 p-3.5">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">
                    SIMILARITY PAIRS
                  </p>
                  <p className="mt-1.5 font-mono text-xl font-bold text-white tabular-nums">
                    {cfResult.similarityPairsCount.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#07101f]/80 p-3.5">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">
                    AVG SIMILARITY
                  </p>
                  <p className="mt-1.5 font-mono text-xl font-bold text-sky-400 tabular-nums">
                    {cfResult.avgSimilarity.toFixed(4)}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#07101f]/80 p-3.5">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">
                    PREDICTED RATINGS
                  </p>
                  <p className="mt-1.5 font-mono text-xl font-bold text-emerald-400 tabular-nums">
                    {cfResult.predictedRatingsCount.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <p className="mb-2.5 text-xs font-medium text-slate-400">
                  Similar products found via KNN (sample)
                </p>
                <div className="divide-y divide-slate-800/70 rounded-lg border border-slate-800 bg-[#07101f]/70">
                  {cfResult.sampleNeighbors.map((pair) => (
                    <div
                      key={pair.id}
                      className="flex items-center justify-between px-4 py-2.5 text-xs"
                    >
                      <span className="font-mono text-slate-300">{pair.label}</span>
                      <span className="font-mono font-semibold text-sky-400 tabular-nums">
                        {pair.similarity.toFixed(3)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
                  <Check className="h-3.5 w-3.5" /> Similarity matrix
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
                  <Check className="h-3.5 w-3.5" /> Predicted ratings
                </span>
              </div>
            </div>
          )}
        </section>

        {/* STEP 3 */}
        <section className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-blue-500/15 border border-blue-500/30 font-mono text-xs font-bold text-sky-400">
                3
              </span>
              <div>
                <h2 className="text-[17px] font-bold text-white">
                  Recommendation Delivery &amp; Performance Evaluation
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Generate Top-N recommendations for a target user
                </p>
              </div>
            </div>

            <span
              className={`rounded-md border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider uppercase ${
                step3Done
                  ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-400'
                  : 'border-slate-700 bg-slate-800/70 text-slate-400'
              }`}
            >
              {step3Done ? 'DONE' : 'PENDING'}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Target user ID
              </label>
              <input
                type="text"
                list="engine-user-ids"
                value={userIdInput}
                onChange={(e) => setUserIdInput(e.target.value)}
                placeholder="U001"
                className="w-full rounded-lg border border-slate-700/80 bg-[#07101f] px-3.5 py-2.5 font-mono text-sm text-white uppercase focus:border-blue-500 focus:outline-none"
              />
              <datalist id="engine-user-ids">
                {validUserIds.slice(0, 30).map((id) => (
                  <option key={id} value={id} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Top-N recommendations
              </label>
              <select
                value={topNInput}
                onChange={(e) => setTopNInput(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-700/80 bg-[#07101f] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
              >
                <option value={5}>Top 5</option>
                <option value={10}>Top 10</option>
                <option value={15}>Top 15</option>
                <option value={20}>Top 20</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleStep3Click}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1d7afc] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:bg-[#196ce4]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Generate recommendations</span>
            </button>

            {step3Done && (
              <button
                type="button"
                onClick={() => onNavigate('performance')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#07101f] px-4 py-2.5 text-xs font-medium text-sky-300 transition-colors hover:border-sky-500/50 hover:text-sky-200"
              >
                <span>Open Performance Dashboard</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {step3Done && evaluation && (
            <div className="mt-6 border-t border-slate-800/80 pt-5">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-slate-800 bg-[#07101f]/80 p-3.5">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">
                    RMSE
                  </p>
                  <p className="mt-1.5 font-mono text-2xl font-bold text-sky-400 tabular-nums">
                    {evaluation.rmse.toFixed(3)}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#07101f]/80 p-3.5">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">
                    MAE
                  </p>
                  <p className="mt-1.5 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
                    {evaluation.mae.toFixed(3)}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#07101f]/80 p-3.5">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">
                    PRECISION@K
                  </p>
                  <p className="mt-1.5 font-mono text-2xl font-bold text-amber-400 tabular-nums">
                    {evaluation.precisionAtK.toFixed(3)}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#07101f]/80 p-3.5">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase">
                    RECALL@K
                  </p>
                  <p className="mt-1.5 font-mono text-2xl font-bold text-cyan-400 tabular-nums">
                    {evaluation.recallAtK.toFixed(3)}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <p className="mb-3 text-xs font-medium text-slate-400">
                  Top recommendations for{' '}
                  <span className="font-mono font-semibold text-sky-400">
                    {evaluation.targetUserId}
                  </span>
                </p>

                <div className="divide-y divide-slate-800/60 rounded-lg border border-slate-800 bg-[#07101f]/70">
                  {evaluation.recommendations.map((rec) => {
                    const barPct = Math.max(8, (rec.predictedRating / maxScale) * 100);
                    return (
                      <div
                        key={rec.productId}
                        title={rec.topReason}
                        className="grid grid-cols-[28px_1fr_140px_48px] items-center gap-3 px-4 py-3 text-sm transition-colors hover:bg-slate-800/30"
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

              <div className="mt-4 flex flex-wrap items-center gap-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
                  <Check className="h-3.5 w-3.5" /> Accuracy metrics report
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
                  <Check className="h-3.5 w-3.5" /> Final recommendation results
                </span>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
