import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { API_BASE_URL } from '@/config/constants';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('请输入邮箱地址');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (data.success) {
        setSubmitted(true);
        toast.success('邮件已发送', { description: '请查看您的邮箱，按照邮件中的指示重置密码' });
      } else {
        toast.error(data.message || '发送失败，请稍后重试');
      }
    } catch {
      toast.error('发送失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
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
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-[#EDE9F6] mb-2">邮件已发送</h2>
            <p className="text-[#9B93C4] text-sm">
              我们已向 <span className="text-[#C084A8]">{email}</span> 发送了一封重置密码的邮件。
            </p>
            <p className="text-[#9B93C4] text-sm mt-2">
              请查看您的邮箱，按照邮件中的指示重置密码。
            </p>
          </div>
          <p className="text-center text-sm text-[#9B93C4]">
            没有收到邮件？{' '}
            <button
              onClick={() => setSubmitted(false)}
              className="text-[#7C6FCD] hover:text-[#C084A8] transition-colors"
            >
              重新发送
            </button>
          </p>
          <p className="text-center text-sm text-[#9B93C4] mt-4">
            <Link to="/login" className="text-[#7C6FCD] hover:text-[#C084A8] transition-colors">
              返回登录
            </Link>
          </p>
        </div>
      </div>
    );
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
          <h2 className="text-2xl font-bold text-[#EDE9F6] mb-2">忘记密码</h2>
          <p className="text-[#9B93C4] text-sm">
            输入您注册时使用的邮箱地址，我们将发送重置密码的链接给您
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-[#9B93C4] mb-2">邮箱地址</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="请输入注册的邮箱"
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
            {loading ? '发送中...' : '发送重置链接'}
          </button>
        </form>

        <p className="text-center text-sm text-[#9B93C4] mt-6">
          想起密码了？{' '}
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

export default ForgotPassword;