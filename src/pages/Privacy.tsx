import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Shield, Lock, Eye, FileText, Cookie } from 'lucide-react';

export const Privacy: React.FC = () => {
  const sections = [
    {
      icon: FileText,
      title: 'جمع البيانات',
      content: `نقوم بجمع البيانات الشخصية التالية عند تسجيلك في المنصة:

- المعلومات الأساسية: الاسم، تاريخ الميلاد، الجنس، رقم الهاتف، البريد الإلكتروني
- معلومات الحساب: اسم المستخدم، كلمة المرور المشفرة
- البيانات الطبية: السجل الطبي، الأدوية، الحساسيات، التاريخ المرضي (للمرضى فقط)
- المعلومات المهنية: رقم الترخيص، التخصص، الشهادات (للأطباء والعيادات)
- معلومات المعاملات: تفاصيل الحجوزات والمدفوعات
- البيانات التقنية: عنوان IP، نوع المتصفح، نظام التشغيل، تاريخ ووقت الزيارة

يتم جمع هذه البيانات بموافقتك الصريحة وتستخدم فقط للأغراض المحددة في هذه السياسة.`,
    },
    {
      icon: Eye,
      title: 'استخدام البيانات',
      content: `نستخدم بياناتك الشخصية للأغراض التالية:

- توفير وتحسين خدمات المنصة وتجربة المستخدم
- تسهيل عملية حجز المواعيد وإدارتها
- التواصل معك بخصوص مواعيدك وتذكيرك بها
- معالجة المدفوعات والمعاملات المالية
- تقديم الدعم الفني والرد على استفساراتك
- إرسال تحديثات وعروض خاصة (يمكنك إلغاء الاشتراك في أي وقت)
- تحسين أمان المنصة والكشف عن الاحتيال
- الامتثال للمتطلبات القانونية والتنظيمية
- إجراء أبحاث وتحليلات إحصائية (بيانات مجهولة الهوية)

لن نستخدم بياناتك لأي غرض آخر دون الحصول على موافقتك المسبقة.`,
    },
    {
      icon: Lock,
      title: 'حماية البيانات',
      content: `نتخذ إجراءات أمنية صارمة لحماية بياناتك:

- تشفير جميع البيانات الحساسة باستخدام بروتوكولات SSL/TLS
- تخزين كلمات المرور بعد تشفيرها بخوارزميات أمان متقدمة
- استخدام جدران حماية (Firewalls) وأنظمة كشف التسلل
- تقييد الوصول إلى البيانات الشخصية للموظفين المصرح لهم فقط
- إجراء نسخ احتياطية دورية للبيانات
- مراجعة أمنية دورية للنظام والتحديث المستمر
- الامتثال لمعايير حماية البيانات الدولية
- خوادم آمنة معتمدة في مراكز بيانات موثوقة

على الرغم من كل الإجراءات الأمنية، لا يمكن ضمان أمان 100% للبيانات المنقولة عبر الإنترنت. نشجعك على اتخاذ احتياطاتك الخاصة مثل استخدام كلمات مرور قوية.`,
    },
    {
      icon: Shield,
      title: 'حقوق المستخدم',
      content: `لديك الحقوق التالية فيما يتعلقببياناتك الشخصية:

- الحق في الوصول: يمكنك طلب نسخة من جميع بياناتك المخزنة
- الحق في التصحيح: تحديث أو تصحيح أي معلومات غير دقيقة
- الحق في الحذف: طلب حذف بياناتك نهائياً (مع مراعاة الالتزامات القانونية)
- الحق في تقييد المعالجة: طلب تقييد استخدام بياناتك في حالات معينة
- الحق في نقل البيانات: الحصول على بياناتك بصيغة قابلة للنقل
- الحق في الاعتراض: رفض معالجة بياناتك لأغراض تسويقية
- الحق في سحب الموافقة: إلغاء موافقتك على معالجة البيانات في أي وقت

لممارسة أي من هذه الحقوق، يرجى التواصل معنا عبر البريد الإلكتروني أو نموذج الاتصال. سنرد على طلبك خلال 30 يوماً.`,
    },
    {
      icon: Cookie,
      title: 'ملفات تعريف الارتباط (Cookies)',
      content: `نستخدم ملفات تعريف الارتباط لتحسين تجربتك على المنصة:

أنواع ملفات تعريف الارتباط المستخدمة:

- ملفات تعريف ضرورية: لتشغيل المنصة بشكل صحيح (تسجيل الدخول، الأمان)
- ملفات تعريف الأداء: لفهم كيفية استخدام الزوار للمنصة وتحسينها
- ملفات تعريف وظيفية: لتذكر تفضيلاتك (اللغة، الإعدادات)
- ملفات تعريف تسويقية: لعرض إعلانات مخصصة (بموافقتك فقط)

يمكنك التحكم في ملفات تعريف الارتباط من خلال إعدادات المتصفح. ومع ذلك، قد يؤثر تعطيل بعض الملفات على وظائف المنصة.

نستخدم أيضاً أدوات تحليلية من جهات خارجية (مثل Google Analytics) لفهم سلوك المستخدمين. هذه الأدوات قد تستخدم ملفات تعريف الارتباط الخاصة بها وفقاً لسياساتها.`,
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
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#00d2ff]/10 rounded-full text-[#00d2ff] mb-6">
              <Shield size={20} />
              <span className="text-sm font-semibold">سياسة الخصوصية</span>
            </div>
            <h1 className="text-5xl font-bold text-white mb-6">سياسة الخصوصية</h1>
            <p className="text-xl text-white/70">
              آخر تحديث: يناير 2025
            </p>
          </div>

          <div className="card p-8 mb-8">
            <p className="text-white/70 leading-relaxed mb-4">
              نحن في منصة طبيبك نلتزم بحماية خصوصيتك وأمان بياناتك الشخصية. توضح سياسة الخصوصية هذه
              كيفية جمع واستخدام وحماية ومشاركة المعلومات التي تقدمها عند استخدام منصتنا.
            </p>
            <p className="text-white/70 leading-relaxed">
              باستخدامك لمنصة طبيبك، فإنك توافق على جمع واستخدام المعلومات وفقاً لهذه السياسة.
              إذا كنت لا توافق على أي جزء من هذه السياسة، يرجى عدم استخدام خدماتنا.
            </p>
          </div>

          <div className="space-y-6">
            {sections.map((section, index) => (
              <div key={index} className="card p-8">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-[#00d2ff] to-[#3a7bd5] rounded-xl flex items-center justify-center flex-shrink-0">
                    <section.icon size={24} className="text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-white">{section.title}</h2>
                </div>
                <div className="text-white/70 leading-relaxed whitespace-pre-line">
                  {section.content}
                </div>
              </div>
            ))}
          </div>

          <div className="card p-8 mt-8">
            <h2 className="text-2xl font-bold text-white mb-4">مشاركة البيانات مع أطراف ثالثة</h2>
            <p className="text-white/70 leading-relaxed mb-4">
              لا نبيع أو نؤجر بياناتك الشخصية لأطراف ثالثة. قد نشارك بياناتك في الحالات التالية فقط:
            </p>
            <ul className="list-disc list-inside space-y-2 text-white/70 mr-4">
              <li>مع الأطباء والعيادات لتسهيل حجوزاتك الطبية</li>
              <li>مع مزودي خدمات الدفع لمعالجة المعاملات المالية</li>
              <li>مع مزودي الخدمات التقنية الذين يساعدوننا في تشغيل المنصة</li>
              <li>عندما يتطلب القانون ذلك أو للامتثال للإجراءات القانونية</li>
              <li>لحماية حقوقنا أو ممتلكاتنا أو سلامة مستخدمينا</li>
            </ul>
            <p className="text-white/70 leading-relaxed mt-4">
              جميع الأطراف الثالثة التي نشارك معها بياناتك ملزمة بحمايتها وفقاً لمعايير عالية ولا يمكنها
              استخدامها لأغراض أخرى.
            </p>
          </div>

          <div className="card p-8 mt-8">
            <h2 className="text-2xl font-bold text-white mb-4">الاحتفاظ بالبيانات</h2>
            <p className="text-white/70 leading-relaxed">
              نحتفظببياناتك الشخصية طالما كان حسابك نشطاً أو حسب الحاجة لتقديم خدماتنا. بعد حذف حسابك،
              سنحتفظ ببعض البيانات للمدة المطلوبة قانونياً أو لأغراض المحاسبة والتدقيق. يتم حذف
              البيانات الطبية الحساسة وفقاً للمعايير الطبية والقانونية المعمول بها في مصر.
            </p>
          </div>

          <div className="card p-8 mt-8">
            <h2 className="text-2xl font-bold text-white mb-4">خصوصية الأطفال</h2>
            <p className="text-white/70 leading-relaxed">
              منصتنا غير موجهة للأطفال دون سن 16 عاماً. لا نجمع عن قصد معلومات شخصية من الأطفال.
              إذا كنت والداً أو وصياً واكتشفت أن طفلك قدم لنا معلومات شخصية، يرجى الاتصال بنا وسنتخذ
              الإجراءات اللازمة لحذف هذه المعلومات.
            </p>
          </div>

          <div className="card p-8 mt-8">
            <h2 className="text-2xl font-bold text-white mb-4">التغييرات على سياسة الخصوصية</h2>
            <p className="text-white/70 leading-relaxed">
              قد نقوم بتحديث سياسة الخصوصية من وقت لآخر. سنخطرك بأي تغييرات جوهرية عبر البريد
              الإلكتروني أو من خلال إشعار على المنصة. يُنصح بمراجعة هذه السياسة بشكل دوري للبقاء على
              اطلاع بكيفية حماية معلوماتك.
            </p>
          </div>

          <div className="card p-8 mt-8 bg-gradient-to-r from-[#00d2ff]/10 to-[#3a7bd5]/10 border-[#00d2ff]/30">
            <h2 className="text-2xl font-bold text-white mb-4">تواصل معنا</h2>
            <p className="text-white/70 leading-relaxed mb-4">
              إذا كان لديك أي أسئلة أو استفسارات بخصوص سياسة الخصوصية أو ممارسات حماية البيانات لدينا،
              يرجى التواصل معنا:
            </p>
            <div className="space-y-2 text-white/70">
              <p>البريد الإلكتروني: privacy@tabeebak.com</p>
              <p>الهاتف: 0123456789</p>
              <p>العنوان: القاهرة، مصر</p>
            </div>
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
