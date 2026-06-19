import { useState } from "react";
import type { UserSettings } from "../types";

interface BackgroundPickerProps {
  currentSettings: UserSettings | null;
  onUpdate: (type: string, value: string) => Promise<void>;
  onClose: () => void;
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

export default function BackgroundPicker({ currentSettings, onUpdate, onClose }: BackgroundPickerProps) {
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-800">Background</h3>
            <p className="text-xs text-gray-400 mt-0.5">Customize your dashboard appearance</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveTab("gradient")}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
              activeTab === "gradient"
                ? "bg-emerald-600 text-white shadow-sm"
                : "bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-700"
            }`}
          >
            Gradients
          </button>
          <button
            onClick={() => setActiveTab("solid")}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
              activeTab === "solid"
                ? "bg-emerald-600 text-white shadow-sm"
                : "bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-700"
            }`}
          >
            Solid Colors
          </button>
          <button
            onClick={() => setActiveTab("image")}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
              activeTab === "image"
                ? "bg-emerald-600 text-white shadow-sm"
                : "bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-700"
            }`}
          >
            Image URL
          </button>
        </div>

        {saving && (
          <div className="mb-3 flex items-center gap-2 text-xs text-emerald-600">
            <div className="w-3 h-3 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
            Saving...
          </div>
        )}

        {/* Gradient Grid */}
        {activeTab === "gradient" && (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
            {GRADIENTS.map((g) => (
              <button
                key={g.value}
                onClick={() => handleSelectGradient(g.value)}
                className={`group relative h-14 rounded-xl overflow-hidden border-2 transition-all ${
                  currentSettings?.background_type === "gradient" &&
                  currentSettings?.background_value === g.value
                    ? "border-emerald-500 ring-2 ring-emerald-500/30"
                    : "border-gray-200 hover:border-emerald-300"
                }`}
              >
                <div className="w-full h-full" style={{ background: g.value }} />
                <span className="absolute inset-0 flex items-end justify-center pb-1 text-[9px] text-gray-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-t from-white/80 to-transparent">
                  {g.label}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Solid Colors Grid */}
        {activeTab === "solid" && (
          <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
            {SOLID_COLORS.map((c) => (
              <button
                key={c.value}
                onClick={() => handleSelectSolid(c.value)}
                className={`group relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                  currentSettings?.background_type === "solid" &&
                  currentSettings?.background_value === c.value
                    ? "border-emerald-500 ring-2 ring-emerald-500/30"
                    : "border-gray-200 hover:border-emerald-300"
                }`}
              >
                <div className="w-full h-full" style={{ backgroundColor: c.value }} />
                <span className="absolute inset-0 flex items-center justify-center text-[8px] text-gray-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                  {c.label}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Image URL Input */}
        {activeTab === "image" && (
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">
                Paste a wallpaper image URL
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/wallpaper.jpg"
                  className="flex-1 px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                />
                <button
                  onClick={handleImageSubmit}
                  disabled={!imageUrl.trim() || saving}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Apply
                </button>
              </div>
            </div>
            {currentSettings?.background_type === "image" && currentSettings?.background_value && (
              <div className="relative h-24 rounded-xl overflow-hidden border border-gray-200">
                <img
                  src={currentSettings.background_value}
                  alt="Current wallpaper"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
                <div className="absolute inset-0 flex items-end p-2">
                  <span className="text-[10px] text-gray-500 bg-white/80 px-2 py-0.5 rounded">Current wallpaper</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
