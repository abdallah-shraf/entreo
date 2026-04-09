import React from 'react';
import { useLocation } from 'react-router-dom';

function SkeletonPulse({ className }) {
  return <div className={`animate-pulse bg-muted rounded-md ${className}`} />;
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <SkeletonPulse className="h-9 w-48 mb-2" />
          <SkeletonPulse className="h-5 w-72" />
        </div>
        <SkeletonPulse className="h-10 w-32 rounded-lg" />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="w-full">
                <SkeletonPulse className="h-4 w-24 mb-3" />
                <SkeletonPulse className="h-8 w-16" />
              </div>
              <SkeletonPulse className="h-12 w-12 rounded-xl shrink-0 ml-4" />
            </div>
            <div className="mt-4 flex items-center gap-2">
              <SkeletonPulse className="h-4 w-12" />
              <SkeletonPulse className="h-3 w-20" />
            </div>
          </div>
        ))}
      </div>

      {/* Charts area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
          <SkeletonPulse className="h-6 w-40 mb-6" />
          <div className="h-64 flex items-end justify-between gap-2">
            {[...Array(7)].map((_, i) => (
              <SkeletonPulse key={i} className="w-full rounded-t-sm" style={{ height: `${Math.max(20, Math.random() * 100)}%` }} />
            ))}
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
          <SkeletonPulse className="h-6 w-40 mb-6" />
          <div className="flex items-center justify-center h-64">
            <SkeletonPulse className="h-48 w-48 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function TablePageSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <SkeletonPulse className="h-9 w-48 mb-2" />
          <SkeletonPulse className="h-5 w-72" />
        </div>
        <SkeletonPulse className="h-10 w-36 rounded-lg" />
      </div>

      {/* Stats Cards (usually 3) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="w-full">
                <SkeletonPulse className="h-4 w-24 mb-3" />
                <SkeletonPulse className="h-8 w-16" />
              </div>
              <SkeletonPulse className="h-12 w-12 rounded-xl shrink-0 rtl:mr-4 ltr:ml-4" />
            </div>
          </div>
        ))}
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <SkeletonPulse className="h-10 flex-1 max-w-md rounded-lg" />
        <SkeletonPulse className="h-10 w-64 rounded-lg" />
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border flex justify-between bg-secondary/30">
          {[...Array(5)].map((_, i) => (
            <SkeletonPulse key={i} className="h-4 w-24" />
          ))}
        </div>
        <div className="divide-y divide-border">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="p-4 flex items-center justify-between">
              <SkeletonPulse className="h-10 w-10 rounded-lg shrink-0" />
              <div className="flex-1 px-4 space-y-2">
                <SkeletonPulse className="h-4 w-40" />
                <SkeletonPulse className="h-3 w-24" />
              </div>
              <SkeletonPulse className="h-6 w-20 rounded-full" />
              <SkeletonPulse className="h-4 w-16 ml-8" />
              <SkeletonPulse className="h-8 w-16 ml-auto rounded-md" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PageSkeleton() {
  const location = useLocation();
  const isDashboard = location.pathname === '/';
  
  return isDashboard ? <DashboardSkeleton /> : <TablePageSkeleton />;
}
