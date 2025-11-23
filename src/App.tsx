import React, { useState } from 'react';
import { 
  Search, 
  TrendingUp, 
  BarChart3, 
  ExternalLink, 
  Copy, 
  Loader2, 
  AlertCircle,
  ShoppingBag,
  Target
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

// Sadece analiz fonksiyonunu çağırıyoruz.
// Tip tanımını aşağıda kendimiz yapacağız ki "Export not found" hatası vermesin.
import { analyzeKeyword } from './geminiService';

// --- TİP TANIMI (Bu dosyaya özel) ---
export type KeywordAnalysisResult = {
  score: number;
  searchVolumeLabel: string;
  competitionLabel: string;
  trendData: { label: string; value: number }[];
  relatedKeywords: {
    keyword: string;
    searchVolume: number;
    ctr: number;
    cpc: number;
    competitionLabel: string;
  }[];
  marketLeaders: {
    title: string;
    price: number | null;
    currency: string | null;
    url: string;
  }[];
  generatedTitles: string[];
  sources: string[];
};
// ------------------------------------

// Basit Kart Bileşeni
const Card = ({ children, className = "" }: any) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden ${className}`}>
    {children}
  </div>
);

// Etiket (Badge) Bileşeni
const Badge = ({ label }: { label: string }) => {
  const isHigh = label.toLowerCase().includes('high');
  const isLow = label.toLowerCase().includes('low');
  const color = isHigh ? 'bg-rose-100 text-rose-700' : isLow ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700';
  
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-bold ${color}`}>
      {label}
    </span>
  );
};

