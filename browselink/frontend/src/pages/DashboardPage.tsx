import { useState, useEffect, useCallback, type CSSProperties } from "react";
import type { User, Bookmark, UserSettings } from "../types";
import { bookmarks as bookmarksApi, settings as settingsApi } from "../api/client";
import BookmarkCard from "../components/BookmarkCard";
import AddLinkModal from "../components/AddLinkModal";
import SettingsSidebar from "../components/SettingsSidebar";

interface DashboardPageProps {
  user: User;
  onLogout: () => void;
}

function getGreeting(username: string): string {
  const hour = new Date().getHours();
  if (hour < 12) return `Good morning, ${username}! ☀️`;
  if (hour < 15) return `Good afternoon, ${username}! 🌤️`;
  if (hour < 18) return `What's up, ${username}! ✨`;
  return `Good evening, ${username}! 🌙`;
}

export default function DashboardPage({ user, onLogout }: DashboardPageProps) {
  const [bookmarkList, setBookmarkList] = useState<Bookmark[]>([]);
  const [userSettings, setUserSettings] = useState<UserSettings | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editBookmark, setEditBookmark] = useState<Bookmark | null>(null);
  const [fabHovered, setFabHovered] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [bookmarksRes, settingsRes] = await Promise.all([
        bookmarksApi.list(),
        settingsApi.get(),
      ]);
      setBookmarkList(bookmarksRes.bookmarks);
      setUserSettings(settingsRes.settings);
    } catch (err) {
      console.error("Failed to fetch data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAddBookmark = async (data: {
    title: string;
    url: string;
    description?: string;
    thumbnail_url?: string;
  }) => {
    const res = await bookmarksApi.create(data);
    setBookmarkList((prev) => [...prev, res.bookmark]);
  };

  const handleUpdateBookmark = async (id: string, data: Partial<Bookmark>) => {
    const res = await bookmarksApi.update(id, data);
    setBookmarkList((prev) =>
      prev.map((b) => (b.id === id ? res.bookmark : b))
    );
  };

  const handleDeleteBookmark = async (id: string) => {
    await bookmarksApi.delete(id);
    setBookmarkList((prev) => prev.filter((b) => b.id !== id));
  };

  const handleEditBookmark = (bookmark: Bookmark) => {
    setEditBookmark(bookmark);
    setShowAddModal(true);
  };

  const handleSaveEdit = async (data: {
    title: string;
    url: string;
    description?: string;
    thumbnail_url?: string;
  }) => {
    if (editBookmark) {
      await handleUpdateBookmark(editBookmark.id, data);
      setEditBookmark(null);
    }
  };

  const handleUpdateSettings = async (bgType: string, bgValue: string) => {
    const res = await settingsApi.update({
      background_type: bgType,
      background_value: bgValue,
    });
    setUserSettings(res.settings);
  };

  const getBackgroundStyle = (): CSSProperties => {
    if (!userSettings) return {};
    const { background_type, background_value } = userSettings;

    switch (background_type) {
      case "gradient":
        return { background: background_value };
      case "solid":
        return { backgroundColor: background_value };
      case "image":
        return {
          backgroundImage: `url(${background_value})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundAttachment: "fixed",
        };
      default:
        return {};
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-white transition-all duration-700"
      style={getBackgroundStyle()}
    >
      {/* Light overlay for readability on image backgrounds */}
      {userSettings?.background_type === "image" && (
        <div className="fixed inset-0 bg-white/10 pointer-events-none" />
      )}

      {/* Header */}
      <header className="px-6 pt-8 pb-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-semibold text-emerald-600 leading-tight drop-shadow-sm">
              {getGreeting(user.username)}
            </h1>
            <p className="text-sm text-emerald-500/80 mt-1">
              {bookmarkList.length > 0
                ? `You have ${bookmarkList.length} bookmark${bookmarkList.length !== 1 ? "s" : ""} saved`
                : "Start saving your favorite links"}
            </p>
          </div>
        </div>
      </header>

      {/* Main Content - Fullwidth */}
      <main className="px-6 pb-28">
        {bookmarkList.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mb-4 border border-emerald-200">
              <svg className="w-8 h-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
            </div>
            <h2 className="text-lg font-semibold text-gray-800 mb-2">No bookmarks yet</h2>
            <p className="text-sm text-gray-500 mb-6 max-w-sm">
              Tap the + button below to add your first bookmark
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
            {bookmarkList.map((bookmark) => (
              <BookmarkCard
                key={bookmark.id}
                bookmark={bookmark}
                onEdit={() => handleEditBookmark(bookmark)}
                onDelete={() => handleDeleteBookmark(bookmark.id)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Floating Actions */}
      <div className="fixed bottom-6 right-6 z-30 flex flex-col items-end gap-3">
        {/* FAB Add Link */}
        <div
          className="relative"
          onMouseEnter={() => setFabHovered(true)}
          onMouseLeave={() => setFabHovered(false)}
        >
          {/* Tooltip label */}
          <div
            className={`absolute right-full mr-3 top-1/2 -translate-y-1/2 transition-all duration-200 ${
              fabHovered
                ? "opacity-100 translate-x-0"
                : "opacity-0 translate-x-2 pointer-events-none"
            }`}
          >
            <div className="bg-gray-800 text-white text-xs font-medium px-3 py-1.5 rounded-lg whitespace-nowrap shadow-lg">
              Add Link
              <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1.5 border-4 border-transparent border-l-gray-800" />
            </div>
          </div>

          <button
            onClick={() => {
              setEditBookmark(null);
              setShowAddModal(true);
            }}
            className="w-14 h-14 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full shadow-lg hover:shadow-xl transition-all active:scale-95 flex items-center justify-center"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>

        {/* Three dots menu */}
        <button
          onClick={() => setShowSidebar(true)}
          className="w-10 h-10 bg-white border border-gray-200 shadow-lg rounded-xl flex items-center justify-center text-gray-400 hover:text-gray-600 hover:border-gray-300 hover:shadow-xl transition-all active:scale-95"
          title="Settings"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
          </svg>
        </button>
      </div>

      {/* Settings Sidebar */}
      <SettingsSidebar
        currentSettings={userSettings}
        onUpdate={handleUpdateSettings}
        onLogout={onLogout}
        onClose={() => setShowSidebar(false)}
        open={showSidebar}
      />

      {/* Add/Edit Modal */}
      {showAddModal && (
        <AddLinkModal
          bookmark={editBookmark}
          onSave={editBookmark ? handleSaveEdit : handleAddBookmark}
          onClose={() => {
            setShowAddModal(false);
            setEditBookmark(null);
          }}
        />
      )}
    </div>
  );
}
