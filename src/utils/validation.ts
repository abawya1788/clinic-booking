export const validateEmail = (email: string): string | null => {
  if (!email) return 'البريد الإلكتروني مطلوب';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return 'البريد الإلكتروني غير صحيح';
  return null;
};

export const validatePhone = (phone: string): string | null => {
  if (!phone) return 'رقم الهاتف مطلوب';
  const phoneRegex = /^(01)[0-9]{9}$/;
  if (!phoneRegex.test(phone)) return 'رقم الهاتف غير صحيح (يجب أن يبدأ بـ 01 ويتكون من 11 رقم)';
  return null;
};

export const validatePassword = (password: string): string | null => {
  if (!password) return 'كلمة المرور مطلوبة';
  if (password.length < 8) return 'كلمة المرور يجب أن تكون 8 أحرف على الأقل';
  if (!/[A-Z]/.test(password)) return 'كلمة المرور يجب أن تحتوي على حرف كبير واحد على الأقل';
  if (!/[a-z]/.test(password)) return 'كلمة المرور يجب أن تحتوي على حرف صغير واحد على الأقل';
  if (!/[0-9]/.test(password)) return 'كلمة المرور يجب أن تحتوي على رقم واحد على الأقل';
  return null;
};

export const validateName = (name: string): string | null => {
  if (!name) return 'الاسم مطلوب';
  if (name.length < 3) return 'الاسم يجب أن يكون 3 أحرف على الأقل';
  if (!/^[\u0600-\u06FFa-zA-Z\s]+$/.test(name)) return 'الاسم يجب أن يحتوي على حروف فقط';
  return null;
};

export const validateRequired = (value: string, fieldName: string): string | null => {
  if (!value || value.trim() === '') return `${fieldName} مطلوب`;
  return null;
};

export const validateNationalId = (id: string): string | null => {
  if (!id) return 'الرقم القومي مطلوب';
  if (!/^[0-9]{14}$/.test(id)) return 'الرقم القومي يجب أن يتكون من 14 رقم';
  return null;
};

export const validateLicenseNumber = (license: string): string | null => {
  if (!license) return 'رقم الترخيص مطلوب';
  if (license.length < 5) return 'رقم الترخيص غير صحيح';
  return null;
};
