'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { api, SavedSong, UpdateSongPayload } from '@/lib/api';
import { SongCard } from '@/components/SongCard';
import { EditSongModal } from '@/components/EditSongModal';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { EmptyState } from '@/components/EmptyState';
import { Library, Filter, Search, Trash2, X, Star, Sparkles } from 'lucide-react';

export default function LibraryPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [savedSongs, setSavedSongs] = useState<SavedSong[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters State
  const [selectedGenre, setSelectedGenre] = useState<string>('ALL');
  const [selectedRating, setSelectedRating] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Modals State
  const [editingSong, setEditingSong] = useState<SavedSong | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [deletingSong, setDeletingSong] = useState<SavedSong | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  const loadLibrary = async () => {
    if (!isAuthenticated) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.getLibrary();
      setSavedSongs(data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load saved library');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadLibrary();
    }
  }, [isAuthenticated]);

  // Extract unique genres for filter dropdown
  const uniqueGenres = useMemo(() => {
    const genres = new Set<string>();
    savedSongs.forEach((song) => {
      if (song.genre) genres.add(song.genre);
    });
    return Array.from(genres).sort();
  }, [savedSongs]);

  // Filtered Songs
  const filteredSongs = useMemo(() => {
    return savedSongs.filter((song) => {
      // Genre filter
      if (selectedGenre !== 'ALL' && song.genre !== selectedGenre) {
        return false;
      }
      // Rating filter
      if (selectedRating !== 'ALL' && song.userRating !== parseInt(selectedRating)) {
        return false;
      }
      // Search term filter
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        const titleMatch = song.title?.toLowerCase().includes(term);
        const artistMatch = song.artistName?.toLowerCase().includes(term);
        if (!titleMatch && !artistMatch) return false;
      }
      return true;
    });
  }, [savedSongs, selectedGenre, selectedRating, searchTerm]);

  // Edit Handlers
  const handleOpenEdit = (song: SavedSong) => {
    setEditingSong(song);
    setIsEditModalOpen(true);
  };

  const handleUpdateSong = async (id: number, payload: UpdateSongPayload) => {
    await api.updateSong(id, payload);
    await loadLibrary();
  };

  // Delete Handlers
  const handleConfirmDelete = async () => {
    if (!deletingSong) return;
    setIsDeleting(true);
    try {
      await api.deleteSong(deletingSong.id);
      setSavedSongs((prev) => prev.filter((s) => s.id !== deletingSong.id));
      setDeletingSong(null);
    } catch (err: any) {
      setError(err.message || 'Failed to delete song');
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading your music library..." size="lg" />;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-sky-500/10 rounded-xl border border-sky-500/20 text-sky-400">
              <Library className="h-6 w-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100">
              My Music Library
            </h1>
          </div>
          <p className="text-slate-400 text-sm pl-11">
            Manage your saved catalog, ratings, notes, and metrics.
          </p>
        </div>

        {/* Quick Summary Badge */}
        <div className="flex items-center space-x-3 bg-slate-950/80 px-4 py-2.5 rounded-xl border border-slate-800 self-start md:self-auto">
          <div className="text-right">
            <span className="text-xs text-slate-400 block font-medium">Total Library</span>
            <span className="text-lg font-bold text-sky-400">{savedSongs.length} Songs</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      {savedSongs.length === 0 ? (
        <EmptyState
          icon={Library}
          title="Your library is empty"
          description="Search the iTunes catalog and save your favorite songs with custom ratings and personal notes to start building your insights collection!"
          actionText="Search Music Catalog"
          actionHref="/search"
        />
      ) : (
        <div className="space-y-6">
          {/* Controls & Filter Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Search Filter */}
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter by title or artist..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-all"
              />
            </div>

            {/* Dropdown Filters */}
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="flex items-center space-x-2 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-lg text-xs">
                <Filter className="h-3.5 w-3.5 text-sky-400" />
                <span className="text-slate-400 font-medium">Genre:</span>
                <select
                  value={selectedGenre}
                  onChange={(e) => setSelectedGenre(e.target.value)}
                  className="bg-transparent text-slate-200 focus:outline-none font-medium cursor-pointer"
                >
                  <option value="ALL" className="bg-slate-900 text-slate-200">All Genres</option>
                  {uniqueGenres.map((genre) => (
                    <option key={genre} value={genre} className="bg-slate-900 text-slate-200">
                      {genre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center space-x-2 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-lg text-xs">
                <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                <span className="text-slate-400 font-medium">Rating:</span>
                <select
                  value={selectedRating}
                  onChange={(e) => setSelectedRating(e.target.value)}
                  className="bg-transparent text-slate-200 focus:outline-none font-medium cursor-pointer"
                >
                  <option value="ALL" className="bg-slate-900 text-slate-200">All Ratings</option>
                  <option value="5" className="bg-slate-900 text-slate-200">5 Stars</option>
                  <option value="4" className="bg-slate-900 text-slate-200">4 Stars</option>
                  <option value="3" className="bg-slate-900 text-slate-200">3 Stars</option>
                  <option value="2" className="bg-slate-900 text-slate-200">2 Stars</option>
                  <option value="1" className="bg-slate-900 text-slate-200">1 Star</option>
                </select>
              </div>

              {(selectedGenre !== 'ALL' || selectedRating !== 'ALL' || searchTerm !== '') && (
                <button
                  onClick={() => {
                    setSelectedGenre('ALL');
                    setSelectedRating('ALL');
                    setSearchTerm('');
                  }}
                  className="text-xs text-slate-400 hover:text-slate-200 underline font-medium px-2"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>

          {/* Results Summary */}
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span>
              Showing <strong className="text-slate-200">{filteredSongs.length}</strong> of{' '}
              <strong className="text-slate-200">{savedSongs.length}</strong> saved tracks
            </span>
          </div>

          {/* Library Grid */}
          {filteredSongs.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredSongs.map((song) => (
                <SongCard
                  key={song.id}
                  song={song}
                  onEdit={handleOpenEdit}
                  onDelete={(s) => setDeletingSong(s)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-slate-900/30 border border-slate-800 rounded-xl">
              <p className="text-slate-400 text-sm">No saved songs match your active filters.</p>
              <button
                onClick={() => {
                  setSelectedGenre('ALL');
                  setSelectedRating('ALL');
                  setSearchTerm('');
                }}
                className="mt-3 text-xs bg-slate-800 hover:bg-slate-700 text-sky-400 px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      )}

      {/* Edit Modal */}
      <EditSongModal
        song={editingSong}
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onUpdate={handleUpdateSong}
      />

      {/* Delete Confirmation Modal */}
      {deletingSong && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-5">
            <div className="flex items-center space-x-3 text-red-400">
              <div className="p-2.5 bg-red-500/10 rounded-xl border border-red-500/20">
                <Trash2 className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-100">Remove Song</h3>
                <p className="text-xs text-slate-400">Confirm deletion from library</p>
              </div>
            </div>

            <p className="text-sm text-slate-300">
              Are you sure you want to remove <strong className="text-white font-semibold">{deletingSong.title}</strong> by {deletingSong.artistName} from your library?
            </p>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                onClick={() => setDeletingSong(null)}
                className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-slate-200 bg-slate-800/60 hover:bg-slate-800 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="flex items-center space-x-2 px-5 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-500 rounded-xl shadow-lg shadow-red-600/20 disabled:opacity-50 transition-all"
              >
                {isDeleting ? 'Removing...' : 'Delete Song'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
