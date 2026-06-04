import { HistoryItem } from '@/app/page';

interface Props {
  history: HistoryItem[];
  dark: boolean;
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
  onClose: () => void;
}

export default function HistoryPanel({ history, dark, onSelect, onClear, onClose }: Props) {
  const panelBg  = dark ? 'bg-[#111a13] border-[#2a3f2a]' : 'bg-white border-[#c8d9c4]';
  const itemHover = dark ? 'hover:bg-[#1a2e1a]' : 'hover:bg-[#f4f7f4]';
  const text     = dark ? 'text-[#d4e8d0]' : 'text-[#2d3b2d]';
  const muted    = dark ? 'text-[#7a9a7a]' : 'text-[#7a9a7a]';
  const divider  = dark ? 'border-[#2a3f2a]' : 'border-[#e8f0e6]';

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className={`fixed top-0 right-0 h-full w-80 z-40 shadow-2xl border-l
        ${panelBg} flex flex-col`}>

        {/* Header */}
        <div className={`flex items-center justify-between px-5 py-4 border-b ${divider}`}>
          <div>
            <h2 className={`font-bold text-sm ${text}`}>🕐 Riwayat Prediksi</h2>
            <p className={`text-xs ${muted}`}>{history.length} hasil tersimpan</p>
          </div>
          <div className="flex gap-2">
            {history.length > 0 && (
              <button
                onClick={onClear}
                className="text-xs text-red-400 hover:text-red-300 px-2 py-1 rounded border border-red-400/30 hover:border-red-400/60 transition-all"
              >
                Hapus semua
              </button>
            )}
            <button
              onClick={onClose}
              className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm transition-all
                ${dark ? 'text-[#7a9a7a] hover:bg-[#1a2e1a]' : 'text-[#7a9a7a] hover:bg-[#f4f7f4]'}`}
            >
              ✕
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3">
              <span className="text-4xl">🦗</span>
              <p className={`text-sm ${muted}`}>Belum ada riwayat</p>
            </div>
          ) : (
            <ul className="divide-y divide-transparent">
              {history.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => onSelect(item)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-all ${itemHover}`}
                  >
                    {/* Thumbnail */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.top_prediction}
                      className="w-12 h-12 rounded-lg object-cover border border-[#6a9e6a]/20 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold capitalize truncate ${text}`}>
                        {item.top_prediction.replace(/_/g, ' ')}
                      </p>
                      <p className={`text-xs ${muted}`}>
                        {item.confidence.toFixed(1)}% confidence
                      </p>
                      <p className={`text-xs ${muted} mt-0.5`}>{item.timestamp}</p>
                    </div>
                    {/* Confidence dot */}
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      item.confidence >= 75 ? 'bg-[#6a9e6a]' :
                      item.confidence >= 50 ? 'bg-[#c9a84c]' : 'bg-[#c97a6a]'
                    }`} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        <div className={`px-5 py-3 border-t ${divider}`}>
          <p className={`text-xs ${muted} text-center`}>
            Klik riwayat untuk melihat hasil kembali
          </p>
        </div>
      </div>
    </>
  );
}