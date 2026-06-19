import { useState } from "react";
import type { UserSettings } from "../types";

interface SettingsSidebarProps {
  currentSettings: UserSettings | null;
  onUpdate: (bgType: string, bgValue: string) => Promise<void>;
  onLogout: () => void;
  onClose: () => void;
  open: boolean;
}

const GRADIENTS = [
  { label: "White", value: "linear-gradient(135deg, #ffffff, #f0fdf4)" },
  { label: "Mint", value: "linear-gradient(135deg, #f0fdf4, #d1fae5, #a7f3d0)" },
  { label: "Sage", value: "linear-gradient(135deg, #ecfdf5, #d1fae5, #bbf7d0)" },
  { label: "Sea Foam", value: "linear-gradient(135deg, #f0fdfa, #ccfbf1, #99f6e4)" },
  { label: "Soft Sky", value: "linear-gradient(135deg, #f0f9ff, #e0f2fe, #bae6fd)" },
  { label: "Warm", value: "linear-gradient(135deg, #fff7ed, #ffedd5, #fed7aa)" },
  { label: "Lavender", value: "linear-gradient(135deg, #faf5ff, #f3e8ff, #e9d5ff)" },
  { label: "Rose Gold", value: "linear-gradient(135deg, #fff1f2, #fecdd3, #fda4af)" },
  { label: "Clear Sky", value: "linear-gradient(135deg, #ffffff, #f0f9ff, #e0f2fe)" },
  { label: "Fresh", value: "linear-gradient(135deg, #f0fdf4, #ecfdf5, #f0fdfa)" },
  { label: "Sunrise", value: "linear-gradient(135deg, #fff7ed, #fef3c7, #fde68a)" },
  { label: "Slate", value: "linear-gradient(135deg, #f8fafc, #f1f5f9, #e2e8f0)" },
];

const SOLID_COLORS = [
  { label: "White", value: "#ffffff" },
  { label: "Snow", value: "#f0fdf4" },
  { label: "Mint", value: "#d1fae5" },
  { label: "Sage", value: "#bbf7d0" },
  { label: "Frost", value: "#ccfbf1" },
  { label: "Sky", value: "#e0f2fe" },
  { label: "Warm", value: "#ffedd5" },
  { label: "Lavender", value: "#f3e8ff" },
  { label: "Rose", value: "#fecdd3" },
  { label: "Slate", value: "#f1f5f9" },
];

export default function SettingsSidebar({ currentSettings, onUpdate, onLogout, onClose, open }: SettingsSidebarProps) {
  const [activeTab, setActiveTab] = useState<"gradient" | "solid" | "image">(
    (currentSettings?.background_type as "gradient" | "solid" | "image") || "gradient"
  );
  const [imageUrl, setImageUrl] = useState(
    currentSettings?.background_type === "image" ? currentSettings.background_value : ""
  );
  const [saving, setSaving] = useState(false);

  const handleSelectGradient = async (value: string) => {
    setSaving(true);
    await onUpdate("gradient", value);
    setSaving(false);
  };

  const handleSelectSolid = async (value: string) => {
    setSaving(true);
    await onUpdate("solid", value);
    setSaving(false);
  };

  const handleImageSubmit = async () => {
    if (!imageUrl.trim()) return;
    setSaving(true);
    await onUpdate("image", imageUrl.trim());
    setSaving(false);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/10 z-40 transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      {/* Sidebar */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-sm bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 h-16 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <span className="font-semibold text-gray-800 text-sm">Settings</span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto h-[calc(100%-4rem)] px-5 py-5 space-y-6">
          {/* Background Section */}
          <div>
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Background</h4>

            {/* Tabs */}
            <div className="flex gap-1.5 mb-4 bg-gray-100 rounded-lg p-1">
              {(["gradient", "solid", "image"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${
                    activeTab === tab
                      ? "bg-white text-emerald-700 shadow-sm"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {tab === "gradient" ? "Gradients" : tab === "solid" ? "Colors" : "Image"}
                </button>
              ))}
            </div>

            {saving && (
              <div className="mb-3 flex items-center gap-2 text-xs text-emerald-600">
                <div className="w-3 h-3 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                Saving...
              </div>
            )}

            {/* Gradient Grid */}
            {activeTab === "gradient" && (
              <div className="grid grid-cols-3 gap-2">
                {GRADIENTS.map((g) => (
                  <button
                    key={g.value}
                    onClick={() => handleSelectGradient(g.value)}
                    className={`group relative h-12 rounded-lg overflow-hidden border-2 transition-all ${
                      currentSettings?.background_type === "gradient" &&
                      currentSettings?.background_value === g.value
                        ? "border-emerald-500 ring-2 ring-emerald-500/20"
                        : "border-gray-200 hover:border-emerald-300"
                    }`}
                  >
                    <div className="w-full h-full" style={{ background: g.value }} />
                    <span className="absolute inset-0 flex items-end justify-center pb-0.5 text-[8px] text-gray-500 font-medium opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-t from-white/70 to-transparent">
                      {g.label}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Solid Colors Grid */}
            {activeTab === "solid" && (
              <div className="grid grid-cols-5 gap-2">
                {SOLID_COLORS.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => handleSelectSolid(c.value)}
                    className={`group relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                      currentSettings?.background_type === "solid" &&
                      currentSettings?.background_value === c.value
                        ? "border-emerald-500 ring-2 ring-emerald-500/20"
                        : "border-gray-200 hover:border-emerald-300"
                    }`}
                  >
                    <div className="w-full h-full" style={{ backgroundColor: c.value }} />
                  </button>
                ))}
              </div>
            )}

            {/* Image URL Input */}
            {activeTab === "image" && (
              <div className="space-y-3">
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/wallpaper.jpg"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 text-xs focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                />
                <button
                  onClick={handleImageSubmit}
                  disabled={!imageUrl.trim() || saving}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Apply Wallpaper
                </button>
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="border-t border-gray-100" />

          {/* Logout */}
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign Out
          </button>
        </div>
      </div>
    </>
  );
}
