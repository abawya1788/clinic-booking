import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Calendar, ArrowRight, BookOpen } from 'lucide-react';

export const Blog: React.FC = () => {
  const articles = [
    {
      id: 1,
      title: 'أهمية الفحص الدوري للقلب والأوعية الدموية',
      excerpt: 'تعرف على أهمية الفحص الدوري للقلب وكيف يمكن أن يساعد في الكشف المبكر عن الأمراض القلبية...',
      date: '2025-01-15',
      category: 'صحة القلب',
      image: 'https://images.pexels.com/photos/7579831/pexels-photo-7579831.jpeg?auto=compress&cs=tinysrgb&w=800',
    },
    {
      id: 2,
      title: 'نصائح للحفاظ على صحة الأسنان واللثة',
      excerpt: 'العناية بالأسنان لا تقتصر على التفريش اليومي فقط، تعرف على النصائح الكاملة للحفاظ على صحة فمك...',
      date: '2025-01-12',
      category: 'طب الأسنان',
      image: 'https://images.pexels.com/photos/6627374/pexels-photo-6627374.jpeg?auto=compress&cs=tinysrgb&w=800',
    },
    {
      id: 3,
      title: 'كيف تحمي نفسك من الأمراض الموسمية',
      excerpt: 'مع تغير الفصول تزداد فرص الإصابة بالأمراض الموسمية، إليك أهم طرق الوقاية والعلاج...',
      date: '2025-01-10',
      category: 'الصحة العامة',
      image: 'https://images.pexels.com/photos/3938022/pexels-photo-3938022.jpeg?auto=compress&cs=tinysrgb&w=800',
    },
    {
      id: 4,
      title: 'التغذية السليمة لمرضى السكري',
      excerpt: 'نظام غذائي متوازن هو المفتاح للسيطرة على مستوى السكر في الدم، تعرف على الأطعمة المناسبة...',
      date: '2025-01-08',
      category: 'التغذية',
      image: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=800',
    },
    {
      id: 5,
      title: 'أهمية النوم الصحي لصحة الجسم والعقل',
      excerpt: 'النوم الجيد ليس رفاهية بل ضرورة للحفاظ على صحة جيدة، اكتشف كيف يؤثر النوم على صحتك...',
      date: '2025-01-05',
      category: 'الصحة النفسية',
      image: 'https://images.pexels.com/photos/3771115/pexels-photo-3771115.jpeg?auto=compress&cs=tinysrgb&w=800',
    },
    {
      id: 6,
      title: 'التمارين الرياضية المناسبة لكبار السن',
      excerpt: 'الرياضة مهمة في كل الأعمار، تعرف على التمارين الآمنة والفعالة لكبار السن...',
      date: '2025-01-03',
      category: 'اللياقة البدنية',
      image: 'https://images.pexels.com/photos/4498362/pexels-photo-4498362.jpeg?auto=compress&cs=tinysrgb&w=800',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0e27] via-[#1a1f3a] to-[#0a0e27]" dir="rtl">
      <nav className="glass-effect border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2">
              <Heart className="text-[#00d2ff]" size={32} />
              <span className="text-2xl font-bold gradient-text">طبيبك</span>
            </Link>
            <div className="flex items-center gap-4">
              <Link to="/" className="text-white/70 hover:text-white transition">الرئيسية</Link>
              <Link to="/about" className="text-white/70 hover:text-white transition">من نحن</Link>
              <Link to="/contact" className="text-white/70 hover:text-white transition">اتصل بنا</Link>
            </div>
          </div>
        </div>
      </nav>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#00d2ff]/10 rounded-full text-[#00d2ff] mb-6">
              <BookOpen size={20} />
              <span className="text-sm font-semibold">المدونة</span>
            </div>
            <h1 className="text-5xl font-bold text-white mb-6">مقالات ونصائح صحية</h1>
            <p className="text-xl text-white/70 max-w-2xl mx-auto">
              اكتشف أحدث المقالات والنصائح الطبية من خبرائنا
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <div key={article.id} className="card overflow-hidden group hover:border-[#00d2ff]/50 transition">
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute top-4 right-4">
                    <span className="px-3 py-1 bg-[#00d2ff] text-white text-sm rounded-full font-semibold">
                      {article.category}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-2 text-white/60 text-sm mb-3">
                    <Calendar size={16} />
                    <span>{new Date(article.date).toLocaleDateString('ar-EG')}</span>
                  </div>

                  <h3 className="text-xl font-bold text-white mb-3 line-clamp-2">
                    {article.title}
                  </h3>

                  <p className="text-white/70 mb-4 line-clamp-3">
                    {article.excerpt}
                  </p>

                  <Link
                    to={`/blog/${article.id}`}
                    className="inline-flex items-center gap-2 text-[#00d2ff] hover:gap-3 transition-all"
                  >
                    <span>اقرأ المزيد</span>
                    <ArrowRight size={18} />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <button className="btn-primary">
              تحميل المزيد من المقالات
            </button>
          </div>
        </div>
      </section>

      <footer className="glass-effect border-t border-white/10 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white/60">
          <p>&copy; 2025 طبيبك. جميع الحقوق محفوظة.</p>
        </div>
      </footer>
    </div>
  );
};
