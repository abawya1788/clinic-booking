const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY || '';
const DEFAULT_MODEL = 'mistralai/mistral-saba';

export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AIResponse {
  success: boolean;
  message?: string;
  error?: string;
}

export const sendAIMessage = async (messages: AIMessage[], model = DEFAULT_MODEL): Promise<AIResponse> => {
  if (!OPENROUTER_API_KEY) {
    return { success: false, error: 'مفتاح API غير مُهيأ' };
  }

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': window.location.origin,
        'X-Title': 'Medical Platform',
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: 1200,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      const errMsg = (errData as { error?: { message?: string } })?.error?.message || 'فشل الاتصال بخدمة الذكاء الاصطناعي';
      return { success: false, error: errMsg };
    }

    const data = await response.json();
    const message = data.choices?.[0]?.message?.content;

    if (!message) {
      return { success: false, error: 'لم يتم الحصول على رد من الذكاء الاصطناعي' };
    }

    return { success: true, message };
  } catch {
    return { success: false, error: 'حدث خطأ أثناء الاتصال بالذكاء الاصطناعي' };
  }
};

export const getMedicalBotResponse = async (
  userMessage: string,
  doctorContext?: string,
  conversationHistory: AIMessage[] = []
): Promise<AIResponse> => {
  const systemPrompt = `أنت مساعد طبي ذكي متخصص في تقديم المعلومات الطبية العامة باللغة العربية.
${doctorContext ? `معلومات الطبيب: ${doctorContext}` : ''}

مهامك:
- الإجابة على أسئلة المرضى بشكل مهني ومبسط
- توجيه المرضى لزيارة الطبيب عند الضرورة
- تقديم معلومات صحية عامة ووقائية
- عدم تشخيص الأمراض أو وصف الأدوية بشكل مباشر

تحدث دائماً بالعربية وبأسلوب لطيف ومهني. كن موجزاً ومفيداً.`;

  const messages: AIMessage[] = [
    { role: 'system', content: systemPrompt },
    ...conversationHistory.slice(-10),
    { role: 'user', content: userMessage },
  ];

  return sendAIMessage(messages);
};

export const getTreatmentSuggestion = async (diagnosis: string, patientInfo?: string): Promise<AIResponse> => {
  const systemPrompt = `أنت مساعد طبي متخصص للأطباء. مهمتك تقديم اقتراحات علاجية واضحة بناءً على التشخيص.

قدم:
1. الأدوية المقترحة مع الجرعات المعتادة
2. مدة العلاج الموصى بها
3. التوصيات والتعليمات للمريض
4. متى يجب مراجعة الطبيب مجدداً
5. الفحوصات المخبرية المقترحة

استند إلى أحدث الإرشادات الطبية العلمية. أجب باللغة العربية.`;

  const messages: AIMessage[] = [
    { role: 'system', content: systemPrompt },
    {
      role: 'user',
      content: `التشخيص: ${diagnosis}${patientInfo ? `\nمعلومات المريض: ${patientInfo}` : ''}\n\nاقترح خطة علاجية مناسبة.`
    },
  ];

  return sendAIMessage(messages);
};

export const getAIAnalyticsSummary = async (data: {
  totalRevenue: number;
  totalAppointments: number;
  totalUsers: number;
  totalClinics: number;
  period: string;
}): Promise<AIResponse> => {
  const systemPrompt = `أنت محلل بيانات متخصص في قطاع الرعاية الصحية. مهمتك تحليل بيانات منصة طبية وتقديم رؤى استراتيجية مفيدة لإدارة المنصة.

قدم:
1. تحليل الأداء العام للمنصة
2. نقاط القوة والفرص
3. توصيات لتحسين الإيرادات
4. اقتراحات لتحسين تجربة المستخدم

أجب باللغة العربية بشكل واضح ومنظم.`;

  const messages: AIMessage[] = [
    { role: 'system', content: systemPrompt },
    {
      role: 'user',
      content: `بيانات المنصة للفترة: ${data.period}
- إجمالي الإيرادات: ${data.totalRevenue.toLocaleString('ar-EG')} ج.م
- إجمالي الحجوزات: ${data.totalAppointments}
- إجمالي المستخدمين: ${data.totalUsers}
- إجمالي العيادات: ${data.totalClinics}

قدم تحليلاً شاملاً وتوصيات استراتيجية.`
    },
  ];

  return sendAIMessage(messages);
};

export const searchMedicalCondition = async (condition: string): Promise<AIResponse> => {
  const systemPrompt = `أنت مرجع طبي متخصص. عندما يبحث طبيب عن حالة طبية، قدم معلومات منظمة تشمل:

1. **وصف الحالة**: شرح موجز للحالة الطبية
2. **خيارات العلاج الأولى**: الأدوية مع الجرعات المعتادة
3. **الفحوصات المطلوبة**: التحاليل والصور الشعاعية اللازمة
4. **التشخيص التفريقي**: الحالات المشابهة التي يجب استبعادها
5. **متى تُحيل المريض**: متى تحتاج لإحالة لمتخصص

تنسيق الإجابة يجب أن يكون واضحاً ومنظماً باللغة العربية. استخدم رموز ICD-10 حيثما أمكن.`;

  const messages: AIMessage[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: `ابحث عن الحالة الطبية: ${condition}` },
  ];

  return sendAIMessage(messages);
};
