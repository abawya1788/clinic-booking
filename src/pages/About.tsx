import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Users, Building2, Award, Target, Eye, TrendingUp, CheckCircle } from 'lucide-react';

export const About: React.FC = () => {
  const stats = [
    { icon: Users, label: 'مستخدم نشط', value: '10,000+' },
    { icon: Building2, label: 'عيادة', value: '500+' },
    { icon: Users, label: 'طبيب', value: '2,000+' },
    { icon: CheckCircle, label: 'حجز مكتمل', value: '50,000+' },
  ];

  const values = [
    {
      icon: Heart,
      title: 'الرعاية الصحية أولاً',
      description: 'نؤمن بأن الوصول للرعاية الصحية حق للجميع ونسعى لتسهيل هذا الوصول',
    },
    {
      icon: Target,
      title: 'الدقة والاحترافية',
      description: 'نحرص على تقديم خدمة متميزة بأعلى معايير الجودة والاحترافية',
    },
    {
      icon: Users,
      title: 'تجربة مستخدم سلسة',
      description: 'نصمم منصتنا لتكون سهلة الاستخدام وفعالة لجميع المستخدمين',
    },
    {
      icon: Award,
      title: 'الموثوقية',
      description: 'نعمل مع أفضل الأطباء والعيادات المعتمدة لضمان جودة الخدمة',
    },
  ];

  const partners = [
    'وزارة الصحة المصرية',
    'نقابة الأطباء',
    'اتحاد المستشفيات الخاصة',
    'الهيئة العامة للتأمين الصحي',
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
              <Link to="/about" className="text-white font-semibold">من نحن</Link>
              <Link to="/contact" className="text-white/70 hover:text-white transition">اتصل بنا</Link>
            </div>
          </div>
        </div>
      </nav>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#00d2ff]/10 rounded-full text-[#00d2ff] mb-6">
              <Eye size={20} />
              <span className="text-sm font-semibold">من نحن</span>
            </div>
            <h1 className="text-5xl font-bold text-white mb-6">
              نربط المرضى بأفضل الأطباء في مصر
            </h1>
            <p className="text-xl text-white/70 max-w-3xl mx-auto leading-relaxed">
              منصة طبيبك هي الحل الذكي الذي يسهل عملية حجز المواعيد الطبية ويوفر تجربة سلسة
              للمرضى والأطباء والعيادات على حد سواء
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-20">
            <div className="card p-8">
              <div className="w-16 h-16 bg-gradient-to-r from-[#00d2ff] to-[#3a7bd5] rounded-2xl flex items-center justify-center mb-6">
                <Target size={32} className="text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-4">رؤيتنا</h2>
              <p className="text-white/70 leading-relaxed">
                أن نكون المنصة الرائدة في مصر والوطن العربي لربط المرضى بمقدمي الخدمات الصحية،
                مع توفير تجربة رقمية متكاملة تسهل الوصول للرعاية الطبية وتحسن جودة الخدمات الصحية.
              </p>
            </div>

            <div className="card p-8">
              <div className="w-16 h-16 bg-gradient-to-r from-[#3a7bd5] to-[#00d2ff] rounded-2xl flex items-center justify-center mb-6">
                <TrendingUp size={32} className="text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-4">مهمتنا</h2>
              <p className="text-white/70 leading-relaxed">
                تسهيل الوصول للرعاية الصحية من خلال منصة رقمية متطورة تربط المرضى بالأطباء
                والعيادات المعتمدة، مع توفير أدوات ذكية لإدارة المواعيد والسجلات الطبية بشكل آمن وفعال.
              </p>
            </div>
          </div>

          <div className="mb-20">
            <h2 className="text-3xl font-bold text-white text-center mb-12">قيمنا الأساسية</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {values.map((value, index) => (
                <div key={index} className="card p-6 text-center hover:border-[#00d2ff]/50 transition">
                  <div className="w-16 h-16 bg-gradient-to-r from-[#00d2ff]/20 to-[#3a7bd5]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <value.icon size={28} className="text-[#00d2ff]" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3">{value.title}</h3>
                  <p className="text-white/60 text-sm leading-relaxed">{value.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-12 mb-20">
            <h2 className="text-3xl font-bold text-white text-center mb-12">إحصائياتنا</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-r from-[#00d2ff] to-[#3a7bd5] rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <stat.icon size={36} className="text-white" />
                  </div>
                  <div className="text-4xl font-bold gradient-text mb-2">{stat.value}</div>
                  <div className="text-white/60">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-12 mb-20">
            <h2 className="text-3xl font-bold text-white text-center mb-8">شركاؤنا</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {partners.map((partner, index) => (
                <div
                  key={index}
                  className="bg-white/5 border border-white/10 rounded-xl p-6 flex items-center justify-center text-center hover:bg-white/10 transition"
                >
                  <span className="text-white font-semibold">{partner}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-12 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">قصتنا</h2>
            <div className="max-w-3xl mx-auto space-y-4 text-white/70 leading-relaxed">
              <p>
                بدأت منصة طبيبك من فكرة بسيطة: تسهيل الوصول للرعاية الصحية. لاحظنا أن حجز موعد طبي
                في مصر كان يواجه الكثير من التحديات - الاتصالات الطويلة، عدم وضوح المواعيد المتاحة،
                وصعوبة العثور على الطبيب المناسب.
              </p>
              <p>
                في 2025، قررنا تغيير هذا الواقع. قمنا ببناء منصة رقمية متكاملة تجمع أفضل الأطباء
                والعيادات في مكان واحد، مع نظام حجز ذكي وآمن يوفر الوقت والجهد على الجميع.
              </p>
              <p>
                اليوم، نخدم آلاف المرضى والأطباء في جميع أنحاء مصر، ونواصل العمل على تطوير خدماتنا
                لتوفير أفضل تجربة رعاية صحية رقمية في المنطقة.
              </p>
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
