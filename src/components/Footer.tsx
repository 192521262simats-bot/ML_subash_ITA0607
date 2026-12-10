import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 border-t border-slate-800/80 bg-[#050b15]/80">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <p className="text-center font-mono text-[11px] tracking-[0.14em] text-slate-500 uppercase">
          PERSONALIZED PRODUCT RECOMMENDATION ENGINE · MACHINE LEARNING CAPSTONE · BUILT WITH ITEM-BASED CF + KNN + COSINE SIMILARITY
        </p>
      </div>
    </footer>
  );
};
