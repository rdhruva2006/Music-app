'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { api, CatalogSong, SaveSongPayload, SavedSong } from '@/lib/api';
import { SongCard } from '@/components/SongCard';
import { SaveSongModal } from '@/components/SaveSongModal';
import { Search, Music, Disc, Loader2, Sparkles } from 'lucide-react';

function SearchContent() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const defaultQuery = searchParams.get('q') || 'never gonna give u up song by rick astley';

  const [query, setQuery] = useState(defaultQuery);
  const [results, setResults] = useState<CatalogSong[]>([]);
  const [savedAppleIds, setSavedAppleIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modal State
  const [selectedSong, setSelectedSong] = useState<CatalogSong | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch saved library to identify already saved tracks
  const fetchSavedLibrary = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const savedSongs = await api.getLibrary();
      const ids = new Set(savedSongs.map((s: SavedSong) => String(s.appleCatalogId)));
      setSavedAppleIds(ids);
    } catch {
      // Library fetch might fail if unauthenticated or new user
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchSavedLibrary();
      handleSearch(defaultQuery);
    }
  }, [isAuthenticated, fetchSavedLibrary, defaultQuery]);

  const handleSearch = async (searchTerm: string) => {
    if (!searchTerm.trim()) return;
    setIsLoading(true);
    setError(null);

    try {
      const songs = await api.searchCatalog(searchTerm.trim());
      setResults(songs || []);
    } catch (err: any) {
      setError(err.message || 'Failed to search music catalog');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(query);
  };

  const handleOpenSaveModal = (song: CatalogSong) => {
    setSelectedSong(song);
    setIsModalOpen(true);
  };

  const handleSaveSong = async (payload: SaveSongPayload) => {
    await api.saveSong(payload);
    setSavedAppleIds((prev) => {
      const next = new Set(prev);
      next.add(String(payload.appleCatalogId));
      return next;
    });
  };

  return (
    <div className="space-y-8">
      {/* Search Header Banner (Spiderman Theme: Red & Blue Gradient) */}
      <div className="bg-gradient-to-r from-red-600 via-red-500 to-blue-600 border border-red-500 rounded-3xl p-8 sm:p-10 shadow-xl space-y-6">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-white/20 border border-white/30 text-white rounded-full text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            <span>iTunes Global Catalog Search</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Explore Millions of Songs & Artists
          </h1>
          <p className="text-red-50 text-sm sm:text-base">
            Search live iTunes catalog, preview track details, and save your favorite tracks to your personal insights library.
          </p>
        </div>

        {/* Search Input Form */}
        <form onSubmit={handleSearchSubmit} className="flex gap-3 max-w-2xl">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by song title, artist, or album..."
              className="w-full bg-white border border-red-200 rounded-2xl pl-12 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 transition-all text-sm sm:text-base"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-2xl shadow-lg shadow-blue-600/20 disabled:opacity-50 transition-all flex items-center space-x-2 text-sm sm:text-base"
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <span>Search</span>
            )}
          </button>
        </form>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-100 border border-red-200 text-red-700 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      {/* Results Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
            <Disc className="h-5 w-5 text-red-600" />
            <span>Search Results</span>
          </h2>
          {!isLoading && results.length > 0 && (
            <span className="text-xs text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200 font-medium">
              Showing {results.length} songs
            </span>
          )}
        </div>

        {/* Loading Skeletons */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="bg-white border border-slate-200 rounded-xl p-4 space-y-4 animate-pulse shadow-sm">
                <div className="aspect-square bg-slate-200 rounded-lg" />
                <div className="h-4 bg-slate-200 rounded w-3/4" />
                <div className="h-3 bg-slate-200 rounded w-1/2" />
                <div className="h-8 bg-slate-200 rounded" />
              </div>
            ))}
          </div>
        ) : results.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {results.map((song, index) => {
              const isSaved = savedAppleIds.has(String(song.appleCatalogId));
              return (
                <SongCard
                  key={`${song.appleCatalogId}-${index}`}
                  song={song}
                  isSaved={isSaved}
                  onSave={handleOpenSaveModal}
                />
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16 bg-white border border-slate-200 shadow-sm rounded-2xl">
            <Music className="h-12 w-12 text-slate-400 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-slate-800">No songs found</h3>
            <p className="text-sm text-slate-500 mt-1">Try searching for a different artist or song name.</p>
          </div>
        )}
      </div>

      {/* Save Song Modal */}
      <SaveSongModal
        song={selectedSong}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveSong}
      />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="flex justify-center p-8"><Loader2 className="h-8 w-8 text-blue-600 animate-spin" /></div>}>
      <SearchContent />
    </Suspense>
  );
}
