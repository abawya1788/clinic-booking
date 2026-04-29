import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Heart, Calendar, ArrowRight, User } from 'lucide-react';

export const BlogArticle: React.FC = () => {
  const { } = useParams<{ id: string }>();

  const article = {
    id: 1,
    title: 'أهمية الفحص الدوري للقلب والأوعية الدموية',
    date: '2025-01-15',
    category: 'صحة القلب',
    author: 'د. أحمد محمد',
    image: 'https://images.pexels.com/photos/7579831/pexels-photo-7579831.jpeg?auto=compress&cs=tinysrgb&w=1200',
    content: `
يعتبر القلب من أهم الأعضاء في جسم الإنسان، فهو المسؤول عن ضخ الدم المحمل بالأكسجين والمواد الغذائية إلى جميع أجزاء الجسم. ومع تزايد ضغوط الحياة العصرية وأنماط الحياة غير الصحية، أصبحت أمراض القلب والأوعية الدموية من أكثر الأمراض انتشاراً.

## لماذا الفحص الدوري مهم؟

الفحص الدوري للقلب يساعد في:
- الكشف المبكر عن أي مشاكل قلبية قبل تفاقمها
- مراقبة عوامل الخطر مثل ضغط الدم والكوليسترول
- تقييم فعالية العلاج للمرضى الذين يتلقون علاجاً
- الوقاية من النوبات القلبية والسكتات الدماغية

## من يحتاج للفحص الدوري؟

ينصح بإجراء فحوصات دورية للقلب في الحالات التالية:
- الأشخاص فوق سن 40 عاماً
- من لديهم تاريخ عائلي لأمراض القلب
- مرضى السكري وارتفاع ضغط الدم
- المدخنون
- الأشخاص الذين يعانون من السمنة

## أنواع الفحوصات القلبية

هناك عدة أنواع من الفحوصات يمكن إجراؤها:

1. **فحص ضغط الدم**: قياس منتظم لضغط الدم للتأكد من أنه ضمن المعدل الطبيعي
2. **تحليل الكوليسترول**: لقياس مستويات الكوليسترول في الدم
3. **تخطيط القلب (ECG)**: لتقييم النشاط الكهربائي للقلب
4. **إيكو القلب**: فحص بالموجات فوق الصوتية لتقييم بنية القلب ووظائفه
5. **اختبار الإجهاد**: لتقييم أداء القلب تحت الضغط

## نصائح للحفاظ على صحة القلب

بالإضافة للفحوصات الدورية، إليك بعض النصائح:
- ممارسة الرياضة بانتظام (30 دقيقة على الأقل يومياً)
- اتباع نظام غذائي صحي غني بالخضروات والفواكه
- الإقلاع عن التدخين
- الحد من تناول الملح والدهون المشبعة
- الحفاظ على وزن صحي
- إدارة التوتر والضغط النفسي
- النوم الكافي (7-8 ساعات يومياً)

## متى يجب استشارة الطبيب؟

يجب استشارة الطبيب فوراً في حالة ظهور الأعراض التالية:
- ألم أو ضيق في الصدر
- ضيق في التنفس
- خفقان غير طبيعي في القلب
- دوخة أو إغماء
- تورم في القدمين أو الساقين

الفحص الدوري للقلب ليس رفاهية، بل هو استثمار في صحتك المستقبلية. لا تنتظر حتى تظهر الأعراض، احجز فحصك الدوري اليوم!
    `,
  };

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
              <Link to="/blog" className="text-white/70 hover:text-white transition">المدونة</Link>
              <Link to="/contact" className="text-white/70 hover:text-white transition">اتصل بنا</Link>
            </div>
          </div>
        </div>
      </nav>

      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/blog" className="inline-flex items-center gap-2 text-[#00d2ff] hover:gap-3 transition-all mb-8">
            <ArrowRight size={18} className="rotate-180" />
            <span>العودة للمدونة</span>
          </Link>

          <div className="card overflow-hidden">
            <img
              src={article.image}
              alt={article.title}
              className="w-full h-96 object-cover"
            />

            <div className="p-8">
              <div className="flex items-center gap-4 mb-4">
                <span className="px-3 py-1 bg-[#00d2ff]/20 text-[#00d2ff] text-sm rounded-full font-semibold">
                  {article.category}
                </span>
                <div className="flex items-center gap-2 text-white/60 text-sm">
                  <Calendar size={16} />
                  <span>{new Date(article.date).toLocaleDateString('ar-EG')}</span>
                </div>
                <div className="flex items-center gap-2 text-white/60 text-sm">
                  <User size={16} />
                  <span>{article.author}</span>
                </div>
              </div>

              <h1 className="text-4xl font-bold text-white mb-6">{article.title}</h1>

              <div className="prose prose-invert max-w-none">
                <div className="text-white/80 leading-relaxed space-y-6 whitespace-pre-line">
                  {article.content}
                </div>
              </div>
            </div>
          </div>

          <div className="card p-8 mt-8">
            <h3 className="text-2xl font-bold text-white mb-4">هل كانت هذه المقالة مفيدة؟</h3>
            <p className="text-white/70 mb-6">شاركنا رأيك وساعدنا على تحسين المحتوى</p>
            <div className="flex gap-4">
              <button className="btn-primary">مفيدة جداً</button>
              <button className="px-6 py-3 bg-white/5 border border-white/10 rounded-lg text-white hover:bg-white/10 transition">
                يمكن تحسينها
              </button>
            </div>
          </div>
        </div>
      </section>

      <footer className="glass-effect border-t border-white/10 py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white/60">
          <p>&copy; 2025 طبيبك. جميع الحقوق محفوظة.</p>
        </div>
      </footer>
    </div>
  );
};
