export type NavTab =
  | 'home'
  | 'analytics'
  | 'engine'
  | 'comparison'
  | 'performance';

export type RatingScale = '1-5' | '1-10';

export type CFAlgorithm = 'item-based' | 'user-based';

export type SimilarityMetric = 'cosine' | 'pearson';

export type ProductCategory =
  | 'Electronics'
  | 'Clothing'
  | 'Books'
  | 'Home & Kitchen'
  | 'Sports';

export interface Product {
  id: string;
  code: string;
  name: string;
  category: ProductCategory;
  baseQuality: number;
  popularityBias: number;
}

export interface DatasetConfig {
  numUsers: number;
  numProducts: number;
  ratingScale: RatingScale;
  missingThreshold: number;
  includeRatings: boolean;
  includePurchases: boolean;
  includeBrowsing: boolean;
  seed?: number;
}

export interface MissingCellSample {
  userId: string;
  productId: string;
  productName: string;
  rating: number | null;
}

export interface DatasetAnalytics {
  config: DatasetConfig;
  usersRetained: number;
  productsRetained: number;
  totalRatings: number;
  matrixDensity: number;
  missingPercent: number;
  userIds: string[];
  products: Product[];
  /** Dense/sparse matrix indexed by [userIndex][productIndex] -> rating | null */
  matrix: (number | null)[][];
  missingSampleGrid: MissingCellSample[][];
  ratingDistribution: { label: string; value: number; count: number }[];
  userActivityBins: { label: string; count: number; min: number; max: number }[];
  productPopularity: { name: string; code: string; category: ProductCategory; count: number }[];
  categoryCounts: { category: ProductCategory; count: number }[];
  categoryEngagement: { category: ProductCategory; avgRating: number }[];
  previewRows: {
    userId: string;
    ratings: (number | null)[];
  }[];
  previewProducts: Product[];
}

export interface RatingEntry {
  userIndex: number;
  productIndex: number;
  rating: number;
}

export interface PreprocessedDataset {
  analytics: DatasetAnalytics;
  trainEntries: RatingEntry[];
  testEntries: RatingEntry[];
  trainMatrix: (number | null)[][];
  userMeans: number[];
  itemMeans: number[];
  globalMean: number;
}

export interface CFConfig {
  algorithm: CFAlgorithm;
  kNeighbors: number;
  similarityMetric: SimilarityMetric;
}

export interface SimilarPairSample {
  id: string;
  label: string;
  similarity: number;
}

export interface CFModelResult {
  config: CFConfig;
  similarityPairsCount: number;
  avgSimilarity: number;
  predictedRatingsCount: number;
  /** Full predicted rating matrix [userIndex][productIndex] */
  predictedMatrix: number[][];
  similarityMatrix: number[][];
  similarityHistogram: { binLabel: string; min: number; max: number; count: number }[];
  sampleNeighbors: SimilarPairSample[];
}

export interface ScatterPoint {
  actual: number;
  predicted: number;
  userId: string;
  productName: string;
}

export interface ErrorBin {
  label: string;
  min: number;
  max: number;
  count: number;
}

export interface RecommendationItem {
  rank: number;
  productId: string;
  code: string;
  name: string;
  category: ProductCategory;
  predictedRating: number;
  confidence: number;
  topReason: string;
}

export interface EvaluationReport {
  targetUserId: string;
  topN: number;
  maxScale: number;
  rmse: number;
  mae: number;
  precisionAtK: number;
  recallAtK: number;
  recommendations: RecommendationItem[];
  scatterPoints: ScatterPoint[];
  errorHistogram: ErrorBin[];
  algorithm: CFAlgorithm;
  similarityMetric: SimilarityMetric;
  kNeighbors: number;
  similarityHistogram: { binLabel: string; min: number; max: number; count: number }[];
  timestamp: string;
}