export default function App() {
  const [keyword, setKeyword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<KeywordAnalysisResult | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) return;

    setIsLoading(true);
    setError(null);
    setData(null); 

    try {
      // TypeScript'e bu verinin bizim tipimize uyduğunu söylüyoruz (as KeywordAnalysisResult)
      const result = await analyzeKeyword(keyword) as KeywordAnalysisResult;
      setData(result);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Analiz sırasında bir hata oluştu. API anahtarını kontrol edin.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-10">
      
      {/* Üst Bar (Header) */}
      <header className="bg-slate-950 text-slate-50 px-6 py-4 shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center shadow-orange-500/50 shadow-lg">
              <ShoppingBag className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">EtsyRanker <span className="text-orange-400 font-light">AI</span></h1>
          </div>
          <div className="text-xs text-slate-400 hidden sm:block">
            Powered by Google Gemini
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 gap-6 flex flex-col">
        
        {/* Arama Alanı */}
        <section className="flex flex-col items-center text-center mb-4">
          <h2 className="text-3xl font-bold text-slate-800 mb-2">Etsy Anahtar Kelime Analizi</h2>
          <p className="text-slate-500 mb-6">Yapay zeka destekli, kanıta dayalı pazar araştırması.</p>
          
          <form onSubmit={handleSearch} className="w-full max-w-2xl relative">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Örn: 'boho wall art', 'leather wallet'..."
              className="w-full pl-5 pr-14 py-4 rounded-xl border border-slate-300 shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none text-lg transition-all"
              disabled={isLoading}
            />
            <button 
              type="submit"
              disabled={isLoading}
              className="absolute right-2 top-2 bottom-2 bg-orange-600 hover:bg-orange-700 text-white px-4 rounded-lg transition-colors flex items-center justify-center disabled:opacity-70"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
            </button>
          </form>
          
          {error && (
            <div className="mt-4 p-4 bg-red-50 text-red-600 rounded-lg border border-red-100 flex items-center gap-2 animate-pulse">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          )}
        </section>

        {/* Yükleniyor İskeleti (Skeleton) */}
        {isLoading && !data && (
          <div className="animate-pulse space-y-6">
            <div className="h-32 bg-slate-200 rounded-xl w-full"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="h-64 bg-slate-200 rounded-xl"></div>
               <div className="h-64 bg-slate-200 rounded-xl"></div>
            </div>
          </div>
        )}

        {/* Sonuç Verileri */}
        {data && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* SOL KOLON (Ana Veriler) */}
            <div className="lg:col-span-9 space-y-6">
              
              {/* Puan Kartları */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                <Card className="p-5 border-l-4 border-l-orange-500">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-slate-500 text-sm font-medium">Fırsat Skoru</span>
                    <Target className="w-5 h-5 text-orange-500" />
                  </div>
                  <div className="text-3xl font-bold text-slate-800">{data.score}<span className="text-base text-slate-400 font-normal">/100</span></div>
                </Card>
                
                <Card className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-slate-500 text-sm font-medium">Hacim</span>
                    <BarChart3 className="w-5 h-5 text-slate-400" />
                  </div>
                  <div className="text-2xl font-bold text-slate-800">{data.searchVolumeLabel}</div>
                  <Badge label={data.searchVolumeLabel} />
                </Card>

                <Card className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-slate-500 text-sm font-medium">Rekabet</span>
                    <TrendingUp className="w-5 h-5 text-slate-400" />
                  </div>
                  <div className="text-2xl font-bold text-slate-800">{data.competitionLabel}</div>
                  <Badge label={data.competitionLabel} />
                </Card>

                 <Card className="p-5 bg-orange-50 border-orange-100">
                   <div className="flex items-center justify-between mb-2">
                    <span className="text-orange-800 text-sm font-medium">Trend</span>
                  </div>
                  <div className="text-xl font-bold text-orange-700">
                    {data.trendData && data.trendData.length > 0 ? "Analiz Edildi" : "Veri Yok"}
                  </div>
                </Card>
              </div>

              {/* Trend Grafiği */}
              <Card className="p-6">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-orange-500" />
                  Trend & Mevsimsellik
                </h3>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.trendData}>
                      <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f97316" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                      <Tooltip 
                        contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                      />
                      <Area type="monotone" dataKey="value" stroke="#f97316" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {/* Başlık ve Rakip Listeleri */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="p-0 flex flex-col h-full">
                  <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                     <h3 className="font-bold text-slate-800">AI Önerilen Başlıklar</h3>
                  </div>
                  <div className="p-4 space-y-3 flex-1">
                    {data.generatedTitles.map((title, i) => (
                      <div key={i} className="group flex items-start gap-3 p-3 rounded-lg hover:bg-orange-50 border border-transparent hover:border-orange-100 transition-all">
                        <div className="flex-1 text-sm text-slate-700 font-medium leading-snug">{title}</div>
                        <button 
                          onClick={() => navigator.clipboard.writeText(title)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-orange-600 transition-opacity"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="p-0 flex flex-col h-full">
                  <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                     <h3 className="font-bold text-slate-800">En İyi Rakipler</h3>
                  </div>
                  <div className="p-4 space-y-3 flex-1">
                    {data.marketLeaders.map((item, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 bg-white border border-slate-100 rounded-lg shadow-sm">
                        <div className="flex-1">
                          <div className="text-sm text-slate-800 font-medium line-clamp-2 mb-1">{item.title}</div>
                          {item.price && (
                            <span className="inline-block px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded font-bold">
                              {item.price} {item.currency || 'USD'}
                            </span>
                          )}
                        </div>
                        <a href={item.url} target="_blank" rel="noreferrer" className="p-2 text-slate-400 hover:text-orange-600">
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>

               {/* Tablo */}
               <Card className="overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                  <h3 className="font-bold text-slate-800">İlgili Anahtar Kelimeler</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-3">Anahtar Kelime</th>
                        <th className="px-6 py-3">Hacim</th>
                        <th className="px-6 py-3">CPC</th>
                        <th className="px-6 py-3">Rekabet</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.relatedKeywords.map((kw, i) => (
                        <tr key={i} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-6 py-3 font-medium text-slate-700">{kw.keyword}</td>
                          <td className="px-6 py-3 text-slate-600">{kw.searchVolume}</td>
                          <td className="px-6 py-3 text-slate-600">{kw.cpc.toFixed(2)}</td>
                          <td className="px-6 py-3"><Badge label={kw.competitionLabel} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>

            </div>

            {/* SAĞ KOLON (Kaynaklar) */}
            <div className="lg:col-span-3 space-y-6">
               <div className="bg-slate-900 text-slate-300 rounded-xl p-6 shadow-lg">
                 <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                   <Search className="w-4 h-4 text-orange-400" />
                   Kaynaklar
                 </h3>
                 <div className="space-y-3">
                   {data.sources.map((url, i) => (
                     <a key={i} href={url} target="_blank" rel="noreferrer" className="block text-xs p-2 bg-slate-800 hover:bg-slate-700 rounded border border-slate-700 truncate">
                       {url.replace('https://www.etsy.com', '')}
                     </a>
                   ))}
                 </div>
               </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}