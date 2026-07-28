'use client';

import React, { useState } from 'react';
import { CatalogSong, SaveSongPayload } from '@/lib/api';
import { Star, X, BookmarkPlus, Loader2 } from 'lucide-react';

interface SaveSongModalProps {
  song: CatalogSong | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: SaveSongPayload) => Promise<void>;
}

export const SaveSongModal: React.FC<SaveSongModalProps> = ({
  song,
  isOpen,
  onClose,
  onSave,
}) => {
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [notes, setNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !song) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await onSave({
        appleCatalogId: song.appleCatalogId,
        title: song.title,
        artistName: song.artistName,
        genre: song.genre || 'Unknown',
        releaseDate: song.releaseDate || '',
        artworkUrl: song.artworkUrl || '',
        durationMs: song.durationMs || 0,
        userRating: rating,
        userNotes: notes.trim(),
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save song to library');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center space-x-2 text-sky-400">
            <BookmarkPlus className="h-5 w-5" />
            <h2 className="text-lg font-bold text-slate-100">Save to Library</h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg">
              {error}
            </div>
          )}

          {/* Song Summary */}
          <div className="flex items-center space-x-4 p-3 bg-slate-800/50 rounded-xl border border-slate-800">
            {song.artworkUrl ? (
              <img
                src={song.artworkUrl}
                alt={song.title}
                className="w-14 h-14 object-cover rounded-lg"
              />
            ) : (
              <div className="w-14 h-14 bg-slate-800 rounded-lg flex items-center justify-center text-slate-500">
                🎵
              </div>
            )}
            <div className="overflow-hidden">
              <h4 className="font-semibold text-slate-100 truncate text-sm">{song.title}</h4>
              <p className="text-xs text-slate-400 truncate">{song.artistName}</p>
              <span className="inline-block mt-1 text-[10px] bg-slate-800 text-sky-400 px-2 py-0.5 rounded-md font-medium border border-slate-700">
                {song.genre || 'Music'}
              </span>
            </div>
          </div>

          {/* Rating Input */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Your Rating (1 - 5 Stars)
            </label>
            <div className="flex items-center space-x-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 text-slate-700 hover:scale-110 transition-transform"
                >
                  <Star
                    className={`h-7 w-7 ${
                      star <= (hoverRating || rating)
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-slate-700'
                    }`}
                  />
                </button>
              ))}
              <span className="text-sm font-bold text-amber-400 ml-2">{rating}/5</span>
            </div>
          </div>

          {/* Personal Notes Input */}
          <div className="space-y-2">
            <label htmlFor="save-notes" className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Personal Notes / Impressions (Optional)
            </label>
            <textarea
              id="save-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Write your personal thoughts, favorite lyrics, memory attached to this song..."
              rows={3}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-slate-200 bg-slate-800/60 hover:bg-slate-800 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center space-x-2 px-5 py-2 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-xl shadow-lg shadow-sky-600/20 disabled:opacity-50 transition-all"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>Add to Library</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
