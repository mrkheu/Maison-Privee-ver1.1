import React, { useState } from 'react';
import { useAuth } from '../firebase/AuthContext';

interface AdminLoginProps {
  onClose?: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onClose }) => {
  const {
    signInWithEmail,
    sendPasswordReset,
    signInWithGoogle,
    error,
    clearError,
  } = useAuth();

  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [email, setEmail] = useState('proquanle@gmail.com');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [formValidationErr, setFormValidationErr] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormValidationErr(null);
    setSuccessMsg(null);
    clearError();

    if (!email.trim()) {
      setFormValidationErr('Vui lòng nhập địa chỉ email quản trị.');
      return;
    }

    if (mode === 'forgot') {
      setLoading(true);
      try {
        await sendPasswordReset(email.trim());
        setSuccessMsg(`Đã gửi liên kết khôi phục mật khẩu đến email ${email.trim()}. Vui lòng kiểm tra hòm thư đến.`);
      } catch (err) {
        // Handled in AuthContext
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!password) {
      setFormValidationErr('Vui lòng nhập mật khẩu.');
      return;
    }

    // Standard Login
    setLoading(true);
    try {
      await signInWithEmail(email.trim(), password);
    } catch (err) {
      // Handled in AuthContext
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setFormValidationErr(null);
    setSuccessMsg(null);
    clearError();
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      // Handled
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f1724] flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden font-sans selection:bg-[#E3C285] selection:text-[#162031]">
      {/* Background Subtle Luxury Patterns */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#E3C285_1px,transparent_1px)] [background-size:32px_32px] pointer-events-none" />
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#E3C285]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-[#E3C285]/5 rounded-full blur-3xl pointer-events-none" />

      {/* Main Container */}
      <div className="max-w-md w-full relative z-10">
        {/* Card */}
        <div className="bg-[#162031] border border-[#E3C285]/30 shadow-2xl p-8 sm:p-10 rounded-sm">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#E3C285]/10 border border-[#E3C285]/40 text-[#E3C285] mb-4 shadow-inner">
              <span className="material-symbols-outlined text-3xl">shield_lock</span>
            </div>
            <div className="flex items-center justify-center gap-2 mb-1">
              <span className="text-[#E3C285] font-label-caps text-xs uppercase tracking-widest font-semibold">
                MAISON PRIVÉE CIPUTRA
              </span>
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#E3C285]"></span>
              <span className="text-[#F9F7F2]/60 font-mono text-[11px]">ADMIN PORTAL</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl text-[#FFFFFF] tracking-tight">
              {mode === 'login' ? 'Đăng Nhập Quản Trị' : 'Khôi Phục Mật Khẩu'}
            </h1>
            <p className="text-xs text-[#F9F7F2]/65 mt-2 leading-relaxed">
              {mode === 'login'
                ? 'Khu vực quản lý bảo mật cao cấp. Chỉ tài khoản Quản trị viên (Custom Claim admin: true) mới có quyền truy cập dữ liệu CRM.'
                : 'Nhập địa chỉ email quản trị đã đăng ký để nhận đường dẫn đặt lại mật khẩu an toàn.'}
            </p>
          </div>

          {/* Error & Success Feedback */}
          {(error || formValidationErr) && (
            <div className="mb-6 p-3.5 bg-red-950/40 border border-red-500/50 text-red-200 text-xs rounded-sm flex items-start gap-2.5 animate-fadeIn">
              <span className="material-symbols-outlined text-base text-red-400 shrink-0 mt-0.5">error</span>
              <div className="flex-1 leading-relaxed">{error || formValidationErr}</div>
            </div>
          )}

          {successMsg && (
            <div className="mb-6 p-3.5 bg-emerald-950/40 border border-emerald-500/50 text-emerald-200 text-xs rounded-sm flex items-start gap-2.5 animate-fadeIn">
              <span className="material-symbols-outlined text-base text-emerald-400 shrink-0 mt-0.5">check_circle</span>
              <div className="flex-1 leading-relaxed">{successMsg}</div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div>
              <label className="block text-[11px] font-label-caps uppercase text-[#E3C285] tracking-wider mb-1.5">
                Email Quản Trị
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  autoFocus
                  autoComplete="email"
                  placeholder="admin@maisonprivee.vn"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (formValidationErr) setFormValidationErr(null);
                  }}
                  className="w-full px-3.5 py-2.5 bg-[#0f1724] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-sm text-[#FFFFFF] outline-none rounded-sm placeholder-[#F9F7F2]/30 transition-colors"
                />
                <span className="material-symbols-outlined absolute right-3 top-2.5 text-[#F9F7F2]/40 text-lg pointer-events-none">
                  mail
                </span>
              </div>
            </div>

            {/* Password Field (for Login) */}
            {mode === 'login' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[11px] font-label-caps uppercase text-[#E3C285] tracking-wider">
                    Mật Khẩu
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      clearError();
                      setFormValidationErr(null);
                      setSuccessMsg(null);
                    }}
                    className="text-[11px] text-[#E3C285]/80 hover:text-[#FFFFFF] transition-colors cursor-pointer"
                  >
                    Quên mật khẩu?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (formValidationErr) setFormValidationErr(null);
                    }}
                    className="w-full px-3.5 py-2.5 bg-[#0f1724] border border-[#F9F7F2]/20 focus:border-[#E3C285] text-sm text-[#FFFFFF] outline-none rounded-sm placeholder-[#F9F7F2]/30 transition-colors"
                  />
                  <span className="material-symbols-outlined absolute right-3 top-2.5 text-[#F9F7F2]/40 text-lg pointer-events-none">
                    lock
                  </span>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#E3C285] hover:bg-[#FFFFFF] text-[#162031] font-label-caps text-xs uppercase tracking-widest font-bold transition-all rounded-sm cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 shadow-md mt-2"
            >
              {loading ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-base">progress_activity</span>
                  <span>Đang xác thực...</span>
                </>
              ) : mode === 'login' ? (
                <>
                  <span className="material-symbols-outlined text-base">login</span>
                  <span>ĐĂNG NHẬP ADMIN</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-base">send</span>
                  <span>GỬI LIÊN KẾT ĐẶT LẠI MẬT KHẨU</span>
                </>
              )}
            </button>
          </form>

          {/* Mode switch for Forgot Password */}
          {mode === 'forgot' && (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  clearError();
                  setFormValidationErr(null);
                  setSuccessMsg(null);
                }}
                className="text-xs text-[#E3C285] hover:text-[#FFFFFF] transition-colors inline-flex items-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">arrow_back</span>
                <span>Quay lại Đăng nhập</span>
              </button>
            </div>
          )}

          {/* Google Sign In (if enabled) */}
          {mode === 'login' && (
            <>
              <div className="relative my-6 text-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#F9F7F2]/10" />
                </div>
                <span className="relative px-3 bg-[#162031] text-[10px] font-label-caps text-[#F9F7F2]/40 uppercase tracking-widest">
                  HOẶC ĐĂNG NHẬP BẰNG
                </span>
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full py-2.5 px-4 bg-[#0f1724] hover:bg-[#1e2a3f] border border-[#F9F7F2]/20 text-[#FFFFFF] text-xs font-label-caps uppercase tracking-wider rounded-sm flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Google Workspace Account</span>
              </button>
            </>
          )}

          {/* Footer Actions */}
          <div className="mt-8 pt-4 border-t border-[#F9F7F2]/10 flex items-center justify-between gap-3 text-xs text-[#F9F7F2]/70">
            <span className="text-[11px] text-[#F9F7F2]/50">
              Chỉ dành cho nhân sự được ủy quyền
            </span>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="text-[#E3C285] hover:text-[#FFFFFF] flex items-center gap-1 transition-colors cursor-pointer font-label-caps uppercase text-[11px]"
              >
                <span>Về Website Khách Hàng</span>
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </button>
            )}
          </div>
        </div>

        {/* Security Trust Badge */}
        <div className="mt-4 text-center">
          <span className="inline-flex items-center gap-1.5 text-[10px] text-[#F9F7F2]/40 font-mono">
            <span className="material-symbols-outlined text-xs text-emerald-400">verified_user</span>
            Bảo mật Firebase Custom Claims Authorization (admin: true)
          </span>
        </div>
      </div>
    </div>
  );
};
