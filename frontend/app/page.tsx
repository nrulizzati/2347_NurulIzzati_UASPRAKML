'use client';

import { useState, useRef, useEffect } from 'react';
import ResultCard from '../components/ResultCard';
import HistoryPanel from '../components/HistoryPanel';

export interface HistoryItem {
  id: string;
  imageUrl: string;
  top_prediction: string;
  confidence: number;
  timestamp: string;
  result: any;
}

export default function Home() {
  const [image, setImage]         = useState<File | null>(null);
  const [preview, setPreview]     = useState<string | null>(null);
  const [loading, setLoading]     = useState(false);
  const [result, setResult]       = useState<any>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dark, setDark]           = useState(false);
  const [history, setHistory]     = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load history & dark mode dari localStorage
  useEffect(() => {
    const saved = localStorage.getItem('insect_history');
    if (saved) setHistory(JSON.parse(saved));
    const savedDark = localStorage.getItem('dark_mode');
    if (savedDark === 'true') setDark(true);
  }, []);

  // Sync dark mode ke <html> class & localStorage
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('dark_mode', String(dark));
  }, [dark]);

  const handleFile = (file: File) => {
    setImage(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) handleFile(e.target.files[0]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  };

  const analyzeImage = async () => {
    if (!image) return;
    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append('file', image);

    try {
      const response = await fetch('http://localhost:8000/analyze', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Terjadi kesalahan pada server');

      setResult(data);

      // Simpan ke history
      const item: HistoryItem = {
        id: Date.now().toString(),
        imageUrl: preview!,
        top_prediction: data.top_prediction,
        confidence: data.predictions[0]?.confidence ?? 0,
        timestamp: new Date().toLocaleString('id-ID'),
        result: data,
      };
      const updated = [item, ...history].slice(0, 10); // max 10
      setHistory(updated);
      localStorage.setItem('insect_history', JSON.stringify(updated));

    } catch (error: any) {
      console.error('Gagal menganalisis gambar:', error);
      alert(error.message || 'Terjadi kesalahan saat menghubungi server.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setImage(null);
    setPreview(null);
    setResult(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleSelectHistory = (item: HistoryItem) => {
    setPreview(item.imageUrl);
    setResult(item.result);
    setShowHistory(false);
  };

  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem('insect_history');
  };

  // ── Warna tema (sage light / dark) ──
  const t = {
    bg:         dark ? 'bg-[#0e1510]'        : 'bg-[#f4f7f4]',
    navBg:      dark ? 'bg-[#111a13]/90'     : 'bg-white/80',
    navBorder:  dark ? 'border-[#2a3f2a]'    : 'border-[#c8d9c4]',
    card:       dark ? 'bg-[#111a13] border-[#2a3f2a]' : 'bg-white border-[#c8d9c4]',
    text:       dark ? 'text-[#d4e8d0]'      : 'text-[#2d3b2d]',
    textMuted:  dark ? 'text-[#7a9a7a]'      : 'text-[#5a7a5a]',
    textFaint:  dark ? 'text-[#4a6a4a]'      : 'text-[#9ab89a]',
    accent:     'text-[#6a9e6a]',
    dropIdle:   dark ? 'border-[#2a4a2a] hover:border-[#6a9e6a] hover:bg-[#6a9e6a]/5'
                     : 'border-[#b8d0b4] hover:border-[#6a9e6a] hover:bg-[#f5faf5]',
    dropActive: 'border-[#6a9e6a] bg-[#6a9e6a]/10',
    dropHasImg: dark ? 'border-[#4a7e4a]/50 bg-[#1a2e1a]'
                     : 'border-[#6a9e6a]/50 bg-[#f0f7f0]',
    btnDisabled: dark ? 'disabled:bg-[#1a2e1a] disabled:text-[#3a5a3a]'
                      : 'disabled:bg-[#d4e4d0] disabled:text-[#9ab89a]',
  };

  return (
    <div className={`min-h-screen ${t.bg} ${t.text} font-sans transition-colors duration-300`}>

      {/* ── Navbar ── */}
      <nav className={`border-b ${t.navBorder} ${t.navBg} backdrop-blur sticky top-0 z-20 px-6 py-3 flex items-center gap-3 shadow-sm`}>
        <span className="text-2xl">🔬</span>
        <span className="font-bold text-lg tracking-tight">
          Lens<span className="text-[#6a9e6a]">Arthropoda</span>
        </span>
        <span className="ml-1 text-xs px-2 py-0.5 rounded-full bg-[#6a9e6a]/10 text-[#6a9e6a] border border-[#6a9e6a]/25 font-mono">
          v1.0
        </span>

        <div className="ml-auto flex items-center gap-2">
          {/* History button */}
          <button
            onClick={() => setShowHistory(!showHistory)}
            className={`relative px-3 py-1.5 rounded-lg text-xs font-medium border transition-all
              ${dark ? 'border-[#2a4a2a] text-[#7a9a7a] hover:text-[#6a9e6a] hover:border-[#4a7e4a]'
                     : 'border-[#c8d9c4] text-[#7a9a7a] hover:text-[#4a7e4a] hover:border-[#6a9e6a]'}`}
          >
            🕐 Riwayat
            {history.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#6a9e6a] text-white text-[10px] flex items-center justify-center font-bold">
                {history.length}
              </span>
            )}
          </button>

          {/* Dark/light toggle */}
          <button
            onClick={() => setDark(!dark)}
            className={`w-9 h-9 rounded-lg border flex items-center justify-center text-base transition-all
              ${dark ? 'border-[#2a4a2a] hover:border-[#6a9e6a] text-yellow-400'
                     : 'border-[#c8d9c4] hover:border-[#6a9e6a] text-[#5a7a5a]'}`}
          >
            {dark ? '☀️' : '🌙'}
          </button>
        </div>
      </nav>

      {/* ── History Panel (slide in) ── */}
      {showHistory && (
        <HistoryPanel
          history={history}
          dark={dark}
          onSelect={handleSelectHistory}
          onClear={handleClearHistory}
          onClose={() => setShowHistory(false)}
        />
      )}

      <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">

        {/* ── Hero ── */}
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-bold tracking-tight">
            Identifikasi <span className="text-[#6a9e6a]">Serangga</span> dengan AI
          </h1>
          <p className={`${t.textMuted} text-sm max-w-md mx-auto`}>
            Upload foto serangga dan dapatkan identifikasi spesies beserta informasi mendalam dari Gemini AI.
          </p>
        </div>

        {/* ── Upload Card ── */}
        <div className={`${t.card} rounded-2xl p-6 shadow-md space-y-4 border`}>

          {/* Drop zone */}
          <div
            onClick={() => inputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            className={`
              relative flex flex-col items-center justify-center w-full h-64
              border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200
              ${isDragging ? t.dropActive : preview ? t.dropHasImg : t.dropIdle}
            `}
          >
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Preview" className="h-full w-full object-contain p-2 rounded-xl" />
            ) : (
              <div className="flex flex-col items-center gap-3 text-center px-4">
                <div className="w-14 h-14 rounded-full bg-[#6a9e6a]/10 border border-[#6a9e6a]/25 flex items-center justify-center text-2xl">
                  🐛
                </div>
                <div>
                  <p className={`text-sm ${t.textMuted}`}>
                    <span className="font-semibold text-[#6a9e6a]">Klik untuk upload</span> atau drag & drop
                  </p>
                  <p className={`text-xs ${t.textFaint} mt-1`}>PNG, JPG, JPEG — maks. 5MB</p>
                </div>
              </div>
            )}
            <input ref={inputRef} type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
          </div>

          {/* Tombol */}
          <div className="flex gap-3">
            <button
              onClick={analyzeImage}
              disabled={!image || loading}
              className={`flex-1 py-3 px-4 rounded-xl font-semibold text-sm transition-all duration-200
                bg-[#6a9e6a] hover:bg-[#5a8e5a] text-white shadow-sm
                ${t.btnDisabled} disabled:cursor-not-allowed
                flex items-center justify-center gap-2`}
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span className="animate-pulse">AI sedang berpikir...</span>
                </>
              ) : (
                <>🔍 Analisis Serangga</>
              )}
            </button>

            {(image || result) && (
              <button
                onClick={handleReset}
                className={`px-4 py-3 rounded-xl text-sm border transition-all
                  ${dark ? 'border-[#2a4a2a] text-[#7a9a7a] hover:border-red-800 hover:text-red-400'
                          : 'border-[#c8d9c4] text-[#7a9a7a] hover:border-red-300 hover:text-red-400'}`}
              >
                Reset
              </button>
            )}
          </div>

          {/* Loading state */}
          {loading && (
            <div className={`rounded-xl p-4 text-center border
              ${dark ? 'bg-[#1a2e1a] border-[#2a4a2a]' : 'bg-[#f0f7f0] border-[#b8d8b4]'}`}>
              <p className="text-sm text-[#6a9e6a] font-medium">🧠 Gemini sedang menganalisis...</p>
              <p className={`text-xs ${t.textFaint} mt-1`}>Proses ini membutuhkan beberapa detik</p>
            </div>
          )}
        </div>

        {/* ── Result ── */}
        {result && <ResultCard result={result} dark={dark} />}

      </div>

      {/* ── Footer ── */}
      <footer className={`text-center text-xs ${t.textFaint} pb-10 pt-4`}>
        LensArthropoda · Final Project Machine Learning Nurul Izzati
      </footer>

    </div>
  );
}