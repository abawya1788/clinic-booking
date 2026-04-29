import React, { useState } from 'react';
import { DoctorLayout } from '../../components/DoctorLayout';
import {
  Search, AlertCircle, RefreshCw, Info, Sparkles, Brain, Copy, Check
} from 'lucide-react';
import { searchMedicalCondition, getTreatmentSuggestion } from '../../services/aiService';

const QUICK_CONDITIONS = [
  'ارتفاع ضغط الدم',
  'السكري النوع 2',
  'آلام المفاصل',
  'الصداع النصفي',
  'الربو',
  'قصور الغدة الدرقية',
  'التهاب المعدة',
  'فقر الدم',
];

function formatAIText(text: string) {
  const lines = text.split('\n');
  return lines.map((line, i) => {
    const boldLine = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    const isHeader = line.startsWith('##') || line.match(/^\d+\.\s+\*\*/);
    if (isHeader) {
      return (
        <div
          key={i}
          className="font-bold text-gray-800 mt-3 mb-1 text-sm"
          dangerouslySetInnerHTML={{ __html: boldLine.replace(/^#+\s*/, '') }}
        />
      );
    }
    if (line.startsWith('- ') || line.startsWith('• ')) {
      return (
        <div key={i} className="flex gap-2 text-sm text-gray-700 mb-0.5">
          <span className="text-blue-400 flex-shrink-0 mt-0.5">•</span>
          <span dangerouslySetInnerHTML={{ __html: boldLine.replace(/^[-•]\s*/, '') }} />
        </div>
      );
    }
    if (line.trim() === '') return <div key={i} className="h-2" />;
    return (
      <div
        key={i}
        className="text-sm text-gray-700 mb-0.5 leading-relaxed"
        dangerouslySetInnerHTML={{ __html: boldLine }}
      />
    );
  });
}

export const TreatmentAssistant: React.FC = () => {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'search' | 'treatment'>('search');
  const [result, setResult] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [patientInfo, setPatientInfo] = useState('');

  const search = async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setSearching(true);
    setResult(null);
    setError(null);

    let res;
    if (mode === 'search') {
      res = await searchMedicalCondition(trimmed);
    } else {
      res = await getTreatmentSuggestion(trimmed, patientInfo || undefined);
    }

    if (res.success && res.message) {
      setResult(res.message);
    } else {
      setError(res.error || 'حدث خطأ غير متوقع');
    }
    setSearching(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') search(query);
  };

  const copyResult = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <DoctorLayout>
      <div className="space-y-6 max-w-4xl mx-auto" dir="rtl">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-1 flex items-center gap-2">
              <Brain size={24} className="text-blue-500" />
              مساعد البحث العلاجي
            </h2>
            <p className="text-gray-500 text-sm">مدعوم بالذكاء الاصطناعي - Mistral Saba</p>
          </div>
          <span className="flex items-center gap-1.5 text-xs font-medium bg-blue-50 text-blue-600 px-3 py-1.5 rounded-full border border-blue-100">
            <Sparkles size={12} />
            AI Powered
          </span>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="flex gap-2 mb-5">
            <button
              onClick={() => { setMode('search'); setResult(null); setError(null); }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${mode === 'search' ? 'bg-blue-600 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              البحث عن حالة طبية
            </button>
            <button
              onClick={() => { setMode('treatment'); setResult(null); setError(null); }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${mode === 'treatment' ? 'bg-blue-600 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              اقتراح خطة علاجية
            </button>
          </div>

          <div className="flex gap-3 mb-4">
            <div className="relative flex-1">
              <Search size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={mode === 'search' ? 'اكتب اسم الحالة أو التشخيص...' : 'اكتب التشخيص لاقتراح خطة علاجية...'}
                className="w-full pr-12 pl-4 py-3 border border-gray-200 rounded-xl text-gray-800 text-sm placeholder:text-gray-400 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <button
              onClick={() => search(query)}
              disabled={searching || !query.trim()}
              className="flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {searching ? <RefreshCw size={16} className="animate-spin" /> : <Brain size={16} />}
              {searching ? 'جاري البحث...' : 'بحث بـ AI'}
            </button>
          </div>

          {mode === 'treatment' && (
            <div className="mb-4">
              <label className="block text-xs text-gray-500 mb-1.5">معلومات المريض (اختياري)</label>
              <textarea
                value={patientInfo}
                onChange={e => setPatientInfo(e.target.value)}
                placeholder="العمر، الجنس، الأمراض المزمنة، الأدوية الحالية، الحساسية..."
                rows={2}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-gray-800 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-100 resize-none"
              />
            </div>
          )}

          <div className="flex gap-2 flex-wrap">
            <span className="text-xs text-gray-400 mt-1">بحث سريع:</span>
            {QUICK_CONDITIONS.map(c => (
              <button
                key={c}
                onClick={() => { setQuery(c); search(c); }}
                className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-medium hover:bg-blue-100 transition"
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {searching && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Brain size={32} className="text-blue-400 animate-pulse" />
            </div>
            <p className="text-gray-500 font-medium">الذكاء الاصطناعي يحلل الحالة...</p>
            <p className="text-gray-400 text-sm mt-1">يستخدم Mistral Saba للحصول على أفضل النتائج</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-5 flex items-start gap-3">
            <AlertCircle size={20} className="text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-red-700 font-medium text-sm">حدث خطأ</p>
              <p className="text-red-500 text-sm mt-1">{error}</p>
            </div>
          </div>
        )}

        {result && !searching && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-blue-50 to-white">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Sparkles size={16} className="text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">
                    {mode === 'search' ? `نتائج البحث: ${query}` : `الخطة العلاجية: ${query}`}
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">مولّد بواسطة Mistral Saba AI</p>
                </div>
              </div>
              <button
                onClick={copyResult}
                className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
              >
                {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                {copied ? 'تم النسخ' : 'نسخ'}
              </button>
            </div>
            <div className="p-5 leading-relaxed">
              {formatAIText(result)}
            </div>
          </div>
        )}

        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex items-start gap-3">
          <Info size={16} className="text-blue-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-blue-600 leading-relaxed">
            هذا المساعد يوفر معلومات استرشادية مدعومة بالذكاء الاصطناعي. القرار الطبي النهائي يعتمد على التقدير السريري للطبيب وحالة المريض الكاملة. يُنصح دائماً بمراجعة الإرشادات الطبية الحديثة.
          </p>
        </div>
      </div>
    </DoctorLayout>
  );
};
