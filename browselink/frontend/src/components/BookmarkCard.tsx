import { useState } from "react";
import type { Bookmark } from "../types";

interface BookmarkCardProps {
  bookmark: Bookmark;
  onEdit: () => void;
  onDelete: () => void;
}

function getDomain(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

function getFaviconUrl(url: string): string {
  try {
    const domain = new URL(url).origin;
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
  } catch {
    return "";
  }
}

export default function BookmarkCard({ bookmark, onEdit, onDelete }: BookmarkCardProps) {
  const [imgError, setImgError] = useState(false);
  const [hovering, setHovering] = useState(false);

  const handleClick = () => {
    window.open(bookmark.url, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      className="group relative bg-white rounded-xl border border-gray-200 overflow-hidden transition-all duration-200 hover:shadow-lg hover:border-emerald-200 hover:-translate-y-0.5 cursor-pointer"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onClick={handleClick}
    >
      {/* Thumbnail */}
      <div className="relative w-full h-36 bg-gray-50 overflow-hidden">
        {bookmark.thumbnail_url && !imgError ? (
          <img
            src={bookmark.thumbnail_url}
            alt={bookmark.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <img
              src={getFaviconUrl(bookmark.url)}
              alt=""
              className="w-12 h-12 opacity-30"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          </div>
        )}

        {/* Domain badge */}
        <div className="absolute bottom-2 left-2">
          <span className="px-2 py-0.5 bg-white/90 backdrop-blur-sm rounded-md text-[10px] text-gray-500 font-mono truncate max-w-[180px] block shadow-sm border border-gray-100">
            {getDomain(bookmark.url)}
          </span>
        </div>

        {/* Action buttons */}
        <div
          className={`absolute top-2 right-2 flex gap-1 transition-all duration-200 ${
            hovering ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={onEdit}
            className="p-1.5 bg-white/90 backdrop-blur-sm hover:bg-white rounded-lg text-gray-400 hover:text-emerald-600 shadow-sm border border-gray-100 transition-all"
            title="Edit"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={onDelete}
            className="p-1.5 bg-white/90 backdrop-blur-sm hover:bg-white rounded-lg text-gray-400 hover:text-red-500 shadow-sm border border-gray-100 transition-all"
            title="Delete"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="text-sm font-semibold text-gray-800 truncate mb-0.5 group-hover:text-emerald-700 transition-colors">
          {bookmark.title}
        </h3>
        <p className="text-[11px] text-gray-400 truncate mb-1">{getDomain(bookmark.url)}</p>
        {bookmark.description && (
          <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
            {bookmark.description}
          </p>
        )}
      </div>
    </div>
  );
}
