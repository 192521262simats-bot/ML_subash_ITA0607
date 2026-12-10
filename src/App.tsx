/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  CFConfig,
  CFModelResult,
  DatasetConfig,
  EvaluationReport,
  NavTab,
  PreprocessedDataset,
} from './types/recommender';
import {
  evaluateAndRecommend,
  generateAndPreprocessDataset,
  runCollaborativeFiltering,
} from './lib/recommender';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { DatasetAnalyticsView } from './components/DatasetAnalyticsView';
import { RecommendationEngineView } from './components/RecommendationEngineView';
import { AlgorithmComparisonView } from './components/AlgorithmComparisonView';
import { PerformanceDashboardView } from './components/PerformanceDashboardView';

const DEFAULT_DATASET_CONFIG: DatasetConfig = {
  numUsers: 120,
  numProducts: 50,
  ratingScale: '1-5',
  missingThreshold: 30,
  includeRatings: true,
  includePurchases: true,
  includeBrowsing: true,
};

const DEFAULT_CF_CONFIG: CFConfig = {
  algorithm: 'item-based',
  kNeighbors: 5,
  similarityMetric: 'cosine',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');

  const [datasetConfig, setDatasetConfig] = useState<DatasetConfig>(DEFAULT_DATASET_CONFIG);
  const [cfConfig, setCfConfig] = useState<CFConfig>(DEFAULT_CF_CONFIG);
  const [targetUserId, setTargetUserId] = useState<string>('U001');
  const [topN, setTopN] = useState<number>(10);

  // Pre-compute initial baseline so Dataset Analytics, Algorithm Comparison, and Performance Dashboard work immediately,
  // while keeping Recommendation Engine's step badges interactive (PENDING -> DONE) as the user runs the pipeline.
  const initialBaseline = useMemo(() => {
    const prep = generateAndPreprocessDataset(DEFAULT_DATASET_CONFIG);
    const cf = runCollaborativeFiltering(prep, DEFAULT_CF_CONFIG);
    const evalRep = evaluateAndRecommend(prep, cf, 'U001', 10);
    return { prep, cf, evalRep };
  }, []);

  const [preprocessed, setPreprocessed] = useState<PreprocessedDataset>(initialBaseline.prep);
  const [cfResult, setCfResult] = useState<CFModelResult>(initialBaseline.cf);
  const [evaluation, setEvaluation] = useState<EvaluationReport>(initialBaseline.evalRep);

  // Interactive step completion flags for the Recommendation Engine view
  const [step1Done, setStep1Done] = useState<boolean>(false);
  const [step2Done, setStep2Done] = useState<boolean>(false);
  const [step3Done, setStep3Done] = useState<boolean>(false);

  const handleNavigate = (tab: NavTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerateAnalytics = (nextConfig: DatasetConfig) => {
    setDatasetConfig(nextConfig);
    const prep = generateAndPreprocessDataset(nextConfig);
    const cf = runCollaborativeFiltering(prep, cfConfig);
    const evalRep = evaluateAndRecommend(prep, cf, targetUserId, topN);
    setPreprocessed(prep);
    setCfResult(cf);
    setEvaluation(evalRep);
  };

  const handleRunStep1 = (nextConfig: DatasetConfig): PreprocessedDataset => {
    setDatasetConfig(nextConfig);
    const prep = generateAndPreprocessDataset(nextConfig);
    setPreprocessed(prep);
    setStep1Done(true);
    // Downstream steps stay pending until re-run when dataset parameters change
    setStep2Done(false);
    setStep3Done(false);
    return prep;
  };

  const handleRunStep2 = (
    nextCF: CFConfig,
    prepOverride?: PreprocessedDataset
  ): CFModelResult => {
    setCfConfig(nextCF);
    const activePrep = prepOverride ?? preprocessed;
    const cf = runCollaborativeFiltering(activePrep, nextCF);
    setCfResult(cf);
    setStep2Done(true);
    setStep3Done(false);
    return cf;
  };

  const handleRunStep3 = (
    nextUserId: string,
    nextTopN: number,
    prepOverride?: PreprocessedDataset,
    cfOverride?: CFModelResult
  ): EvaluationReport => {
    const cleanId = nextUserId.trim().toUpperCase() || 'U001';
    setTargetUserId(cleanId);
    setTopN(nextTopN);
    const activePrep = prepOverride ?? preprocessed;
    const activeCF = cfOverride ?? cfResult;
    const report = evaluateAndRecommend(activePrep, activeCF, cleanId, nextTopN);
    setEvaluation(report);
    setStep3Done(true);
    return report;
  };

  const handleDashboardUserChange = (newUserId: string) => {
    setTargetUserId(newUserId);
    const report = evaluateAndRecommend(preprocessed, cfResult, newUserId, topN);
    setEvaluation(report);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar activeTab={activeTab} onSelectTab={handleNavigate} />

      <main className="flex-1">
        {activeTab === 'home' && (
          <HomeView onNavigate={handleNavigate} kNeighbors={cfConfig.kNeighbors} />
        )}

        {activeTab === 'analytics' && (
          <DatasetAnalyticsView
            config={datasetConfig}
            analytics={preprocessed.analytics}
            onGenerate={handleGenerateAnalytics}
          />
        )}

        {activeTab === 'engine' && (
          <RecommendationEngineView
            datasetConfig={datasetConfig}
            cfConfig={cfConfig}
            targetUserId={targetUserId}
            topN={topN}
            step1Done={step1Done}
            step2Done={step2Done}
            step3Done={step3Done}
            preprocessed={preprocessed}
            cfResult={cfResult}
            evaluation={evaluation}
            onRunStep1={handleRunStep1}
            onRunStep2={handleRunStep2}
            onRunStep3={handleRunStep3}
            onNavigate={handleNavigate}
          />
        )}

        {activeTab === 'comparison' && (
          <AlgorithmComparisonView
            preprocessed={preprocessed}
            cfConfig={cfConfig}
            targetUserId={targetUserId}
            topN={topN}
          />
        )}

        {activeTab === 'performance' && (
          <PerformanceDashboardView
            evaluation={evaluation}
            preprocessed={preprocessed}
            onChangeTargetUser={handleDashboardUserChange}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
