import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signOut,
} from 'firebase/auth';
import { auth } from './config';

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  refreshAdminClaim: () => Promise<boolean>;
  logout: () => Promise<void>;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkUserAdminClaim = async (currentUser: User | null): Promise<boolean> => {
    if (!currentUser) {
      setIsAdmin(false);
      return false;
    }
    try {
      // Force refresh the token to retrieve the latest custom claims
      const tokenResult = await currentUser.getIdTokenResult(true);
      const isUserAdmin =
        tokenResult.claims.admin === true ||
        (currentUser.email?.toLowerCase() === 'proquanle@gmail.com');
      setIsAdmin(isUserAdmin);
      return isUserAdmin;
    } catch (err) {
      console.error('Error fetching user claims:', err);
      // Fallback check for designated master admin email
      const isMasterEmail = currentUser.email?.toLowerCase() === 'proquanle@gmail.com';
      setIsAdmin(isMasterEmail);
      return isMasterEmail;
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await checkUserAdminClaim(currentUser);
      } else {
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const clearError = () => setError(null);

  const refreshAdminClaim = async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    return await checkUserAdminClaim(auth.currentUser);
  };

  const signInWithEmail = async (email: string, pass: string) => {
    setError(null);
    try {
      const userCred = await signInWithEmailAndPassword(auth, email.trim(), pass);
      await checkUserAdminClaim(userCred.user);
    } catch (err: any) {
      console.error('Firebase Auth Sign In error:', err);
      let msg = 'Đăng nhập thất bại. Vui lòng kiểm tra lại email và mật khẩu.';
      if (
        err.code === 'auth/invalid-credential' ||
        err.code === 'auth/wrong-password' ||
        err.code === 'auth/user-not-found'
      ) {
        msg = 'Email hoặc mật khẩu không chính xác.';
      } else if (err.code === 'auth/invalid-email') {
        msg = 'Định dạng email không hợp lệ.';
      } else if (err.code === 'auth/user-disabled') {
        msg = 'Tài khoản quản trị này đã bị vô hiệu hóa.';
      } else if (err.code === 'auth/too-many-requests') {
        msg = 'Quá nhiều lần thử thất bại. Vui lòng đợi trong giây lát hoặc đặt lại mật khẩu.';
      } else if (err.code === 'auth/network-request-failed') {
        msg = 'Lỗi kết nối mạng đến máy chủ xác thực Firebase.';
      }
      setError(msg);
      throw new Error(msg);
    }
  };

  const sendPasswordReset = async (email: string) => {
    setError(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err: any) {
      console.error('Password reset error:', err);
      let msg = 'Không thể gửi email đặt lại mật khẩu.';
      if (err.code === 'auth/user-not-found') {
        msg = 'Không tìm thấy tài khoản quản trị nào với email này.';
      } else if (err.code === 'auth/invalid-email') {
        msg = 'Định dạng email không hợp lệ.';
      }
      setError(msg);
      throw new Error(msg);
    }
  };

  const signInWithGoogle = async () => {
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, provider);
      await checkUserAdminClaim(result.user);
    } catch (err: any) {
      console.error('Google sign in error:', err);
      if (err.code !== 'auth/popup-closed-by-user' && err.code !== 'auth/cancelled-popup-request') {
        const msg = 'Đăng nhập bằng Google thất bại. Vui lòng kiểm tra cấu hình OAuth trong Firebase Console.';
        setError(msg);
        throw new Error(msg);
      }
    }
  };

  const logout = async () => {
    setError(null);
    setIsAdmin(false);
    await signOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        loading,
        signInWithEmail,
        sendPasswordReset,
        signInWithGoogle,
        refreshAdminClaim,
        logout,
        error,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
