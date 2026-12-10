import React, { useState } from 'react';
import { CheckCircle2, Play } from 'lucide-react';
import {
  CFConfig,
  EvaluationReport,
  PreprocessedDataset,
} from '../types/recommender';
import { evaluateAndRecommend, runCollaborativeFiltering } from '../lib/recommender';

interface AlgorithmComparisonViewProps {
  preprocessed: PreprocessedDataset | null;
  cfConfig: CFConfig;
  targetUserId: string;
  topN: number;
}

interface BenchmarkPair {
  userBased: EvaluationReport & { avgSim: number; pairs: number };
  itemBased: EvaluationReport & { avgSim: number; pairs: number };
}

export const AlgorithmComparisonView: React.FC<AlgorithmComparisonViewProps> = ({
  preprocessed,
  cfConfig,
  targetUserId,
  topN,
}) => {
  const [benchmark, setBenchmark] = useState<BenchmarkPair | null>(null);

  const handleRunBenchmark = () => {
    if (!preprocessed) return;
    const ubCF = runCollaborativeFiltering(preprocessed, {
      ...cfConfig,
      algorithm: 'user-based',
    });
    const ibCF = runCollaborativeFiltering(preprocessed, {
      ...cfConfig,
      algorithm: 'item-based',
    });
    const ubEval = evaluateAndRecommend(preprocessed, ubCF, targetUserId, topN);
    const ibEval = evaluateAndRecommend(preprocessed, ibCF, targetUserId, topN);
    setBenchmark({
      userBased: { ...ubEval, avgSim: ubCF.avgSimilarity, pairs: ubCF.similarityPairsCount },
      itemBased: { ...ibEval, avgSim: ibCF.avgSimilarity, pairs: ibCF.similarityPairsCount },
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 pb-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <p className="font-mono text-[11px] tracking-[0.16em] text-slate-500 uppercase">
          METHOD SELECTION
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Algorithm <span className="text-[#5ca8ff]">Comparison</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400">
          User-Based and Item-Based Collaborative Filtering solve the same problem from opposite
          directions. Here&apos;s why Item-Based CF was selected as the production engine.
        </p>
      </div>

      {/* Comparison Matrix Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800/80 bg-[#0a1526]/90">
        <table className="w-full min-w-[700px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-800/80 bg-[#07101f]/80">
              <th className="w-[22%] px-6 py-4 font-mono text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                DIMENSION
              </th>
              <th className="w-[39%] px-6 py-4 font-mono text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
                USER-BASED CF
              </th>
              <th className="w-[39%] bg-blue-500/[0.07] px-6 py-4 font-mono text-[11px] font-semibold tracking-wider text-sky-400 uppercase">
                ITEM-BASED CF · SELECTED
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70 text-[13px]">
            <tr>
              <td className="px-6 py-4 font-medium text-slate-300">Core idea</td>
              <td className="px-6 py-4 leading-relaxed text-slate-300">
                Find users similar to the target user, then recommend what those similar users
                liked
              </td>
              <td className="bg-blue-500/[0.04] px-6 py-4 leading-relaxed text-slate-200">
                Find products similar to ones a user already liked, then recommend those products
              </td>
            </tr>

            <tr>
              <td className="px-6 py-4 font-medium text-slate-300">Advantages</td>
              <td className="px-6 py-4">
                <ul className="space-y-1 text-emerald-400">
                  <li>• Personalized</li>
                  <li>• Easy to implement</li>
                </ul>
              </td>
              <td className="bg-blue-500/[0.04] px-6 py-4">
                <ul className="space-y-1 text-emerald-400">
                  <li>• Faster at query time</li>
                  <li>• More scalable</li>
                  <li>• Stable recommendations</li>
                </ul>
              </td>
            </tr>

            <tr>
              <td className="px-6 py-4 font-medium text-slate-300">Disadvantages</td>
              <td className="px-6 py-4">
                <ul className="space-y-1 text-rose-400">
                  <li>• Scalability issues</li>
                  <li>• Slower on large datasets</li>
                </ul>
              </td>
              <td className="bg-blue-500/[0.04] px-6 py-4">
                <ul className="space-y-1 text-amber-400">
                  <li>• Needs sufficient item interaction history</li>
                </ul>
              </td>
            </tr>

            <tr>
              <td className="px-6 py-4 font-medium text-slate-300">
                Similarity recompute cost
              </td>
              <td className="px-6 py-4 leading-relaxed text-slate-300">
                High — user base changes constantly, so user-user similarity drifts fast
              </td>
              <td className="bg-blue-500/[0.04] px-6 py-4 leading-relaxed text-slate-200">
                Lower — item-item relationships (e.g. &ldquo;people who buy X also like Y&rdquo;)
                change slowly
              </td>
            </tr>

            <tr>
              <td className="px-6 py-4 font-medium text-slate-300">Best suited for</td>
              <td className="px-6 py-4 text-slate-300">
                Smaller or frequently-changing user bases
              </td>
              <td className="bg-blue-500/[0.04] px-6 py-4 text-slate-200">
                Large catalogs and production-scale e-commerce systems
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Selected Model Callout */}
      <div className="mt-5 flex items-start gap-3 rounded-xl border border-blue-500/35 bg-[#0b1b34]/90 px-5 py-4 text-[13px] leading-relaxed text-slate-200">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
        <p>
          <span className="font-semibold text-sky-300">
            Item-Based Collaborative Filtering
          </span>{' '}
          is the final selected model for this project. It scales better to large product catalogs
          and produces more stable recommendations than User-Based CF, which matters more in a
          production e-commerce setting than the marginal personalization gain.
        </p>
      </div>

      {/* Interactive Live Benchmark Runner */}
      {preprocessed && (
        <div className="mt-6 rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Live Dataset A/B Benchmark ({preprocessed.analytics.usersRetained} users ×{' '}
                {preprocessed.analytics.productsRetained} products, K={cfConfig.kNeighbors})
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Compare User-Based CF and Item-Based CF directly on the active preprocessed dataset.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRunBenchmark}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1d7afc] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#196ce4]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{benchmark ? 'Re-run A/B benchmark' : 'Run live A/B benchmark'}</span>
            </button>
          </div>

          {benchmark && (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-800 bg-[#07101f]/80 p-4">
                <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                  USER-BASED CF · LIVE METRICS
                </p>
                <div className="mt-3 grid grid-cols-4 gap-2 text-center font-mono">
                  <div>
                    <span className="block text-[10px] text-slate-500">RMSE</span>
                    <span className="text-sm font-bold text-slate-200 tabular-nums">
                      {benchmark.userBased.rmse.toFixed(3)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500">MAE</span>
                    <span className="text-sm font-bold text-slate-200 tabular-nums">
                      {benchmark.userBased.mae.toFixed(3)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500">PREC@K</span>
                    <span className="text-sm font-bold text-slate-200 tabular-nums">
                      {benchmark.userBased.precisionAtK.toFixed(3)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500">AVG SIM</span>
                    <span className="text-sm font-bold text-slate-200 tabular-nums">
                      {benchmark.userBased.avgSim.toFixed(3)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-blue-500/40 bg-[#0b1b34]/70 p-4">
                <p className="font-mono text-[10px] tracking-wider text-sky-400 uppercase">
                  ITEM-BASED CF · LIVE METRICS (PRODUCTION)
                </p>
                <div className="mt-3 grid grid-cols-4 gap-2 text-center font-mono">
                  <div>
                    <span className="block text-[10px] text-slate-500">RMSE</span>
                    <span className="text-sm font-bold text-sky-400 tabular-nums">
                      {benchmark.itemBased.rmse.toFixed(3)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500">MAE</span>
                    <span className="text-sm font-bold text-emerald-400 tabular-nums">
                      {benchmark.itemBased.mae.toFixed(3)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500">PREC@K</span>
                    <span className="text-sm font-bold text-amber-400 tabular-nums">
                      {benchmark.itemBased.precisionAtK.toFixed(3)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500">AVG SIM</span>
                    <span className="text-sm font-bold text-cyan-400 tabular-nums">
                      {benchmark.itemBased.avgSim.toFixed(3)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Supporting Method: KNN */}
      <section className="mt-14 border-t border-slate-800/70 pt-10">
        <p className="font-mono text-[11px] tracking-[0.16em] text-slate-500 uppercase">
          SUPPORTING METHOD
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
          K-Nearest Neighbors (KNN)
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
          KNN is the retrieval mechanism inside Item-Based CF: instead of comparing a target item
          against every other item, the model keeps only the K most similar ones.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-blue-500/30 bg-blue-500/10 font-mono text-xs font-bold text-sky-400">
              1
            </span>
            <h3 className="mt-4 text-[15px] font-semibold text-white">Compute similarity</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-slate-400">
              Cosine similarity is calculated between the target item&apos;s rating vector and
              every other item.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-blue-500/30 bg-blue-500/10 font-mono text-xs font-bold text-sky-400">
              2
            </span>
            <h3 className="mt-4 text-[15px] font-semibold text-white">Rank neighbors</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-slate-400">
              All items are sorted by similarity score in descending order.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-blue-500/30 bg-blue-500/10 font-mono text-xs font-bold text-sky-400">
              K={cfConfig.kNeighbors}
            </span>
            <h3 className="mt-4 text-[15px] font-semibold text-white">Keep top-K</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-slate-400">
              Only the {cfConfig.kNeighbors} nearest neighbors are used to predict the rating —
              keeping computation fast and low-noise.
            </p>
          </div>
        </div>
      </section>

      {/* Mathematical Foundations */}
      <section className="mt-14 border-t border-slate-800/70 pt-10">
        <p className="font-mono text-[11px] tracking-[0.16em] text-slate-500 uppercase">
          MATHEMATICAL FOUNDATIONS
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
          The formulas behind the engine
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-5">
            <h3 className="text-[15px] font-semibold text-white">Cosine Similarity</h3>
            <div className="mt-3 rounded-lg border border-slate-800 bg-[#07101f] px-3.5 py-2.5 font-mono text-xs text-sky-400">
              sim(A, B) = (A · B) / (‖A‖ ‖B‖)
            </div>
            <p className="mt-3.5 text-[13px] leading-relaxed text-slate-400">
              Treats each product&apos;s ratings as a vector and measures the angle between two
              vectors. A value near 1 means two products are rated very similarly by the same
              users; near 0 means unrelated.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-5">
            <h3 className="text-[15px] font-semibold text-white">
              RMSE — Root Mean Squared Error
            </h3>
            <div className="mt-3 rounded-lg border border-slate-800 bg-[#07101f] px-3.5 py-2.5 font-mono text-xs text-sky-400">
              RMSE = √( Σ(pᵢ - aᵢ)² / n )
            </div>
            <p className="mt-3.5 text-[13px] leading-relaxed text-slate-400">
              Takes the difference between every predicted rating (pᵢ) and actual rating (aᵢ),
              squares it (so big mistakes count more), averages it, then square-roots it back to
              rating units.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800/80 bg-[#0a1526]/90 p-5">
            <h3 className="text-[15px] font-semibold text-white">
              MAE — Mean Absolute Error
            </h3>
            <div className="mt-3 rounded-lg border border-slate-800 bg-[#07101f] px-3.5 py-2.5 font-mono text-xs text-sky-400">
              MAE = Σ|pᵢ - aᵢ| / n
            </div>
            <p className="mt-3.5 text-[13px] leading-relaxed text-slate-400">
              Simply averages the absolute difference between predicted and actual ratings —
              easier to interpret than RMSE since it isn&apos;t skewed by big outlier errors.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
