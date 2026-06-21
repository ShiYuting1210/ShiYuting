import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { API_BASE_URL } from '@/config/constants';

const Signup = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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
    if (!name || !email || !password || !confirmPassword) {
      setError('请填写所有字段');
      return;
    }
    if (password !== confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }
    if (password.length < 6) {
      setError('密码至少6个字符');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password, confirmPassword }),
      });
      const data = await response.json();
      if (data.success && data.data?.token) {
        login(data.data.token);
        toast.success('注册成功', { description: `欢迎加入心屿，${name} 🌙` });
        navigate('/', { replace: true });
      } else {
        setError(data.message || '注册失败，请稍后重试');
      }
    } catch {
      setError('注册失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8" style={{ background: '#0F0D1A' }}>
      {/* Background glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] right-[-10%] w-96 h-96 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, #C084A8 0%, transparent 70%)' }} />
        <div className="absolute bottom-[-10%] left-[-10%] w-80 h-80 rounded-full opacity-15" style={{ background: 'radial-gradient(circle, #7C6FCD 0%, transparent 70%)' }} />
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
          <p className="text-[#9B93C4] text-sm">创建你的心灵小岛</p>
        </div>

        {/* Card */}
        <div className="rounded-3xl p-8" style={{ background: 'rgba(28,24,48,0.8)', backdropFilter: 'blur(20px)', border: '1px solid rgba(46,40,80,0.8)' }}>
          <h2 className="text-xl font-semibold text-[#EDE9F6] mb-6" style={{ fontFamily: 'Noto Serif SC, serif' }}>免费注册</h2>

          {error && (
            <div className="mb-4 p-3 rounded-xl text-sm text-[#E05C7A]" style={{ background: 'rgba(224,92,122,0.1)', border: '1px solid rgba(224,92,122,0.3)' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-[#9B93C4] mb-2">昵称</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="你希望心屿怎么称呼你"
                className="w-full px-4 py-3 rounded-xl text-sm text-[#EDE9F6] placeholder-[#9B93C4] outline-none transition-all"
                style={{ background: 'rgba(15,13,26,0.6)', border: '1px solid rgba(46,40,80,0.8)' }}
                onFocus={e => e.target.style.borderColor = '#7C6FCD'}
                onBlur={e => e.target.style.borderColor = 'rgba(46,40,80,0.8)'}
              />
            </div>
            <div>
              <label className="block text-sm text-[#9B93C4] mb-2">邮筱地址</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="请输入邮筱"
                className="w-full px-4 py-3 rounded-xl text-sm text-[#EDE9F6] placeholder-[#9B93C4] outline-none transition-all"
                style={{ background: 'rgba(15,13,26,0.6)', border: '1px solid rgba(46,40,80,0.8)' }}
                onFocus={e => e.target.style.borderColor = '#7C6FCD'}
                onBlur={e => e.target.style.borderColor = 'rgba(46,40,80,0.8)'}
              />
            </div>
            <div>
              <label className="block text-sm text-[#9B93C4] mb-2">手机号码（选填）</label>
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="请输入手机号"
                maxLength={11}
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
                placeholder="至少6个字符"
                className="w-full px-4 py-3 rounded-xl text-sm text-[#EDE9F6] placeholder-[#9B93C4] outline-none transition-all"
                style={{ background: 'rgba(15,13,26,0.6)', border: '1px solid rgba(46,40,80,0.8)' }}
                onFocus={e => e.target.style.borderColor = '#7C6FCD'}
                onBlur={e => e.target.style.borderColor = 'rgba(46,40,80,0.8)'}
              />
            </div>
            <div>
              <label className="block text-sm text-[#9B93C4] mb-2">确认密码</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="再次输入密码"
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
              {loading ? '注册中...' : '免费开始'}
            </button>
          </form>

          <p className="text-center text-sm text-[#9B93C4] mt-6">
            已有账号？{' '}
            <Link to="/login" className="text-[#7C6FCD] hover:text-[#C084A8] transition-colors">
              登录
            </Link>
          </p>
        </div>

        <p className="text-center text-xs text-[#9B93C4] mt-6 opacity-60">
          无需信用卡 · 匹名可用 · 随时可以离开
        </p>
      </div>
    </div>
  );
};

export default Signup;
