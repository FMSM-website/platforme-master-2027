import { useState } from 'react';
import { Lock, User, Eye, EyeOff, Building2 } from 'lucide-react';
import { DepartmentAdmin } from './DepartmentAuth';

interface AdminLoginProps {
  onLogin: (username: string, password: string) => DepartmentAdmin | null;
}

export default function AdminLogin({ onLogin }: AdminLoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const admin = onLogin(username, password);

    if (admin) {
      setError('');
    } else {
      setError('اسم المستخدم أو كلمة المرور غير صحيحة');
      setPassword('');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-green-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Building2 className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2" dir="rtl">دخول رؤساء الأقسام</h1>
            <p className="text-gray-600 text-sm" dir="rtl">تسجيل الدخول لرئيس القسم</p>
          </div>

          {/* معلومات الأقسام */}
          <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4" dir="rtl">
            <p className="text-blue-800 text-sm font-medium mb-2">حسابات رؤساء الأقسام:</p>
            <ul className="text-xs text-blue-700 space-y-1">
              <li>• قسم الفيزياء: physics_admin</li>
              <li>• قسم الكيمياء: chemistry_admin</li>
              <li>• قسم الرياضيات: math_admin</li>
            </ul>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2 text-right" dir="rtl">
                اسم المستخدم
              </label>
              <div className="relative">
                <input
                  type="text"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-3 pl-12 rounded-lg bg-gray-50 border border-gray-300 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                  placeholder="أدخل اسم المستخدم"
                  dir="rtl"
                  required
                />
                <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2 text-right" dir="rtl">
                كلمة المرور
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 pl-12 rounded-lg bg-gray-50 border border-gray-300 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                  placeholder="أدخل كلمة المرور"
                  dir="rtl"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-right" dir="rtl">
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 px-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-medium rounded-lg transition-all transform hover:scale-105 shadow-lg"
            >
              تسجيل الدخول
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-500 text-xs" dir="rtl">
              مخصص للمسؤولين فقط
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
