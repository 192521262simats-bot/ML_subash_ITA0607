import React from 'react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Layers,
  Target,
} from 'lucide-react';
import { NavTab } from '../types/recommender';

interface HomeViewProps {
  onNavigate: (tab: NavTab) => void;
  kNeighbors: number;
}

const OBJECTIVES = [
  {
    icon: Target,
    iconColor: 'text-sky-400',
    iconBg: 'bg-sky-500/10 border-sky-500/20',
    title: 'Personalize discovery',
    description:
      'Predict what each user will rate highly, even among thousands of unseen products.',
  },
  {
    icon: Activity,
    iconColor: 'text-emerald-400',
    iconBg: 'bg-emerald-500/10 border-emerald-500/20',
    title: 'Learn from behavior',
    description:
      'Combine product ratings, purchase history, and browsing patterns into one signal.',
  },
  {
    icon: Layers,
    iconColor: 'text-indigo-400',
    iconBg: 'bg-indigo-500/10 border-indigo-500/20',
    title: 'Scale to large catalogs',
    description:
      'Item-based CF keeps similarity computation stable as the product catalog grows.',
  },
  {
    icon: BarChart3,
    iconColor: 'text-amber-400',
    iconBg: 'bg-amber-500/10 border-amber-500/20',
    title: 'Measure rigorously',
    description:
      'Every recommendation is evaluated with RMSE, MAE, Precision@K, and Recall@K.',
  },
];

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate, kNeighbors }) => {
  const techniques = [
    {
      tag: 'TECHNIQUE 1',
      title: 'User-Based CF',
      description: 'Finds similar users, recommends what they liked.',
      primary: false,
    },
    {
      tag: 'TECHNIQUE 2 · PRIMARY',
      title: 'Item-Based CF',
      description: 'Finds similar products, scales to large catalogs.',
      primary: true,
    },
    {
      tag: 'TECHNIQUE 3',
      title: `KNN (K=${kNeighbors})`,
      description: 'Selects the nearest neighbor products per item.',
      primary: false,
    },
    {
      tag: 'TECHNIQUE 4',
      title: 'Cosine Similarity',
      description: 'Measures angular closeness between rating vectors.',
      primary: false,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 pt-12 pb-8 sm:px-6 lg:px-8">
      {/* Hero Section */}
      <section className="pb-16 pt-4">
        <div className="mb-4 flex items-center gap-3">
          <span className="h-px w-6 bg-sky-400/70" aria-hidden="true" />
          <span className="font-mono text-[11px] font-medium tracking-[0.18em] text-slate-400 uppercase">
            ENGINEERING CAPSTONE PROJECT
          </span>
        </div>

        <h1 className="max-w-4xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[54px] lg:leading-[1.1]">
          Personalized Product
          <br />
          Recommendation Engine
          <br />
          <span className="text-[#5ca8ff]">using Collaborative Filtering</span>
        </h1>

        <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-slate-400 sm:text-base">
          An intelligent recommendation system that learns from ratings, purchase history, and
          browsing behavior to surface the right products for every user — built on
          Item-Based Collaborative Filtering, KNN, and Cosine Similarity.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3.5">
          <button
            type="button"
            onClick={() => onNavigate('engine')}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1d7afc] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:bg-[#196ce4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <span>Launch the engine</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('performance')}
            className="inline-flex items-center rounded-lg border border-slate-700/80 bg-[#0d192c]/90 px-5 py-2.5 text-sm font-medium text-slate-200 transition-all hover:border-slate-600 hover:bg-[#13223a] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
          >
            View performance metrics
          </button>
        </div>
      </section>

      {/* 01 · OBJECTIVES */}
      <section className="border-t border-slate-800/70 py-12">
        <p className="font-mono text-[11px] tracking-[0.16em] text-slate-500 uppercase">
          01 · OBJECTIVES
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-[26px]">
          What this system is built to do
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {OBJECTIVES.map((obj) => {
            const Icon = obj.icon;
            return (
              <div
                key={obj.title}
                className="rounded-xl border border-slate-800/80 bg-[#0a1526]/85 p-5 transition-colors hover:border-slate-700/80"
              >
                <div
                  className={`mb-4 inline-flex h-9 w-9 items-center justify-center rounded-lg border ${obj.iconBg}`}
                >
                  <Icon className={`h-4 w-4 ${obj.iconColor}`} />
                </div>
                <h3 className="text-[15px] font-semibold text-white">{obj.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-400">
                  {obj.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 02 · CORE TECHNIQUES */}
      <section className="border-t border-slate-800/70 py-12">
        <p className="font-mono text-[11px] tracking-[0.16em] text-slate-500 uppercase">
          02 · CORE TECHNIQUES
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-[26px]">
          Four algorithms, one recommendation pipeline
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
          User-Based CF and Item-Based CF are both implemented for comparison — the production
          engine runs on Item-Based CF with KNN and Cosine Similarity.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {techniques.map((tech) => (
            <button
              key={tech.title}
              type="button"
              onClick={() => onNavigate('comparison')}
              className={`group rounded-xl border p-5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                tech.primary
                  ? 'border-[#2574f4]/70 bg-gradient-to-b from-[#0e203d] to-[#0a162a] shadow-lg shadow-blue-950/40 hover:border-[#3b82f6]'
                  : 'border-slate-800/80 bg-[#0a1526]/85 hover:border-slate-700'
              }`}
            >
              <span
                className={`block font-mono text-[10px] font-semibold tracking-[0.15em] uppercase ${
                  tech.primary ? 'text-sky-400' : 'text-slate-500'
                }`}
              >
                {tech.tag}
              </span>
              <h3 className="mt-2.5 text-[16px] font-bold text-white group-hover:text-sky-300 transition-colors">
                {tech.title}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-slate-400">
                {tech.description}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* 03 · SYSTEM ARCHITECTURE */}
      <section className="border-t border-slate-800/70 py-12">
        <p className="font-mono text-[11px] tracking-[0.16em] text-slate-500 uppercase">
          03 · SYSTEM ARCHITECTURE
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-[26px]">
          Data flow through the pipeline
        </h2>

        <div className="mt-6 rounded-xl border border-slate-800/80 bg-[#091322]/90 p-6 sm:p-8">
          <div className="flex flex-col items-center gap-4">
            {/* Top Row: Input -> Module 1 -> Module 2 */}
            <div className="flex w-full flex-col items-center justify-center gap-3 md:flex-row">
              <button
                type="button"
                onClick={() => onNavigate('analytics')}
                className="w-full md:w-auto min-w-[220px] rounded-lg border border-slate-700/80 bg-[#0d1a2e] px-5 py-3.5 text-center transition-colors hover:border-sky-500/60"
              >
                <span className="block font-mono text-[10px] tracking-[0.14em] text-sky-400 uppercase">
                  INPUT
                </span>
                <span className="mt-1 block text-xs font-semibold text-white">
                  Ratings · Purchases · Browsing
                </span>
              </button>

              <ArrowRight className="hidden md:block h-4 w-4 shrink-0 text-slate-500" />

              <button
                type="button"
                onClick={() => onNavigate('analytics')}
                className="w-full md:w-auto min-w-[235px] rounded-lg border border-slate-700/80 bg-[#0d1a2e] px-5 py-3.5 text-center transition-colors hover:border-sky-500/60"
              >
                <span className="block font-mono text-[10px] tracking-[0.14em] text-sky-400 uppercase">
                  MODULE 1
                </span>
                <span className="mt-1 block text-xs font-semibold text-white">
                  Preprocessing &amp; User-Item Matrix
                </span>
              </button>

              <ArrowRight className="hidden md:block h-4 w-4 shrink-0 text-slate-500" />

              <button
                type="button"
                onClick={() => onNavigate('engine')}
                className="w-full md:w-auto min-w-[235px] rounded-lg border border-slate-700/80 bg-[#0d1a2e] px-5 py-3.5 text-center transition-colors hover:border-sky-500/60"
              >
                <span className="block font-mono text-[10px] tracking-[0.14em] text-sky-400 uppercase">
                  MODULE 2
                </span>
                <span className="mt-1 block text-xs font-semibold text-white">
                  Item-Based CF + KNN + Cosine
                </span>
              </button>
            </div>

            {/* Bottom Row: Module 3 -> Output */}
            <div className="flex w-full flex-col items-center justify-center gap-3 md:flex-row">
              <ArrowRight className="hidden md:block h-4 w-4 shrink-0 text-slate-500" />

              <button
                type="button"
                onClick={() => onNavigate('performance')}
                className="w-full md:w-auto min-w-[235px] rounded-lg border border-slate-700/80 bg-[#0d1a2e] px-5 py-3.5 text-center transition-colors hover:border-sky-500/60"
              >
                <span className="block font-mono text-[10px] tracking-[0.14em] text-sky-400 uppercase">
                  MODULE 3
                </span>
                <span className="mt-1 block text-xs font-semibold text-white">
                  Top-N Delivery &amp; Evaluation
                </span>
              </button>

              <ArrowRight className="hidden md:block h-4 w-4 shrink-0 text-slate-500" />

              <button
                type="button"
                onClick={() => onNavigate('performance')}
                className="w-full md:w-auto min-w-[220px] rounded-lg border border-emerald-500/40 bg-[#0b1f27] px-5 py-3.5 text-center transition-colors hover:border-emerald-400/70"
              >
                <span className="block font-mono text-[10px] tracking-[0.14em] text-emerald-400 uppercase">
                  OUTPUT
                </span>
                <span className="mt-1 block text-xs font-semibold text-white">
                  Recommended Products
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 04 · EXISTING VS PROPOSED SYSTEM */}
      <section className="border-t border-slate-800/70 pt-12 pb-4">
        <p className="font-mono text-[11px] tracking-[0.16em] text-slate-500 uppercase">
          04 · EXISTING VS PROPOSED SYSTEM
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-[26px]">
          Why collaborative filtering wins
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Existing System */}
          <div className="rounded-xl border border-rose-500/25 bg-[#0e1320]/90 p-6">
            <h3 className="text-[15px] font-semibold text-rose-400">
              Existing System
            </h3>
            <ul className="mt-4 space-y-3 text-[13.5px] text-slate-300">
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400/80" />
                <span>Generic, rule-based or popularity-only recommendations</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400/80" />
                <span>Low personalization — same suggestions for everyone</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400/80" />
                <span>Lower prediction accuracy, weaker user engagement</span>
              </li>
            </ul>
          </div>

          {/* Proposed System */}
          <div className="rounded-xl border border-emerald-500/30 bg-[#091a24]/90 p-6">
            <h3 className="text-[15px] font-semibold text-emerald-400">
              Proposed System
            </h3>
            <ul className="mt-4 space-y-3 text-[13.5px] text-slate-200">
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                <span>Collaborative filtering driven by real interaction data</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                <span>Personalized, user-specific recommendations</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                <span>Higher accuracy and stronger customer satisfaction</span>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};
