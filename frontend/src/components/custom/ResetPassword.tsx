import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { API_BASE_URL } from '@/config/constants';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) {
      toast.error('无效的重置链接');
      navigate('/login');
    }
  }, [token, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!password || !confirmPassword) {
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
      const response = await fetch(`${API_BASE_URL}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const data = await response.json();
      if (data.success) {
        toast.success('密码重置成功', { description: '请使用新密码登录' });
        navigate('/login');
      } else {
        setError(data.message || '重置失败，请稍后重试');
      }
    } catch {
      setError('重置失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return null;
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: 'linear-gradient(135deg, #1a1425 0%, #0F0D1A 100%)' }}
    >
      <div
        className="w-full max-w-md p-8 rounded-3xl"
        style={{ background: 'rgba(30, 25, 50, 0.8)', border: '1px solid rgba(124, 111, 205, 0.3)' }}
      >
        <div className="text-center mb-8">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)' }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-[#EDE9F6] mb-2">设置新密码</h2>
          <p className="text-[#9B93C4] text-sm">
            请输入您的新密码
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div
              className="p-3 rounded-xl text-sm text-red-300"
              style={{ background: 'rgba(220, 38, 38, 0.2)', border: '1px solid rgba(220, 38, 38, 0.3)' }}
            >
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm text-[#9B93C4] mb-2">新密码</label>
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
            className="w-full py-3 rounded-full text-sm font-medium text-white transition-all duration-300 hover:scale-105 disabled:opacity-60 disabled:cursor-not-allowed"
            style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)', boxShadow: '0 8px 32px rgba(124,111,205,0.4)' }}
          >
            {loading ? '重置中...' : '重置密码'}
          </button>
        </form>

        <p className="text-center text-sm text-[#9B93C4] mt-6">
          <Link to="/login" className="text-[#7C6FCD] hover:text-[#C084A8] transition-colors">
            返回登录
          </Link>
        </p>
      </div>

      <p className="fixed bottom-6 text-center text-xs text-[#9B93C4] opacity-60">
        ❗️ 心屿是AI陪伴产品，不能替代专业心理咨询
      </p>
    </div>
  );
};

export default ResetPassword;