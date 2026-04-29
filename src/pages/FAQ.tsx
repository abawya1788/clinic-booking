import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ChevronDown, Search, HelpCircle } from 'lucide-react';

export const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const categories = [
    { id: 'all', label: 'الكل' },
    { id: 'general', label: 'عام' },
    { id: 'booking', label: 'الحجوزات' },
    { id: 'payment', label: 'الدفع' },
    { id: 'account', label: 'الحساب' },
    { id: 'clinics', label: 'العيادات' },
    { id: 'doctors', label: 'الأطباء' },
  ];

  const faqs = [
    {
      category: 'general',
      question: 'ما هي منصة طبيبك؟',
      answer: 'طبيبك هي منصة إلكترونية تربط المرضى بالأطباء والعيادات في مصر. توفر المنصة خدمة حجز المواعيد الطبية بشكل سهل وسريع، مع إمكانية الدفع الإلكتروني وإدارة السجلات الطبية.',
    },
    {
      category: 'general',
      question: 'كيف أبدأ استخدام المنصة؟',
      answer: 'يمكنك التسجيل بكل سهولة من خلال الضغط على زر "تسجيل" في الصفحة الرئيسية، ثم اختيار نوع حسابك (مريض، طبيب، أو عيادة)، وإدخال بياناتك الأساسية. بعد التسجيل يمكنك البدء في استخدام جميع خدمات المنصة.',
    },
    {
      category: 'general',
      question: 'هل المنصة مجانية؟',
      answer: 'التسجيل والاستخدام مجاني تماماً للمرضى. بالنسبة للأطباء والعيادات، هناك اشتراكات شهرية بأسعار مناسبة تتيح الوصول لجميع ميزات المنصة وإدارة الحجوزات بشكل احترافي.',
    },
    {
      category: 'booking',
      question: 'كيف أحجز موعد مع طبيب؟',
      answer: 'بعد تسجيل الدخول، اذهب إلى صفحة "البحث عن طبيب"، ثم اختر التخصص والمنطقة. ستظهر لك قائمة بالأطباء المتاحين. اختر الطبيب المناسب، ثم اضغط "احجز الآن" واختر الموعد المناسب من المواعيد المتاحة.',
    },
    {
      category: 'booking',
      question: 'متى يتم تأكيد الموعد؟',
      answer: 'يتم تأكيد الموعد فوراً بعد إتمام عملية الدفع. ستصلك رسالة تأكيد على البريد الإلكتروني والإشعارات داخل المنصة. كما يمكنك مراجعة مواعيدك من لوحة التحكم الخاصة بك.',
    },
    {
      category: 'booking',
      question: 'هل يمكن إلغاء أو تعديل الموعد؟',
      answer: 'نعم، يمكنك إلغاء أو تعديل الموعد قبل 24 ساعة من موعد الكشف بدون أي رسوم إضافية. في حالة الإلغاء المتأخر قد تطبق بعض الرسوم حسب سياسة العيادة.',
    },
    {
      category: 'booking',
      question: 'ماذا أفعل إذا تأخر الطبيب عن الموعد؟',
      answer: 'في حالة تأخر الطبيب أكثر من 15 دقيقة، يرجى التواصل مع العيادة مباشرة من خلال أرقام الاتصال الموجودة في صفحة الطبيب. يمكنك أيضاً إرسال شكوى من خلال نظام الدعم الفني وسنتابع الأمر معك.',
    },
    {
      category: 'payment',
      question: 'ما هي طرق الدفع المتاحة؟',
      answer: 'نوفر عدة طرق للدفع: التحويل البنكي على محفظة الطبيب، الدفع عند الكشف (نقداً)، أو الدفع الإلكتروني من خلال بوابات الدفع المعتمدة. يمكنك اختيار الطريقة الأنسب لك عند الحجز.',
    },
    {
      category: 'payment',
      question: 'هل بياناتي المالية آمنة؟',
      answer: 'نعم، جميع المعاملات المالية تتم عبر بوابات دفع آمنة ومعتمدة. لا نحتفظ ببيانات بطاقتك الائتمانية على خوادمنا، وجميع البيانات مشفرة بأحدث تقنيات التشفير.',
    },
    {
      category: 'payment',
      question: 'هل يمكن استرجاع المبلغ في حالة الإلغاء؟',
      answer: 'في حالة إلغاء الموعد قبل 24 ساعة، يتم استرجاع المبلغ كاملاً خلال 3-5 أيام عمل. الإلغاء المتأخر قد يخضع لرسوم حسب سياسة العيادة.',
    },
    {
      category: 'account',
      question: 'كيف أغير كلمة المرور الخاصة بي؟',
      answer: 'اذهب إلى الإعدادات من لوحة التحكم، ثم اختر "تغيير كلمة المرور". أدخل كلمة المرور الحالية ثم كلمة المرور الجديدة مرتين للتأكيد، ثم اضغط حفظ.',
    },
    {
      category: 'account',
      question: 'هل يمكن حذف حسابي؟',
      answer: 'نعم، يمكنك طلب حذف حسابك من خلال التواصل مع الدعم الفني. سيتم حذف جميع بياناتك خلال 30 يوماً وفقاً لسياسة الخصوصية. علماً بأن السجلات الطبية قد يتم الاحتفاظ بها لأغراض قانونية.',
    },
    {
      category: 'clinics',
      question: 'كيف تنضم عيادتي للمنصة؟',
      answer: 'سجل حساب جديد واختر "عيادة" كنوع الحساب. أدخل بيانات العيادة والمستندات المطلوبة (ترخيص العيادة، السجل التجاري). سيتم مراجعة طلبك خلال 24-48 ساعة وستحصل على إشعار بالموافقة.',
    },
    {
      category: 'clinics',
      question: 'ما هي تكلفة الاشتراك للعيادات؟',
      answer: 'نوفر باقات اشتراك مرنة تبدأ من 500 جنيه شهرياً للباقة الأساسية. تشمل الباقة إدارة غير محدودة للمواعيد، إضافة حتى 5 أطباء، ونظام إدارة متكامل. هناك باقات أعلى بميزات إضافية.',
    },
    {
      category: 'doctors',
      question: 'كيف ينضم الأطباء للمنصة؟',
      answer: 'يمكن للطبيب التسجيل مباشرة عن طريق اختيار "طبيب" عند التسجيل، أو من خلال دعوة من عيادة مسجلة بالفعل. يجب تقديم شهادة مزاولة المهنة وبطاقة نقابة الأطباء للموافقة.',
    },
    {
      category: 'doctors',
      question: 'هل يمكن للطبيب إدارة مواعيده بنفسه؟',
      answer: 'نعم، يحصل كل طبيب على لوحة تحكم خاصة لإدارة مواعيده، مراجعة حجوزات المرضى، إصدار الروشتات الإلكترونية، وإدارة سجلات المرضى بشكل آمن ومنظم.',
    },
  ];

  const filteredFaqs = faqs.filter((faq) => {
    const matchesCategory = activeCategory === 'all' || faq.category === activeCategory;
    const matchesSearch =
      searchQuery === '' ||
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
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
              <Link to="/about" className="text-white/70 hover:text-white transition">من نحن</Link>
              <Link to="/contact" className="text-white/70 hover:text-white transition">اتصل بنا</Link>
            </div>
          </div>
        </div>
      </nav>

      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#00d2ff]/10 rounded-full text-[#00d2ff] mb-6">
              <HelpCircle size={20} />
              <span className="text-sm font-semibold">الأسئلة الشائعة</span>
            </div>
            <h1 className="text-5xl font-bold text-white mb-6">كيف يمكننا مساعدتك؟</h1>
            <p className="text-xl text-white/70">ابحث عن إجابات لأسئلتك الشائعة</p>
          </div>

          <div className="mb-8">
            <div className="relative">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" size={20} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث في الأسئلة الشائعة..."
                className="w-full pr-12 pl-4 py-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:ring-2 focus:ring-[#00d2ff] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`px-4 py-2 rounded-lg transition ${
                  activeCategory === category.id
                    ? 'bg-gradient-to-r from-[#00d2ff] to-[#3a7bd5] text-white'
                    : 'bg-white/5 text-white/70 hover:bg-white/10'
                }`}
              >
                {category.label}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredFaqs.length === 0 ? (
              <div className="card p-12 text-center">
                <HelpCircle size={48} className="mx-auto mb-4 text-white/20" />
                <p className="text-white/60">لم يتم العثور على أسئلة مطابقة لبحثك</p>
              </div>
            ) : (
              filteredFaqs.map((faq, index) => (
                <div key={index} className="card overflow-hidden">
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full p-6 flex items-center justify-between text-right hover:bg-white/5 transition"
                  >
                    <span className="text-lg font-semibold text-white pr-2">{faq.question}</span>
                    <ChevronDown
                      className={`text-[#00d2ff] flex-shrink-0 transition-transform ${
                        openIndex === index ? 'rotate-180' : ''
                      }`}
                      size={24}
                    />
                  </button>
                  {openIndex === index && (
                    <div className="px-6 pb-6 text-white/70 leading-relaxed border-t border-white/10 pt-4">
                      {faq.answer}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="card p-8 mt-12 text-center">
            <h3 className="text-2xl font-bold text-white mb-4">لم تجد إجابة لسؤالك؟</h3>
            <p className="text-white/70 mb-6">تواصل معنا وسنكون سعداء بمساعدتك</p>
            <Link to="/contact" className="btn-primary inline-flex items-center gap-2">
              تواصل معنا
            </Link>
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
