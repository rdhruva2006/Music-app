'use client';

import React, { useState } from 'react';
import { CatalogSong, SavedSong } from '@/lib/api';
import { Star, Calendar, Clock, Music, BookmarkPlus, Edit3, Trash2, Check } from 'lucide-react';

interface SongCardProps {
  song: CatalogSong | SavedSong;
  isSaved?: boolean;
  onSave?: (song: CatalogSong) => void;
  onEdit?: (song: SavedSong) => void;
  onDelete?: (song: SavedSong) => void;
}

export const SongCard: React.FC<SongCardProps> = ({
  song,
  isSaved = false,
  onSave,
  onEdit,
  onDelete,
}) => {
  const [imageError, setImageError] = useState(false);

  // Helper for duration
  const formatDuration = (ms?: number) => {
    if (!ms) return 'N/A';
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Helper for year
  const getYear = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      return new Date(dateStr).getFullYear().toString();
    } catch {
      return dateStr.substring(0, 4);
    }
  };

  const savedSong = song as SavedSong;
  const userRating = savedSong.userRating || 0;
  const userNotes = savedSong.userNotes || '';

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg hover:border-slate-700 transition-all flex flex-col justify-between group hover:shadow-sky-900/10">
      <div>
        {/* Artwork Header */}
        <div className="relative aspect-square w-full bg-slate-800 overflow-hidden">
          {song.artworkUrl && !imageError ? (
            <img
              src={song.artworkUrl.replace('100x100bb', '300x300bb')}
              alt={song.title}
              className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800 text-slate-500">
              <Music className="h-16 w-16 mb-2 text-slate-600" />
              <span className="text-xs">No Cover</span>
            </div>
          )}

          {/* Genre Badge */}
          {song.genre && (
            <span className="absolute top-3 right-3 bg-slate-950/80 backdrop-blur-md border border-slate-700/50 text-sky-400 text-xs font-semibold px-2.5 py-1 rounded-full shadow-md">
              {song.genre}
            </span>
          )}
        </div>

        {/* Content */}
        <div className="p-4 space-y-2">
          <h3 className="font-bold text-slate-100 text-base line-clamp-1 group-hover:text-sky-300 transition-colors" title={song.title}>
            {song.title}
          </h3>
          <p className="text-slate-400 text-sm font-medium line-clamp-1" title={song.artistName}>
            {song.artistName}
          </p>

          {/* Metadata Bar */}
          <div className="flex items-center space-x-4 text-xs text-slate-400 pt-1 border-t border-slate-800/80">
            {song.releaseDate && (
              <div className="flex items-center space-x-1">
                <Calendar className="h-3.5 w-3.5 text-slate-500" />
                <span>{getYear(song.releaseDate)}</span>
              </div>
            )}
            {song.durationMs > 0 && (
              <div className="flex items-center space-x-1">
                <Clock className="h-3.5 w-3.5 text-slate-500" />
                <span>{formatDuration(song.durationMs)}</span>
              </div>
            )}
          </div>

          {/* User Rating & Notes (If in Library) */}
          {'id' in song && (
            <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
              <div className="flex items-center space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-4 w-4 ${
                      star <= userRating
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-slate-700'
                    }`}
                  />
                ))}
                <span className="text-xs text-slate-400 ml-1 font-medium">{userRating}/5</span>
              </div>
              {userNotes && (
                <p className="text-xs text-slate-300 italic bg-slate-950/60 p-2 rounded-lg border border-slate-800/50 line-clamp-2">
                  "{userNotes}"
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="p-4 pt-0">
        {'id' in song ? (
          <div className="flex items-center space-x-2 pt-2">
            {onEdit && (
              <button
                onClick={() => onEdit(savedSong)}
                className="flex-1 flex items-center justify-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 py-2 px-3 rounded-lg text-xs font-semibold border border-slate-700 transition-colors"
              >
                <Edit3 className="h-3.5 w-3.5 text-sky-400" />
                <span>Edit</span>
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(savedSong)}
                className="flex items-center justify-center p-2 bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 rounded-lg text-xs border border-slate-700 hover:border-red-500/30 transition-colors"
                title="Delete song"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        ) : (
          <div className="pt-2">
            {isSaved ? (
              <button
                disabled
                className="w-full flex items-center justify-center space-x-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 py-2 px-3 rounded-lg text-xs font-semibold cursor-default"
              >
                <Check className="h-4 w-4" />
                <span>In Library</span>
              </button>
            ) : (
              <button
                onClick={() => onSave && onSave(song as CatalogSong)}
                className="w-full flex items-center justify-center space-x-1.5 bg-sky-600 hover:bg-sky-500 text-white py-2 px-3 rounded-lg text-xs font-semibold shadow-md shadow-sky-600/20 transition-all hover:scale-[1.01]"
              >
                <BookmarkPlus className="h-4 w-4" />
                <span>Save to Library</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
