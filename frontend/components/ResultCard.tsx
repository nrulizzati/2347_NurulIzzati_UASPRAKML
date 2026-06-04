import ReactMarkdown from 'react-markdown';
import { Bar, BarChart, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface Prediction {
  label: string;
  confidence: number;
}

interface ResultProps {
  result: {
    top_prediction: string;
    predictions: Prediction[];
    ai_insight: string;
  };
  dark: boolean;
}

export default function ResultCard({ result, dark }: ResultProps) {
  const topConf = result.predictions[0]?.confidence ?? 0;

  const confColor =
    topConf >= 75 ? 'bg-[#6a9e6a]' :
    topConf >= 50 ? 'bg-[#c9a84c]' :
    'bg-[#c97a6a]';

  const confText =
    topConf >= 75 ? 'text-[#4a7e4a]' :
    topConf >= 50 ? 'text-[#a07a2a]' :
    'text-[#a05a4a]';

  // Data untuk chart
  const chartData = result.predictions.map((p) => ({
    name: p.label.replace(/_/g, ' '),
    confidence: parseFloat(p.confidence.toFixed(1)),
  }));

  const cardBg    = dark ? 'bg-[#111a13] border-[#2a3f2a]' : 'bg-white border-[#c8d9c4]';
  const divider   = dark ? 'border-[#2a3f2a]'              : 'border-[#deeada]';
  const labelText = dark ? 'text-[#d4e8d0]'                : 'text-[#1e2e1e]';
  const badgeBg   = dark ? 'bg-[#1a2e1a] text-[#8ab88a] border-[#2a4a2a]'
                         : 'bg-[#f4f7f4] text-[#7a9a7a] border-[#c8d9c4]';
  const insightBg = dark ? 'bg-[#0e1510] border-[#2a3f2a] text-[#b4d4b0]'
                         : 'bg-[#f8faf7] border-[#deeada] text-[#3d533d]';
  const trackBg   = dark ? 'bg-[#1a2e1a]' : 'bg-[#e8f0e6]';

  return (
    <div className={`${cardBg} border rounded-2xl p-8 shadow-md
      animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6`}>

      {/* ── Prediksi Utama ── */}
      <div className={`pb-6 border-b ${divider} space-y-3`}>
        <p className="text-xs font-bold tracking-widest text-[#6a9e6a] uppercase">
          Hasil Prediksi Utama
        </p>
        <h2 className={`text-3xl font-bold ${labelText} capitalize`}>
          {result.top_prediction.replace(/_/g, ' ')}
        </h2>

        {/* Confidence bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-[#7a9a7a]">
            <span>Confidence</span>
            <span className={`font-mono font-semibold ${confText}`}>
              {topConf.toFixed(1)}%
            </span>
          </div>
          <div className={`h-2 rounded-full ${trackBg}`}>
            <div
              className={`h-full rounded-full transition-all duration-700 ${confColor}`}
              style={{ width: `${Math.min(topConf, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* ── Visualisasi Bar Chart ── */}
      <div className="space-y-2">
        <p className="text-xs font-bold tracking-widest text-[#9ab89a] uppercase">
          📊 Visualisasi Top-{result.predictions.length} Kandidat
        </p>
        <div className="flex flex-wrap gap-2 mb-3">
          {result.predictions.map((p, idx) => (
            <span
              key={idx}
              className={`px-3 py-1 rounded-full text-xs font-mono border transition-all
                ${idx === 0
                  ? 'bg-[#6a9e6a]/10 text-[#4a7e4a] border-[#6a9e6a]/30 font-semibold'
                  : badgeBg
                }`}
            >
              {idx === 0 ? '⭐ ' : ''}{p.label.replace(/_/g, ' ')}: {p.confidence.toFixed(1)}%
            </span>
          ))}
        </div>

        {/* Recharts Bar Chart */}
        <div className={`rounded-xl p-4 border ${dark ? 'bg-[#0e1510] border-[#2a3f2a]' : 'bg-[#f8faf7] border-[#deeada]'}`}>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 24, top: 4, bottom: 4 }}>
              <XAxis
                type="number"
                domain={[0, 100]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fontSize: 10, fill: dark ? '#7a9a7a' : '#8aaa8a' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={130}
                tick={{ fontSize: 10, fill: dark ? '#b4d4b0' : '#4a6a4a' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(v: any) => [`${v}%`, 'Confidence']}
                contentStyle={{
                  background: dark ? '#111a13' : '#fff',
                  border: `1px solid ${dark ? '#2a3f2a' : '#c8d9c4'}`,
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: dark ? '#d4e8d0' : '#2d3b2d',
                }}
              />
              <Bar dataKey="confidence" radius={[0, 6, 6, 0]}>
                {chartData.map((_, idx) => (
                  <Cell
                    key={idx}
                    fill={idx === 0 ? '#6a9e6a' : dark ? '#2a4a2a' : '#c8d9c4'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── AI Insight ── */}
      <div className="space-y-3">
        <p className="text-xs font-bold tracking-widest text-[#9ab89a] uppercase flex items-center gap-2">
          <span className="text-base">🤖</span> Informasi Spesies (Gemini AI)
        </p>
        <div className={`prose prose-sm max-w-none leading-relaxed rounded-xl p-5 border ${insightBg}
          prose-headings:text-[#6a9e6a] prose-headings:font-semibold
          prose-strong:font-bold prose-li:marker:text-[#6a9e6a]`}>
          <ReactMarkdown>
            {result.ai_insight}
          </ReactMarkdown>
        </div>
      </div>

    </div>
  );
}