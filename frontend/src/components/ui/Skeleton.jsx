import React from 'react';

export const Skeleton = ({ className = '' }) => (
  <div className={`animate-pulse bg-gradient-to-r from-zinc-100 via-zinc-200/60 to-zinc-100 rounded ${className}`} />
);

export const PropertyCardSkeleton = () => (
  <div className="rounded-2xl xl:rounded-3xl border border-zinc-200 overflow-hidden bg-white shadow-lg">
    <Skeleton className="h-48 md:h-52 xl:h-56 w-full rounded-none" />
    <div className="p-5 xl:p-6 space-y-3">
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
      <div className="flex gap-4 pt-2">
        <Skeleton className="h-4 w-10" />
        <Skeleton className="h-4 w-10" />
        <Skeleton className="h-4 w-10" />
      </div>
    </div>
  </div>
);

export const PropertyDetailSkeleton = () => (
  <div className="min-h-screen bg-[#f7f7f9] font-['Prompt'] pt-20 pb-20">
    <div className="max-w-7xl mx-auto px-6 py-4">
      <Skeleton className="h-5 w-20" />
    </div>
    <div className="max-w-7xl mx-auto px-6 flex flex-col xl:flex-row gap-8">
      <div className="flex-1 min-w-0 flex flex-col gap-6">
        <Skeleton className="aspect-[16/9] w-full rounded-2xl xl:rounded-3xl" />
        <div className="flex gap-2">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="w-20 h-14 xl:w-24 xl:h-16 rounded-xl" />)}
        </div>
        <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <div className="grid grid-cols-4 gap-3 py-4">
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-14" />)}
          </div>
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
      <div className="w-full xl:w-80 flex-shrink-0">
        <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 space-y-4">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    </div>
  </div>
);

export default Skeleton;
