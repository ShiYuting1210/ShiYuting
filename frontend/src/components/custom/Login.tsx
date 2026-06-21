import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { API_BASE_URL } from '@/config/constants';

const Login = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated === true) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!loginId || !password) {
      setError('请填写邮箱/手机号和密码');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loginId, password }),
      });
      const data = await response.json();
      if (data.success && data.data?.token) {
        login(data.data.token);
        toast.success('欢迎回来', { description: `心屿在等待你 🌙` });
        navigate('/', { replace: true });
      } else {
        setError(data.message || '邮筱或密码错误');
      }
    } catch {
      setError('登录失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: '#0F0D1A' }}>
      {/* Background glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-96 h-96 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, #7C6FCD 0%, transparent 70%)' }} />
        <div className="absolute bottom-[-10%] right-[-10%] w-80 h-80 rounded-full opacity-15" style={{ background: 'radial-gradient(circle, #C084A8 0%, transparent 70%)' }} />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </div>
            <span className="text-2xl font-bold text-[#EDE9F6]" style={{ fontFamily: 'Noto Serif SC, serif' }}>心屿</span>
          </div>
          <p className="text-[#9B93C4] text-sm">欢迎回来，我在这里等你</p>
        </div>

        {/* Card */}
        <div className="rounded-3xl p-8" style={{ background: 'rgba(28,24,48,0.8)', backdropFilter: 'blur(20px)', border: '1px solid rgba(46,40,80,0.8)' }}>
          <h2 className="text-xl font-semibold text-[#EDE9F6] mb-6" style={{ fontFamily: 'Noto Serif SC, serif' }}>登录账号</h2>

          {error && (
            <div className="mb-4 p-3 rounded-xl text-sm text-[#E05C7A]" style={{ background: 'rgba(224,92,122,0.1)', border: '1px solid rgba(224,92,122,0.3)' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-[#9B93C4] mb-2">邮箱或手机号</label>
              <input
                type="text"
                value={loginId}
                onChange={e => setLoginId(e.target.value)}
                placeholder="请输入邮箱或手机号"
                className="w-full px-4 py-3 rounded-xl text-sm text-[#EDE9F6] placeholder-[#9B93C4] outline-none transition-all"
                style={{ background: 'rgba(15,13,26,0.6)', border: '1px solid rgba(46,40,80,0.8)' }}
                onFocus={e => e.target.style.borderColor = '#7C6FCD'}
                onBlur={e => e.target.style.borderColor = 'rgba(46,40,80,0.8)'}
              />
            </div>
            <div>
              <label className="block text-sm text-[#9B93C4] mb-2">密码</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="请输入密码"
                className="w-full px-4 py-3 rounded-xl text-sm text-[#EDE9F6] placeholder-[#9B93C4] outline-none transition-all"
                style={{ background: 'rgba(15,13,26,0.6)', border: '1px solid rgba(46,40,80,0.8)' }}
                onFocus={e => e.target.style.borderColor = '#7C6FCD'}
                onBlur={e => e.target.style.borderColor = 'rgba(46,40,80,0.8)'}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full text-sm font-medium text-white transition-all duration-300 hover:scale-105 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
              style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)', boxShadow: '0 8px 32px rgba(124,111,205,0.4)' }}
            >
              {loading ? '登录中...' : '登录'}
            </button>
          </form>

          <p className="text-center text-sm text-[#9B93C4] mt-4">
            <Link to="/forgot-password" className="text-[#7C6FCD] hover:text-[#C084A8] transition-colors">
              忘记密码？
            </Link>
          </p>

          <p className="text-center text-sm text-[#9B93C4] mt-6">
            还没有账号？{' '}
            <Link to="/signup" className="text-[#7C6FCD] hover:text-[#C084A8] transition-colors">
              免费注册
            </Link>
          </p>
        </div>

        <p className="text-center text-xs text-[#9B93C4] mt-6 opacity-60">
          ❗️ 心屿是AI陊伴产品，不能替代专业心理和询
        </p>
      </div>
    </div>
  );
};

export default Login;
