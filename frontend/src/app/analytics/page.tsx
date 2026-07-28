'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { api, SavedSong } from '@/lib/api';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { EmptyState } from '@/components/EmptyState';
import {
  BarChart3,
  PieChart as PieIcon,
  Calendar,
  Star,
  Clock,
  Music,
  TrendingUp,
  Disc,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';

const COLORS = [
  '#0ea5e9', // Sky
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#f59e0b', // Amber
  '#10b981', // Emerald
  '#6366f1', // Indigo
  '#14b8a6', // Teal
  '#f43f5e', // Rose
];

export default function AnalyticsPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [savedSongs, setSavedSongs] = useState<SavedSong[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    const fetchLibrary = async () => {
      if (!isAuthenticated) return;
      setIsLoading(true);
      setError(null);
      try {
        const data = await api.getLibrary();
        setSavedSongs(data || []);
      } catch (err: any) {
        setError(err.message || 'Failed to load library analytics data');
      } finally {
        setIsLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchLibrary();
    }
  }, [isAuthenticated]);

  // Compute Metrics & Chart Datasets
  const stats = useMemo(() => {
    if (savedSongs.length === 0) return null;

    const totalSongs = savedSongs.length;
    const totalRatingSum = savedSongs.reduce((sum, s) => sum + (s.userRating || 0), 0);
    const avgRating = (totalRatingSum / totalSongs).toFixed(1);

    const totalDurationMs = savedSongs.reduce((sum, s) => sum + (s.durationMs || 0), 0);
    const totalMinutes = Math.floor(totalDurationMs / (1000 * 60));
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    const durationFormatted = hours > 0 ? `${hours}h ${mins}m` : `${mins} mins`;

    // Genre count map
    const genreCounts: Record<string, number> = {};
    const genreDurations: Record<string, { totalMs: number; count: number }> = {};
    savedSongs.forEach((s) => {
      const g = s.genre || 'Other';
      genreCounts[g] = (genreCounts[g] || 0) + 1;

      if (!genreDurations[g]) {
        genreDurations[g] = { totalMs: 0, count: 0 };
      }
      genreDurations[g].totalMs += s.durationMs || 0;
      genreDurations[g].count += 1;
    });

    let topGenre = 'N/A';
    let maxCount = 0;
    Object.entries(genreCounts).forEach(([genre, count]) => {
      if (count > maxCount) {
        maxCount = count;
        topGenre = genre;
      }
    });

    // 1. Genre Distribution Chart Data
    const genreData = Object.entries(genreCounts).map(([name, count]) => ({
      name,
      value: count,
    }));

    // 2. Release Year Breakdown Chart Data
    const yearCounts: Record<string, number> = {};
    savedSongs.forEach((s) => {
      if (s.releaseDate) {
        try {
          const year = new Date(s.releaseDate).getFullYear().toString();
          yearCounts[year] = (yearCounts[year] || 0) + 1;
        } catch {
          // ignore date parse failure
        }
      }
    });
    const releaseYearData = Object.entries(yearCounts)
      .map(([year, count]) => ({ year, count }))
      .sort((a, b) => parseInt(a.year) - parseInt(b.year));

    // 3. User Rating Breakdown Chart Data
    const ratingCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    savedSongs.forEach((s) => {
      if (s.userRating >= 1 && s.userRating <= 5) {
        ratingCounts[s.userRating] = (ratingCounts[s.userRating] || 0) + 1;
      }
    });
    const ratingData = [1, 2, 3, 4, 5].map((star) => ({
      rating: `${star} Star${star > 1 ? 's' : ''}`,
      count: ratingCounts[star] || 0,
    }));

    // 4. Song Duration Metrics (Avg Duration by Genre in minutes)
    const genreDurationData = Object.entries(genreDurations).map(([genre, data]) => {
      const avgMinutes = Number((data.totalMs / (data.count * 60000)).toFixed(2));
      return {
        genre,
        avgMinutes,
        count: data.count,
      };
    });

    return {
      totalSongs,
      avgRating,
      topGenre,
      durationFormatted,
      genreData,
      releaseYearData,
      ratingData,
      genreDurationData,
    };
  }, [savedSongs]);

  if (isLoading) {
    return <LoadingSpinner message="Generating catalog analytics..." size="lg" />;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-2">
        <div className="flex items-center space-x-3 text-sky-400">
          <div className="p-2 bg-sky-500/10 rounded-xl border border-sky-500/20">
            <BarChart3 className="h-6 w-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100">
            Catalog Analytics Dashboard
          </h1>
        </div>
        <p className="text-slate-400 text-sm pl-11">
          Deep-dive visualizations of your saved music catalog genres, release timeline, rating metrics, and track durations.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      {savedSongs.length === 0 || !stats ? (
        <EmptyState
          icon={BarChart3}
          title="No Analytics Available"
          description="Save at least one song to your library to unlock genre distribution, release year timeline, star ratings, and track duration charts!"
          actionText="Explore & Add Songs"
          actionHref="/search"
        />
      ) : (
        <div className="space-y-8">
          {/* Summary Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Tracks</span>
                <h3 className="text-2xl font-extrabold text-slate-100 mt-1">{stats.totalSongs}</h3>
              </div>
              <div className="p-3 bg-sky-500/10 rounded-xl border border-sky-500/20 text-sky-400">
                <Music className="h-6 w-6" />
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Avg User Rating</span>
                <h3 className="text-2xl font-extrabold text-amber-400 mt-1">{stats.avgRating} / 5.0</h3>
              </div>
              <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/20 text-amber-400">
                <Star className="h-6 w-6 fill-amber-400/20" />
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Top Genre</span>
                <h3 className="text-xl font-extrabold text-slate-100 mt-1 truncate max-w-[130px]" title={stats.topGenre}>
                  {stats.topGenre}
                </h3>
              </div>
              <div className="p-3 bg-purple-500/10 rounded-xl border border-purple-500/20 text-purple-400">
                <PieIcon className="h-6 w-6" />
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Library Runtime</span>
                <h3 className="text-xl font-extrabold text-emerald-400 mt-1">{stats.durationFormatted}</h3>
              </div>
              <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-400">
                <Clock className="h-6 w-6" />
              </div>
            </div>
          </div>

          {/* Grid of 4 Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Chart 1: Genre Distribution */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <h3 className="font-bold text-slate-100 flex items-center space-x-2">
                  <PieIcon className="h-5 w-5 text-sky-400" />
                  <span>1. Genre Distribution</span>
                </h3>
                <span className="text-xs text-slate-400">Donut Chart</span>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.genreData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={95}
                      paddingAngle={4}
                      dataKey="value"
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    >
                      {stats.genreData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', color: '#f8fafc' }}
                      itemStyle={{ color: '#38bdf8' }}
                    />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Release Year Breakdown */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <h3 className="font-bold text-slate-100 flex items-center space-x-2">
                  <Calendar className="h-5 w-5 text-purple-400" />
                  <span>2. Release Year Breakdown</span>
                </h3>
                <span className="text-xs text-slate-400">Bar Chart</span>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.releaseYearData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="year" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', color: '#f8fafc' }}
                    />
                    <Bar dataKey="count" name="Songs Released" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 3: User Rating Breakdown */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <h3 className="font-bold text-slate-100 flex items-center space-x-2">
                  <Star className="h-5 w-5 text-amber-400 fill-amber-400/20" />
                  <span>3. User Rating Breakdown</span>
                </h3>
                <span className="text-xs text-slate-400">Histogram</span>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.ratingData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="rating" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', color: '#f8fafc' }}
                    />
                    <Bar dataKey="count" name="Songs" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 4: Average Song Duration by Genre */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <h3 className="font-bold text-slate-100 flex items-center space-x-2">
                  <Clock className="h-5 w-5 text-emerald-400" />
                  <span>4. Avg Duration by Genre (Mins)</span>
                </h3>
                <span className="text-xs text-slate-400">Line Metric Chart</span>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.genreDurationData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="genre" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', color: '#f8fafc' }}
                      formatter={(val: any) => [`${val} mins`, 'Avg Duration']}
                    />
                    <Line
                      type="monotone"
                      dataKey="avgMinutes"
                      name="Avg Duration (mins)"
                      stroke="#10b981"
                      strokeWidth={3}
                      dot={{ r: 6, fill: '#10b981' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
