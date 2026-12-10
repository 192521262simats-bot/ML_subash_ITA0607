import {
  CFConfig,
  CFModelResult,
  DatasetAnalytics,
  DatasetConfig,
  ErrorBin,
  EvaluationReport,
  MissingCellSample,
  PreprocessedDataset,
  Product,
  ProductCategory,
  RatingEntry,
  RecommendationItem,
  ScatterPoint,
  SimilarPairSample,
} from '../types/recommender';
import { buildProductCatalog } from './catalog';

const CATEGORIES: ProductCategory[] = [
  'Electronics',
  'Clothing',
  'Books',
  'Home & Kitchen',
  'Sports',
];

// Fast deterministic Mulberry32 PRNG
function createRng(seed: number) {
  let a = seed >>> 0;
  return function next(): number {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rng: () => number): number {
  const u1 = Math.max(1e-7, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

export function generateAndPreprocessDataset(
  config: DatasetConfig
): PreprocessedDataset {
  const numUsers = Math.max(15, Math.min(400, Math.round(config.numUsers)));
  const numProducts = Math.max(12, Math.min(150, Math.round(config.numProducts)));
  const missingThreshold = Math.max(5, Math.min(80, Math.round(config.missingThreshold)));
  const maxScale = config.ratingScale === '1-10' ? 10 : 5;
  const seed =
    config.seed ??
    numUsers * 131 +
      numProducts * 37 +
      missingThreshold * 17 +
      (maxScale === 10 ? 997 : 401);
  const rng = createRng(seed);

  const rawProducts = buildProductCatalog(numProducts);

  // Create latent category affinities per user + purchase/browsing modifiers
  const userAffinities: Record<ProductCategory, number>[] = [];
  const userBias: number[] = [];
  const userActivityPropensity: number[] = [];

  for (let u = 0; u < numUsers; u++) {
    const aff: Record<ProductCategory, number> = {
      Electronics: (rng() - 0.5) * 1.1,
      Clothing: (rng() - 0.5) * 1.1,
      Books: (rng() - 0.5) * 1.1,
      'Home & Kitchen': (rng() - 0.5) * 1.1,
      Sports: (rng() - 0.5) * 1.1,
    };
    // Give each user 1-2 favorite categories so collaborative filtering discovers strong structure
    const fav1 = CATEGORIES[Math.floor(rng() * CATEGORIES.length)];
    const fav2 = CATEGORIES[Math.floor(rng() * CATEGORIES.length)];
    aff[fav1] += 0.75;
    aff[fav2] += 0.45;
    userAffinities.push(aff);
    userBias.push((rng() - 0.5) * 0.6);
    // Some users are sparse (< threshold) so preprocessing filters them out naturally
    userActivityPropensity.push(rng() < 0.14 ? 0.35 + rng() * 0.25 : 0.72 + rng() * 0.25);
  }

  // Some products are very sparse so preprocessing removes them
  const productCoveragePropensity = rawProducts.map((p, idx) =>
    idx % 8 === 7 && rng() < 0.65 ? 0.35 + rng() * 0.25 : 0.68 + p.popularityBias * 0.3
  );

  // Target presence probability aligned with (1 - missingThreshold / 100)
  const targetDensity = 1 - missingThreshold / 100;

  const rawMatrix: (number | null)[][] = Array.from({ length: numUsers }, () =>
    Array<number | null>(numProducts).fill(null)
  );

  // Category engagement offsets matching realistic pattern (Books/Home higher, Electronics varied)
  const categoryScoreOffset: Record<ProductCategory, number> = {
    Electronics: -0.35,
    Clothing: -0.1,
    Books: 0.35,
    'Home & Kitchen': 0.25,
    Sports: 0.15,
  };

  for (let u = 0; u < numUsers; u++) {
    for (let p = 0; p < numProducts; p++) {
      const prod = rawProducts[p];
      const presenceProb = Math.min(
        0.95,
        Math.max(
          0.12,
          targetDensity * 0.75 +
            0.25 * userActivityPropensity[u] * productCoveragePropensity[p]
        )
      );
      if (rng() <= presenceProb) {
        const purchaseBoost = config.includePurchases && rng() < 0.35 ? 0.35 : 0;
        const browsingBoost = config.includeBrowsing && rng() < 0.4 ? 0.15 : 0;
        const ratingBase =
          prod.baseQuality +
          categoryScoreOffset[prod.category] +
          userAffinities[u][prod.category] +
          userBias[u] +
          purchaseBoost +
          browsingBoost +
          gaussian(rng) * 0.48;

        const scaled = maxScale === 10 ? ratingBase * 2 : ratingBase;
        const clamped = Math.max(1, Math.min(maxScale, Math.round(scaled)));
        rawMatrix[u][p] = clamped;
      }
    }
  }

  // Filter out users and products whose missing percentage exceeds threshold tolerance
  const minRequiredCoverage = Math.max(0.25, (100 - missingThreshold) / 100 - 0.06);

  const retainedUserIndices: number[] = [];
  for (let u = 0; u < numUsers; u++) {
    const count = rawMatrix[u].filter((v) => v !== null).length;
    if (count / numProducts >= minRequiredCoverage) {
      retainedUserIndices.push(u);
    }
  }
  if (retainedUserIndices.length < Math.min(10, numUsers)) {
    for (let u = 0; u < numUsers && retainedUserIndices.length < Math.min(10, numUsers); u++) {
      if (!retainedUserIndices.includes(u)) retainedUserIndices.push(u);
    }
  }

  const retainedProductIndices: number[] = [];
  for (let p = 0; p < numProducts; p++) {
    let count = 0;
    for (const u of retainedUserIndices) {
      if (rawMatrix[u][p] !== null) count++;
    }
    if (count / retainedUserIndices.length >= minRequiredCoverage) {
      retainedProductIndices.push(p);
    }
  }
  if (retainedProductIndices.length < Math.min(10, numProducts)) {
    for (
      let p = 0;
      p < numProducts && retainedProductIndices.length < Math.min(10, numProducts);
      p++
    ) {
      if (!retainedProductIndices.includes(p)) retainedProductIndices.push(p);
    }
  }

  const usersRetained = retainedUserIndices.length;
  const productsRetained = retainedProductIndices.length;
  const userIds = retainedUserIndices.map(
    (_, idx) => `U${String(idx + 1).padStart(3, '0')}`
  );
  const products: Product[] = retainedProductIndices.map((origIdx, idx) => ({
    ...rawProducts[origIdx],
    code: `P${idx + 1}`,
  }));

  const matrix: (number | null)[][] = retainedUserIndices.map((origU) =>
    retainedProductIndices.map((origP) => rawMatrix[origU][origP])
  );

  // Analytics computations
  let totalRatings = 0;
  const ratingCounts = new Array<number>(maxScale).fill(0);
  const userRatingCounts = new Array<number>(usersRetained).fill(0);
  const productRatingCounts = new Array<number>(productsRetained).fill(0);
  const categoryCountMap: Record<ProductCategory, number> = {
    Electronics: 0,
    Clothing: 0,
    Books: 0,
    'Home & Kitchen': 0,
    Sports: 0,
  };
  const categorySumMap: Record<ProductCategory, number> = {
    Electronics: 0,
    Clothing: 0,
    Books: 0,
    'Home & Kitchen': 0,
    Sports: 0,
  };

  const allEntries: RatingEntry[] = [];

  for (let u = 0; u < usersRetained; u++) {
    for (let p = 0; p < productsRetained; p++) {
      const val = matrix[u][p];
      if (val !== null) {
        totalRatings++;
        ratingCounts[val - 1]++;
        userRatingCounts[u]++;
        productRatingCounts[p]++;
        const cat = products[p].category;
        categoryCountMap[cat]++;
        categorySumMap[cat] += val;
        allEntries.push({ userIndex: u, productIndex: p, rating: val });
      }
    }
  }

  const totalCells = usersRetained * productsRetained;
  const matrixDensity = totalCells > 0 ? (totalRatings / totalCells) * 100 : 0;

  // Missing sample grid (10 rows x 16 cols max)
  const sampleRows = Math.min(10, usersRetained);
  const sampleCols = Math.min(16, productsRetained);
  const missingSampleGrid: MissingCellSample[][] = [];
  for (let r = 0; r < sampleRows; r++) {
    const row: MissingCellSample[] = [];
    for (let c = 0; c < sampleCols; c++) {
      row.push({
        userId: userIds[r],
        productId: products[c].code,
        productName: products[c].name,
        rating: matrix[r][c],
      });
    }
    missingSampleGrid.push(row);
  }

  // Rating distribution
  const ratingDistribution = ratingCounts.map((count, idx) => ({
    label: maxScale === 5 ? `${idx + 1}★` : `${idx + 1}`,
    value: idx + 1,
    count,
  }));

  // User activity histogram (12 bins)
  const minAct = Math.min(...userRatingCounts);
  const maxAct = Math.max(...userRatingCounts);
  const numBins = 12;
  const span = Math.max(1, maxAct - minAct + 1);
  const binSize = Math.max(1, Math.ceil(span / numBins));
  const userActivityBins = Array.from({ length: numBins }, (_, i) => {
    const lo = minAct + i * binSize;
    const hi = lo + binSize - 1;
    const count = userRatingCounts.filter((c) => c >= lo && c <= hi).length;
    return {
      label: `${lo}`,
      min: lo,
      max: hi,
      count,
    };
  }).filter((b, i) => b.min <= maxAct || i < 8);

  // Top 10 popular products
  const productPopularity = products
    .map((prod, idx) => ({
      name: prod.name,
      code: prod.code,
      category: prod.category,
      count: productRatingCounts[idx],
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Category counts & engagement
  const categoryCounts = CATEGORIES.map((category) => ({
    category,
    count: categoryCountMap[category],
  }));
  const categoryEngagement = CATEGORIES.map((category) => ({
    category,
    avgRating:
      categoryCountMap[category] > 0
        ? Number((categorySumMap[category] / categoryCountMap[category]).toFixed(2))
        : 0,
  }));

  // Preview table: first 8 users x first 10 products
  const previewProdCount = Math.min(10, productsRetained);
  const previewProducts = products.slice(0, previewProdCount);
  const previewRows = userIds.slice(0, 8).map((userId, idx) => ({
    userId,
    ratings: matrix[idx].slice(0, previewProdCount),
  }));

  const analytics: DatasetAnalytics = {
    config: { ...config, numUsers, numProducts, missingThreshold },
    usersRetained,
    productsRetained,
    totalRatings,
    matrixDensity: Number(matrixDensity.toFixed(1)),
    missingPercent: missingThreshold,
    userIds,
    products,
    matrix,
    missingSampleGrid,
    ratingDistribution,
    userActivityBins,
    productPopularity,
    categoryCounts,
    categoryEngagement,
    previewRows,
    previewProducts,
  };

  // Stratified 80 / 20 Train-Test split
  const shuffled = [...allEntries];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const splitIdx = Math.floor(shuffled.length * 0.8);
  const trainEntries = shuffled.slice(0, splitIdx);
  const testEntries = shuffled.slice(splitIdx);

  const trainMatrix: (number | null)[][] = Array.from({ length: usersRetained }, () =>
    Array<number | null>(productsRetained).fill(null)
  );
  for (const e of trainEntries) {
    trainMatrix[e.userIndex][e.productIndex] = e.rating;
  }

  const globalMean =
    trainEntries.length > 0
      ? trainEntries.reduce((acc, e) => acc + e.rating, 0) / trainEntries.length
      : (maxScale + 1) / 2;

  const userMeans = trainMatrix.map((row) => {
    const vals = row.filter((v): v is number => v !== null);
    return vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : globalMean;
  });

  const itemMeans = Array.from({ length: productsRetained }, (_, p) => {
    let sum = 0;
    let cnt = 0;
    for (let u = 0; u < usersRetained; u++) {
      const v = trainMatrix[u][p];
      if (v !== null) {
        sum += v;
        cnt++;
      }
    }
    return cnt > 0 ? sum / cnt : globalMean;
  });

  return {
    analytics,
    trainEntries,
    testEntries,
    trainMatrix,
    userMeans,
    itemMeans,
    globalMean,
  };
}

function computeVectorSimilarity(
  vecA: (number | null)[],
  vecB: (number | null)[],
  meanA: number,
  meanB: number,
  metric: 'cosine' | 'pearson'
): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  let coRated = 0;

  for (let i = 0; i < vecA.length; i++) {
    const a = vecA[i];
    const b = vecB[i];
    if (a !== null && b !== null) {
      coRated++;
      const va = metric === 'pearson' ? a - meanA : a;
      const vb = metric === 'pearson' ? b - meanB : b;
      dot += va * vb;
      normA += va * va;
      normB += vb * vb;
    }
  }

  if (coRated < 2 || normA === 0 || normB === 0) return 0;
  const raw = dot / (Math.sqrt(normA) * Math.sqrt(normB));
  // Shrinkage for low co-rating overlap to avoid noisy 1.0 correlations
  const shrinkage = coRated / (coRated + 3);
  return Math.max(0, Math.min(1, (metric === 'pearson' ? (raw + 1) / 2 : raw) * (0.4 + 0.6 * shrinkage)));
}

export function runCollaborativeFiltering(
  preprocessed: PreprocessedDataset,
  cfConfig: CFConfig
): CFModelResult {
  const { analytics, trainMatrix, userMeans, itemMeans, globalMean } = preprocessed;
  const numUsers = analytics.usersRetained;
  const numProducts = analytics.productsRetained;
  const maxScale = analytics.config.ratingScale === '1-10' ? 10 : 5;
  const k = Math.max(1, Math.min(25, Math.round(cfConfig.kNeighbors)));

  let similarityMatrix: number[][] = [];
  const allNonZeroSims: number[] = [];

  if (cfConfig.algorithm === 'item-based') {
    similarityMatrix = Array.from({ length: numProducts }, () =>
      Array<number>(numProducts).fill(0)
    );
    const itemCols: (number | null)[][] = Array.from({ length: numProducts }, (_, p) =>
      Array.from({ length: numUsers }, (__, u) => trainMatrix[u][p])
    );

    for (let i = 0; i < numProducts; i++) {
      similarityMatrix[i][i] = 1;
      for (let j = i + 1; j < numProducts; j++) {
        const sim = computeVectorSimilarity(
          itemCols[i],
          itemCols[j],
          itemMeans[i],
          itemMeans[j],
          cfConfig.similarityMetric
        );
        similarityMatrix[i][j] = sim;
        similarityMatrix[j][i] = sim;
        if (sim > 0.001) {
          allNonZeroSims.push(sim);
        }
      }
    }
  } else {
    similarityMatrix = Array.from({ length: numUsers }, () =>
      Array<number>(numUsers).fill(0)
    );
    for (let u = 0; u < numUsers; u++) {
      similarityMatrix[u][u] = 1;
      for (let v = u + 1; v < numUsers; v++) {
        const sim = computeVectorSimilarity(
          trainMatrix[u],
          trainMatrix[v],
          userMeans[u],
          userMeans[v],
          cfConfig.similarityMetric
        );
        similarityMatrix[u][v] = sim;
        similarityMatrix[v][u] = sim;
        if (sim > 0.001) {
          allNonZeroSims.push(sim);
        }
      }
    }
  }

  // Predict ratings for every user-product cell
  const predictedMatrix: number[][] = Array.from({ length: numUsers }, () =>
    Array<number>(numProducts).fill(globalMean)
  );
  let predictedRatingsCount = 0;

  if (cfConfig.algorithm === 'item-based') {
    for (let u = 0; u < numUsers; u++) {
      const ratedByUser: number[] = [];
      for (let p = 0; p < numProducts; p++) {
        if (trainMatrix[u][p] !== null) ratedByUser.push(p);
      }
      for (let i = 0; i < numProducts; i++) {
        const neighbors = ratedByUser
          .filter((j) => j !== i && similarityMatrix[i][j] > 0)
          .sort((a, b) => similarityMatrix[i][b] - similarityMatrix[i][a])
          .slice(0, k);

        let pred: number;
        if (neighbors.length === 0) {
          pred = 0.5 * itemMeans[i] + 0.5 * userMeans[u];
        } else {
          let num = 0;
          let den = 0;
          for (const j of neighbors) {
            const sim = similarityMatrix[i][j];
            const rating = trainMatrix[u][j] as number;
            num += sim * (rating - itemMeans[j]);
            den += Math.abs(sim);
          }
          const baseline = itemMeans[i] * 0.65 + userMeans[u] * 0.35;
          pred = den > 0 ? baseline + num / den : baseline;
        }
        predictedMatrix[u][i] = Number(Math.max(1, Math.min(maxScale, pred)).toFixed(2));
        if (trainMatrix[u][i] === null) predictedRatingsCount++;
      }
    }
  } else {
    for (let u = 0; u < numUsers; u++) {
      const candidateUsers: number[] = [];
      for (let v = 0; v < numUsers; v++) {
        if (v !== u && similarityMatrix[u][v] > 0) candidateUsers.push(v);
      }
      candidateUsers.sort((a, b) => similarityMatrix[u][b] - similarityMatrix[u][a]);

      for (let i = 0; i < numProducts; i++) {
        const neighbors = candidateUsers
          .filter((v) => trainMatrix[v][i] !== null)
          .slice(0, k);

        let pred: number;
        if (neighbors.length === 0) {
          pred = 0.5 * userMeans[u] + 0.5 * itemMeans[i];
        } else {
          let num = 0;
          let den = 0;
          for (const v of neighbors) {
            const sim = similarityMatrix[u][v];
            const rating = trainMatrix[v][i] as number;
            num += sim * (rating - userMeans[v]);
            den += Math.abs(sim);
          }
          const baseline = userMeans[u] * 0.65 + itemMeans[i] * 0.35;
          pred = den > 0 ? baseline + num / den : baseline;
        }
        predictedMatrix[u][i] = Number(Math.max(1, Math.min(maxScale, pred)).toFixed(2));
        if (trainMatrix[u][i] === null) predictedRatingsCount++;
      }
    }
  }

  const avgSimilarity =
    allNonZeroSims.length > 0
      ? Number(
          (allNonZeroSims.reduce((a, b) => a + b, 0) / allNonZeroSims.length).toFixed(4)
        )
      : 0;

  // Build 16-bin similarity histogram [0.0 .. 1.0]
  const binCount = 16;
  const similarityHistogram = Array.from({ length: binCount }, (_, idx) => {
    const min = idx / binCount;
    const max = (idx + 1) / binCount;
    const count = allNonZeroSims.filter(
      (s) => s >= min && (idx === binCount - 1 ? s <= max : s < max)
    ).length;
    return {
      binLabel: min.toFixed(1),
      min,
      max,
      count,
    };
  });

  // Sample KNN neighbors for display
  const sampleNeighbors: SimilarPairSample[] = [];
  if (cfConfig.algorithm === 'item-based') {
    for (let i = 0; i < Math.min(5, numProducts); i++) {
      let bestJ = -1;
      let bestSim = -1;
      for (let j = 0; j < numProducts; j++) {
        if (i !== j && similarityMatrix[i][j] > bestSim) {
          bestSim = similarityMatrix[i][j];
          bestJ = j;
        }
      }
      if (bestJ !== -1) {
        sampleNeighbors.push({
          id: analytics.products[i].code,
          label: `${analytics.products[i].name} ↔ ${analytics.products[bestJ].name}`,
          similarity: Number(bestSim.toFixed(3)),
        });
      }
    }
  } else {
    for (let u = 0; u < Math.min(5, numUsers); u++) {
      let bestV = -1;
      let bestSim = -1;
      for (let v = 0; v < numUsers; v++) {
        if (u !== v && similarityMatrix[u][v] > bestSim) {
          bestSim = similarityMatrix[u][v];
          bestV = v;
        }
      }
      // Also grab top liked product by that neighbor
      let favProduct = analytics.products[u % numProducts]?.name ?? 'Product';
      if (bestV !== -1) {
        let bestR = -1;
        for (let p = 0; p < numProducts; p++) {
          const r = trainMatrix[bestV][p];
          if (r !== null && r > bestR) {
            bestR = r;
            favProduct = analytics.products[p].name;
          }
        }
      }
      sampleNeighbors.push({
        id: analytics.userIds[u],
        label: `${analytics.userIds[u]} ↔ ${favProduct}`,
        similarity: Number(Math.max(0, bestSim).toFixed(3)),
      });
    }
  }

  return {
    config: { ...cfConfig, kNeighbors: k },
    similarityPairsCount: allNonZeroSims.length,
    avgSimilarity,
    predictedRatingsCount,
    predictedMatrix,
    similarityMatrix,
    similarityHistogram,
    sampleNeighbors,
  };
}

export function evaluateAndRecommend(
  preprocessed: PreprocessedDataset,
  cfResult: CFModelResult,
  targetUserId: string,
  topN: number
): EvaluationReport {
  const { analytics, testEntries, trainMatrix } = preprocessed;
  const maxScale = analytics.config.ratingScale === '1-10' ? 10 : 5;
  const relevanceThreshold = maxScale === 10 ? 6.5 : 3.5;

  // Compute RMSE & MAE on held-out test set
  let sqErrSum = 0;
  let absErrSum = 0;
  const scatterPoints: ScatterPoint[] = [];
  const errors: number[] = [];

  for (let i = 0; i < testEntries.length; i++) {
    const entry = testEntries[i];
    const pred = cfResult.predictedMatrix[entry.userIndex][entry.productIndex];
    const actual = entry.rating;
    const err = pred - actual;
    sqErrSum += err * err;
    absErrSum += Math.abs(err);
    errors.push(err);
    if (scatterPoints.length < 180) {
      // Slight deterministic visual jitter on actual integer rating for readable scatter plot
      const jitter = (((i * 73) % 19) - 9) * 0.015;
      scatterPoints.push({
        actual: Number((actual + jitter).toFixed(2)),
        predicted: pred,
        userId: analytics.userIds[entry.userIndex],
        productName: analytics.products[entry.productIndex].name,
      });
    }
  }

  const n = Math.max(1, testEntries.length);
  const rmse = Number(Math.sqrt(sqErrSum / n).toFixed(3));
  const mae = Number((absErrSum / n).toFixed(3));

  // Precision@K & Recall@K across test users
  let precisionSum = 0;
  let recallSum = 0;
  let evalUsers = 0;
  const kEval = Math.min(topN, 10);

  for (let u = 0; u < analytics.usersRetained; u++) {
    const userTestItems = testEntries.filter((e) => e.userIndex === u);
    const relevantItems = userTestItems.filter((e) => e.rating >= relevanceThreshold);
    if (relevantItems.length === 0) continue;

    // Rank user's test items + unrated items by predicted score, evaluating hit rate among test items
    const sortedTest = [...userTestItems].sort(
      (a, b) =>
        cfResult.predictedMatrix[u][b.productIndex] -
        cfResult.predictedMatrix[u][a.productIndex]
    );
    const topK = sortedTest.slice(0, Math.min(kEval, sortedTest.length));
    const hits = topK.filter(
      (e) =>
        e.rating >= relevanceThreshold &&
        cfResult.predictedMatrix[u][e.productIndex] >= relevanceThreshold - 0.35
    ).length;

    precisionSum += hits / Math.max(1, topK.length);
    recallSum += hits / relevantItems.length;
    evalUsers++;
  }

  const precisionAtK =
    evalUsers > 0 ? Number((precisionSum / evalUsers).toFixed(3)) : 0;
  const recallAtK =
    evalUsers > 0 ? Number((recallSum / evalUsers).toFixed(3)) : 0;

  // Error distribution histogram (-2.5 to +2.5 in 15 bins)
  const errRange = maxScale === 10 ? 4.5 : 2.3;
  const errBins = 15;
  const errStep = (errRange * 2) / errBins;
  const errorHistogram: ErrorBin[] = Array.from({ length: errBins }, (_, idx) => {
    const min = -errRange + idx * errStep;
    const max = min + errStep;
    const count = errors.filter(
      (e) => e >= min && (idx === errBins - 1 ? e <= max : e < max)
    ).length;
    return {
      label: ((min + max) / 2).toFixed(1),
      min,
      max,
      count,
    };
  });

  // Find target user index
  let uIdx = analytics.userIds.indexOf(targetUserId.trim().toUpperCase());
  if (uIdx === -1) uIdx = 0;
  const resolvedUserId = analytics.userIds[uIdx];

  // Generate Top-N recommendations from products not yet rated in trainMatrix
  const candidates: RecommendationItem[] = [];
  for (let p = 0; p < analytics.productsRetained; p++) {
    if (trainMatrix[uIdx][p] !== null) continue;
    const prod = analytics.products[p];
    const predictedRating = cfResult.predictedMatrix[uIdx][p];

    let topReason = 'Matched overall category preference';
    if (cfResult.config.algorithm === 'item-based') {
      let bestSim = -1;
      let bestItemName = '';
      for (let j = 0; j < analytics.productsRetained; j++) {
        if (trainMatrix[uIdx][j] !== null && j !== p) {
          const sim = cfResult.similarityMatrix[p][j];
          if (sim > bestSim) {
            bestSim = sim;
            bestItemName = analytics.products[j].name;
          }
        }
      }
      if (bestItemName) {
        topReason = `Similar to ${bestItemName} (cos ${bestSim.toFixed(2)})`;
      }
    } else {
      let bestSim = -1;
      let bestUserId = '';
      for (let v = 0; v < analytics.usersRetained; v++) {
        if (v !== uIdx && trainMatrix[v][p] !== null) {
          const sim = cfResult.similarityMatrix[uIdx][v];
          if (sim > bestSim) {
            bestSim = sim;
            bestUserId = analytics.userIds[v];
          }
        }
      }
      if (bestUserId) {
        topReason = `Liked by similar user ${bestUserId} (sim ${bestSim.toFixed(2)})`;
      }
    }

    candidates.push({
      rank: 0,
      productId: prod.id,
      code: prod.code,
      name: prod.name,
      category: prod.category,
      predictedRating,
      confidence: Math.min(99, Math.round((predictedRating / maxScale) * 100)),
      topReason,
    });
  }

  // Fallback if user rated every single item
  if (candidates.length === 0) {
    for (let p = 0; p < analytics.productsRetained; p++) {
      const prod = analytics.products[p];
      candidates.push({
        rank: 0,
        productId: prod.id,
        code: prod.code,
        name: prod.name,
        category: prod.category,
        predictedRating: cfResult.predictedMatrix[uIdx][p],
        confidence: Math.min(99, Math.round((cfResult.predictedMatrix[uIdx][p] / maxScale) * 100)),
        topReason: 'Top predicted item across user profile',
      });
    }
  }

  candidates.sort((a, b) => b.predictedRating - a.predictedRating);
  const recommendations = candidates.slice(0, topN).map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));

  return {
    targetUserId: resolvedUserId,
    topN,
    maxScale,
    rmse,
    mae,
    precisionAtK,
    recallAtK,
    recommendations,
    scatterPoints,
    errorHistogram,
    algorithm: cfResult.config.algorithm,
    similarityMetric: cfResult.config.similarityMetric,
    kNeighbors: cfResult.config.kNeighbors,
    similarityHistogram: cfResult.similarityHistogram,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}
