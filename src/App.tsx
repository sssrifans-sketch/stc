import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Phone, User, CreditCard, Mail, CheckCircle, AlertCircle, ShieldCheck, ArrowRight } from 'lucide-react';
import { z } from 'zod';

// Validation Schema
const requestSchema = z.object({
  firstName: z.string().min(2, 'الاسم الأول مطلوب'),
  middleName: z.string().min(2, 'الاسم الثاني مطلوب'),
  lastName: z.string().min(2, 'الاسم الأخير مطلوب'),
  phone: z.string().regex(/^966\d{9}$/, 'يجب أن يبدأ الرقم بـ 966 ويتبعه 9 أرقام'),
  idNumber: z.string().regex(/^\d{10}$/, 'رقم الهوية يجب أن يتكون من 10 أرقام'),
  email: z.string().email('بريد إلكتروني غير صالح'),
  agreement: z.boolean().refine((v) => v === true, {
    message: 'يجب الموافقة على الإقرار والتعهد',
  }),
});

type FormData = z.infer<typeof requestSchema>;

export default function App() {
  const [formData, setFormData] = useState<Partial<FormData>>({
    phone: '966',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState<{ success: boolean; requestNumber: string } | null>(null);

  const validate = () => {
    try {
      requestSchema.parse(formData);
      setErrors({});
      return true;
    } catch (err) {
      if (err instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        err.issues.forEach((e) => {
          if (e.path[0]) newErrors[e.path[0].toString()] = e.message;
        });
        setErrors(newErrors);
      }
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/submit-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (data.success) {
        setSubmittedData(data);
      }
    } catch (error) {
      console.error('Submission error:', error);
      // Fallback for demo if server is not ready
      setSubmittedData({ success: true, requestNumber: 'STC-' + Math.floor(Math.random() * 1000000) });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    
    let newValue: string | boolean = type === 'checkbox' ? checked : value;
    
    // Only allow numbers for phone and idNumber
    if (name === 'phone' || name === 'idNumber') {
      newValue = (newValue as string).replace(/\D/g, '');
    }

    setFormData((prev) => ({
      ...prev,
      [name]: newValue,
    }));
  };

  if (submittedData) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full text-center border-t-8 border-stc-purple"
        >
          <div className="flex justify-center mb-6">
            <CheckCircle className="w-20 h-20 text-green-500" />
          </div>
          <h2 className="text-3xl font-bold text-stc-purple mb-4">تم إرسال طلبك بنجاح</h2>
          <p className="text-gray-600 mb-6">شكراً لثقتك بـ stc. سنقوم بمراجعة طلبك والتواصل معك في أقرب وقت.</p>
          <div className="bg-stc-gray p-4 rounded-xl mb-8">
            <span className="text-sm text-gray-500 block mb-1">رقم الطلب</span>
            <span className="text-2xl font-mono font-bold text-stc-purple tracking-wider">
              {submittedData.requestNumber}
            </span>
          </div>
          <button 
            onClick={() => window.location.reload()}
            className="w-full bg-stc-purple text-white py-4 rounded-xl font-bold hover:bg-opacity-90 transition-all flex items-center justify-center gap-2"
          >
            العودة للرئيسية
            <ArrowRight className="w-5 h-5 rotate-180" />
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="bg-white shadow-sm py-4 px-6 mb-8">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-stc-purple rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">stc</span>
            </div>
            <h1 className="text-xl font-bold text-stc-purple hidden sm:block">استعادة الأرقام المفصولة</h1>
          </div>
          <div className="text-sm text-gray-500 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            بوابة آمنة ومعتمدة
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-lg overflow-hidden"
        >
          <div className="bg-stc-purple p-6 text-white flex justify-between items-center gap-4">
            <div className="text-right">
              <h2 className="text-lg font-bold whitespace-nowrap leading-tight">طلب استعادة رقم مفصول نهائياً</h2>
            </div>
            <div className="bg-white p-1.5 rounded-xl shadow-sm flex items-center justify-center shrink-0">
              <img 
                src="https://l.top4top.io/p_3727eosdm1.jpg" 
                alt="stc logo" 
                className="h-10 w-auto object-contain rounded-lg"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            <p className="text-red-500 text-xs text-right mb-4">يرجى تعبئة البيانات التالية بدقة لضمان معالجة طلبك</p>
            {/* Name Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <User className="w-4 h-4 text-stc-purple" />
                  الاسم الأول <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName || ''}
                  onChange={handleChange}
                  placeholder=""
                  className={`w-full p-3 bg-stc-gray rounded-xl border-2 transition-all outline-none ${errors.firstName ? 'border-red-400' : 'border-transparent focus:border-stc-purple'}`}
                />
                {errors.firstName && <p className="text-xs text-red-500 mt-1">{errors.firstName}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">الاسم الثاني <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  name="middleName"
                  value={formData.middleName || ''}
                  onChange={handleChange}
                  placeholder=""
                  className={`w-full p-3 bg-stc-gray rounded-xl border-2 transition-all outline-none ${errors.middleName ? 'border-red-400' : 'border-transparent focus:border-stc-purple'}`}
                />
                {errors.middleName && <p className="text-xs text-red-500 mt-1">{errors.middleName}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">الاسم الأخير <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName || ''}
                  onChange={handleChange}
                  placeholder=""
                  className={`w-full p-3 bg-stc-gray rounded-xl border-2 transition-all outline-none ${errors.lastName ? 'border-red-400' : 'border-transparent focus:border-stc-purple'}`}
                />
                {errors.lastName && <p className="text-xs text-red-500 mt-1">{errors.lastName}</p>}
              </div>
            </div>

            {/* Phone & ID Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <Phone className="w-4 h-4 text-stc-purple" />
                  رقم الهاتف المراد استعادته <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="phone"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={formData.phone || ''}
                  onChange={handleChange}
                  placeholder="966XXXXXXXXX"
                  className={`w-full p-3 bg-stc-gray rounded-xl border-2 transition-all outline-none font-mono ${errors.phone ? 'border-red-400' : 'border-transparent focus:border-stc-purple'}`}
                />
                {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-stc-purple" />
                  رقم هوية المالك <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="idNumber"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={formData.idNumber || ''}
                  onChange={handleChange}
                  placeholder="1XXXXXXXXX"
                  className={`w-full p-3 bg-stc-gray rounded-xl border-2 transition-all outline-none font-mono ${errors.idNumber ? 'border-red-400' : 'border-transparent focus:border-stc-purple'}`}
                />
                {errors.idNumber && <p className="text-xs text-red-500 mt-1">{errors.idNumber}</p>}
              </div>
            </div>

            {/* Email Section */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <Mail className="w-4 h-4 text-stc-purple" />
                البريد الإلكتروني للتواصل <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email || ''}
                onChange={handleChange}
                placeholder="example@domain.com"
                className={`w-full p-3 bg-stc-gray rounded-xl border-2 transition-all outline-none ${errors.email ? 'border-red-400' : 'border-transparent focus:border-stc-purple'}`}
              />
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
            </div>

            {/* Agreement Section */}
            <div className="bg-stc-gray p-6 rounded-2xl space-y-4">
              <h3 className="font-bold text-stc-purple flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                الإقرار والتعهد
              </h3>
              <div className="text-sm text-gray-600 leading-relaxed max-h-32 overflow-y-auto pr-2 custom-scrollbar">
                أقر أنا الموقع أدناه بصحة جميع البيانات المدخلة في هذا الطلب، وأتحمل كامل المسؤولية القانونية في حال تبين خلاف ذلك. كما أتعهد بالالتزام بكافة الشروط والأحكام الخاصة بشركة stc فيما يتعلق باستعادة الأرقام المفصولة نهائياً، وأفوض الشركة بالقيام بكافة الإجراءات اللازمة للتحقق من صحة البيانات.
              </div>
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative">
                  <input
                    type="checkbox"
                    name="agreement"
                    checked={formData.agreement || false}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <div className={`w-6 h-6 rounded border-2 transition-all flex items-center justify-center ${formData.agreement ? 'bg-stc-purple border-stc-purple' : 'bg-white border-gray-300 group-hover:border-stc-purple'}`}>
                    {formData.agreement && <CheckCircle className="w-4 h-4 text-white" />}
                  </div>
                </div>
                <span className="text-sm font-semibold text-gray-700">أوافق على الإقرار والتعهد المذكور أعلاه <span className="text-red-500">*</span></span>
              </label>
              {errors.agreement && <p className="text-xs text-red-500 mt-1">{errors.agreement}</p>}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-4 rounded-xl font-bold text-white text-lg transition-all flex items-center justify-center gap-3 ${isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-stc-purple hover:bg-opacity-90 active:scale-[0.98]'}`}
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  جاري إرسال الطلب...
                </>
              ) : (
                <>
                  إرسال الطلب
                  <ArrowRight className="w-5 h-5 rotate-180" />
                </>
              )}
            </button>
          </form>
        </motion.div>

        {/* Footer Info */}
        <footer className="mt-8 text-center space-y-4">
          <p className="text-sm text-gray-500">
            جميع الحقوق محفوظة لشركة stc © ٢٠٢٦
          </p>
          <div className="flex justify-center gap-6">
            <a href="#" className="text-xs text-stc-purple hover:underline">سياسة الخصوصية</a>
            <a href="#" className="text-xs text-stc-purple hover:underline">الشروط والأحكام</a>
            <a href="#" className="text-xs text-stc-purple hover:underline">اتصل بنا</a>
          </div>
        </footer>
      </main>
    </div>
  );
}
