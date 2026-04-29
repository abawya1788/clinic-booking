import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'clinic' | 'doctor' | 'patient';
  phone?: string;
  profile_photo?: string;
  registration_status?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string; redirectTo?: string }>;
  logout: () => Promise<void>;
  signOut: () => Promise<void>;
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string; redirectTo?: string }>;
}

interface RegisterData {
  email: string;
  password: string;
  name: string;
  phone?: string;
  role: 'admin' | 'clinic' | 'doctor' | 'patient';
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let initialized = false;

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        if (session?.user) {
          await fetchUserData(session.user.id);
        } else {
          setUser(null);
        }
        if (!initialized) {
          initialized = true;
          setLoading(false);
        }
      })();
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        setLoading(false);
        initialized = true;
      }
    });

    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, []);

  const fetchUserData = async (userId: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, email, name, role, phone, profile_photo, registration_status')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        setUser(null);
        return false;
      }
      if (data) {
        setUser(data as User);
        return true;
      }
      setUser(null);
      return false;
    } catch {
      setUser(null);
      return false;
    }
  };

  const getRedirectPath = (userData: User): string => {
    const { role, registration_status } = userData;
    if (role === 'doctor') {
      if (!registration_status || registration_status === 'pending_profile') return '/doctor/register';
      if (registration_status === 'pending_approval' || registration_status === 'rejected') return '/doctor/pending';
      return '/doctor';
    }
    if (role === 'clinic') {
      if (!registration_status || registration_status === 'pending_profile') return '/clinic/register';
      if (registration_status === 'pending_approval' || registration_status === 'rejected') return '/clinic/pending';
      return '/clinic';
    }
    if (role === 'admin') return '/admin';
    return '/patient';
  };

  const login = async (email: string, password: string) => {
    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        return { success: false, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' };
      }

      if (authData.user) {
        const ok = await fetchUserData(authData.user.id);
        if (!ok) {
          return { success: false, error: 'لم يتم العثور على بيانات المستخدم في النظام' };
        }
        const { data: freshUser } = await supabase
          .from('users')
          .select('id, email, name, role, phone, profile_photo, registration_status')
          .eq('id', authData.user.id)
          .maybeSingle();
        const redirectTo = freshUser ? getRedirectPath(freshUser as User) : undefined;
        return { success: true, redirectTo };
      }

      return { success: false, error: 'حدث خطأ أثناء تسجيل الدخول' };
    } catch {
      return { success: false, error: 'حدث خطأ أثناء تسجيل الدخول' };
    }
  };

  const register = async (data: RegisterData) => {
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
      });

      if (authError) {
        return { success: false, error: authError.message };
      }

      if (authData.user) {
        const needsProfile = data.role === 'doctor' || data.role === 'clinic';
        const { error: insertError } = await supabase
          .from('users')
          .insert({
            id: authData.user.id,
            email: data.email,
            name: data.name,
            phone: data.phone || null,
            role: data.role,
            is_active: true,
            email_verified_at: new Date().toISOString(),
            registration_status: needsProfile ? 'pending_profile' : 'complete',
          });

        if (insertError) {
          return { success: false, error: 'حدث خطأ أثناء إنشاء الحساب' };
        }

        await fetchUserData(authData.user.id);
        const redirectTo = needsProfile
          ? (data.role === 'doctor' ? '/doctor/register' : '/clinic/register')
          : undefined;
        return { success: true, redirectTo };
      }

      return { success: false, error: 'حدث خطأ أثناء إنشاء الحساب' };
    } catch {
      return { success: false, error: 'حدث خطأ أثناء إنشاء الحساب' };
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const signOut = logout;

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, signOut, register }}>
      {children}
    </AuthContext.Provider>
  );
};
