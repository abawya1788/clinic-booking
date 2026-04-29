import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Search, ArrowRight } from 'lucide-react';

export const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0e27] via-[#1a1f3a] to-[#0a0e27] flex items-center justify-center px-4" dir="rtl">
      <div className="max-w-2xl w-full text-center">
        <div className="mb-8">
          <div className="relative inline-block">
            <div className="text-[200px] font-bold gradient-text leading-none animate-pulse">
              404
            </div>
            <div className="absolute inset-0 blur-3xl bg-gradient-to-r from-[#00d2ff] to-[#3a7bd5] opacity-20 -z-10"></div>
          </div>
        </div>

        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
          عذراً، الصفحة غير موجودة!
        </h1>

        <p className="text-xl text-white/70 mb-8">
          يبدو أن الصفحة التي تبحث عنها قد تم نقلها أو حذفها أو ربما لم تكن موجودة أصلاً
        </p>

        <div className="card p-8 mb-8">
          <h3 className="text-xl font-bold text-white mb-4">ماذا تريد أن تفعل؟</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <Link
              to="/"
              className="flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-[#00d2ff] to-[#3a7bd5] rounded-xl text-white font-semibold hover:scale-105 transition-transform"
            >
              <Home size={24} />
              <span>العودة للرئيسية</span>
            </Link>

            <Link
              to="/search"
              className="flex items-center justify-center gap-3 px-6 py-4 bg-white/5 border border-white/10 rounded-xl text-white font-semibold hover:bg-white/10 transition"
            >
              <Search size={24} />
              <span>البحث عن طبيب</span>
            </Link>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-white/60">أو يمكنك زيارة:</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/about" className="text-[#00d2ff] hover:underline flex items-center gap-1">
              من نحن
              <ArrowRight size={16} />
            </Link>
            <Link to="/faq" className="text-[#00d2ff] hover:underline flex items-center gap-1">
              الأسئلة الشائعة
              <ArrowRight size={16} />
            </Link>
            <Link to="/contact" className="text-[#00d2ff] hover:underline flex items-center gap-1">
              اتصل بنا
              <ArrowRight size={16} />
            </Link>
            <Link to="/blog" className="text-[#00d2ff] hover:underline flex items-center gap-1">
              المدونة
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        <div className="mt-12 card p-6 bg-white/5">
          <p className="text-white/60 text-sm">
            إذا كنت تعتقد أن هذا خطأ، يرجى{' '}
            <Link to="/contact" className="text-[#00d2ff] hover:underline">
              التواصل معنا
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
