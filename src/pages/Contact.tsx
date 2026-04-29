import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Mail, Phone, MapPin, Send, MessageSquare, Clock } from 'lucide-react';

export const Contact: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setFormData({ name: '', phone: '', email: '', subject: '', message: '' });
      setSubmitted(false);
    }, 3000);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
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
              <Link to="/contact" className="text-white font-semibold">اتصل بنا</Link>
            </div>
          </div>
        </div>
      </nav>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#00d2ff]/10 rounded-full text-[#00d2ff] mb-6">
              <MessageSquare size={20} />
              <span className="text-sm font-semibold">تواصل معنا</span>
            </div>
            <h1 className="text-5xl font-bold text-white mb-6">نحن هنا لمساعدتك</h1>
            <p className="text-xl text-white/70 max-w-2xl mx-auto">
              لديك سؤال أو استفسار؟ تواصل معنا وسنرد عليك في أقرب وقت ممكن
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-6 mb-12">
            <div className="card p-6 text-center hover:border-[#00d2ff]/50 transition">
              <div className="w-16 h-16 bg-gradient-to-r from-[#00d2ff] to-[#3a7bd5] rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Phone size={28} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">اتصل بنا</h3>
              <p className="text-white/60 mb-4">متاحون للرد على مكالماتك</p>
              <a href="tel:0123456789" className="text-[#00d2ff] hover:underline font-semibold">
                0123456789
              </a>
            </div>

            <div className="card p-6 text-center hover:border-[#00d2ff]/50 transition">
              <div className="w-16 h-16 bg-gradient-to-r from-[#00d2ff] to-[#3a7bd5] rounded-2xl flex items-center justify-center mx-auto mb-4">
                <MessageSquare size={28} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">واتساب</h3>
              <p className="text-white/60 mb-4">راسلنا على واتساب</p>
              <a href="https://wa.me/201234567890" target="_blank" rel="noopener noreferrer" className="text-[#00d2ff] hover:underline font-semibold">
                01234567890
              </a>
            </div>

            <div className="card p-6 text-center hover:border-[#00d2ff]/50 transition">
              <div className="w-16 h-16 bg-gradient-to-r from-[#00d2ff] to-[#3a7bd5] rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Mail size={28} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">البريد الإلكتروني</h3>
              <p className="text-white/60 mb-4">راسلنا عبر البريد</p>
              <a href="mailto:info@tabeebak.com" className="text-[#00d2ff] hover:underline font-semibold">
                info@tabeebak.com
              </a>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            <div className="card p-8">
              <h2 className="text-2xl font-bold text-white mb-6">أرسل لنا رسالة</h2>
              {submitted ? (
                <div className="bg-green-500/20 border border-green-500/50 rounded-xl p-6 text-center">
                  <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Send size={32} className="text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">تم إرسال رسالتك بنجاح!</h3>
                  <p className="text-white/70">سنتواصل معك في أقرب وقت ممكن</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">الاسم</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/40 focus:ring-2 focus:ring-[#00d2ff] focus:outline-none"
                      placeholder="أدخل اسمك"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white mb-2">رقم الهاتف</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/40 focus:ring-2 focus:ring-[#00d2ff] focus:outline-none"
                      placeholder="01234567890"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white mb-2">البريد الإلكتروني</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/40 focus:ring-2 focus:ring-[#00d2ff] focus:outline-none"
                      placeholder="example@email.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white mb-2">الموضوع</label>
                    <select
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:ring-2 focus:ring-[#00d2ff] focus:outline-none"
                    >
                      <option value="" className="bg-[#0a0e27]">اختر الموضوع</option>
                      <option value="general" className="bg-[#0a0e27]">استفسار عام</option>
                      <option value="support" className="bg-[#0a0e27]">دعم فني</option>
                      <option value="complaint" className="bg-[#0a0e27]">شكوى</option>
                      <option value="suggestion" className="bg-[#0a0e27]">اقتراح</option>
                      <option value="partnership" className="bg-[#0a0e27]">شراكة</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white mb-2">الرسالة</label>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      rows={5}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/40 focus:ring-2 focus:ring-[#00d2ff] focus:outline-none resize-none"
                      placeholder="اكتب رسالتك هنا..."
                    />
                  </div>

                  <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
                    <Send size={20} />
                    إرسال الرسالة
                  </button>
                </form>
              )}
            </div>

            <div className="space-y-6">
              <div className="card p-8">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-[#00d2ff] to-[#3a7bd5] rounded-xl flex items-center justify-center flex-shrink-0">
                    <MapPin size={24} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">العنوان</h3>
                    <p className="text-white/70">القاهرة، مصر</p>
                  </div>
                </div>
              </div>

              <div className="card p-8">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-[#00d2ff] to-[#3a7bd5] rounded-xl flex items-center justify-center flex-shrink-0">
                    <Clock size={24} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">ساعات العمل</h3>
                    <div className="space-y-2 text-white/70">
                      <p>السبت - الخميس: 9:00 ص - 6:00 م</p>
                      <p>الجمعة: عطلة</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card p-8">
                <h3 className="text-xl font-bold text-white mb-4">الموقع</h3>
                <div className="bg-white/5 rounded-xl overflow-hidden h-64 flex items-center justify-center border border-white/10">
                  <div className="text-center text-white/40">
                    <MapPin size={48} className="mx-auto mb-2 opacity-30" />
                    <p>خريطة الموقع</p>
                  </div>
                </div>
              </div>

              <div className="card p-8">
                <h3 className="text-xl font-bold text-white mb-4">تابعنا</h3>
                <div className="flex gap-3">
                  <a href="#" className="w-12 h-12 bg-white/5 hover:bg-[#00d2ff]/20 border border-white/10 rounded-xl flex items-center justify-center text-white transition">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  </a>
                  <a href="#" className="w-12 h-12 bg-white/5 hover:bg-[#00d2ff]/20 border border-white/10 rounded-xl flex items-center justify-center text-white transition">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                    </svg>
                  </a>
                  <a href="#" className="w-12 h-12 bg-white/5 hover:bg-[#00d2ff]/20 border border-white/10 rounded-xl flex items-center justify-center text-white transition">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                    </svg>
                  </a>
                </div>
              </div>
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
