import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { getTreeHoleLetters, submitTreeHoleLetter, markLetterAsRead, deleteTreeHoleLetter } from '@/lib/api';
import type { TreeHoleLetter } from '@/types';
import { EMOTION_COLORS } from '@/types';

export default function TreeHoleView() {
  const [letters, setLetters] = useState<TreeHoleLetter[]>([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [selectedLetter, setSelectedLetter] = useState<TreeHoleLetter | null>(null);
  const [showWrite, setShowWrite] = useState(false);

  useEffect(() => {
    loadLetters();
  }, []);

  const loadLetters = async () => {
    setLoading(true);
    try {
      const res = await getTreeHoleLetters();
      if (res.success) setLetters(res.data);
    } catch {
      toast.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      const res = await submitTreeHoleLetter(content.trim());
      if (res.success) {
        toast.success('信已投入树洞', { description: '心屿正在认真阅读，将尽快回信你...' });
        setContent('');
        setShowWrite(false);
        loadLetters();
      }
    } catch {
      toast.error('提交失败');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenLetter = async (letter: TreeHoleLetter) => {
    setSelectedLetter(letter);
    if (!letter.isRead && letter.aiReply) {
      await markLetterAsRead(letter.id);
      setLetters(prev => prev.map(l => l.id === letter.id ? { ...l, isRead: true } : l));
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteTreeHoleLetter(id);
      setLetters(prev => prev.filter(l => l.id !== id));
      if (selectedLetter?.id === id) setSelectedLetter(null);
      toast.success('已删除');
    } catch {
      toast.error('删除失败');
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const unreadCount = letters.filter(l => !l.isRead && l.aiReply).length;

  return (
    <div className="h-full overflow-y-auto" style={{ background: '#0F0D1A' }}>
      <div className="max-w-2xl mx-auto p-4 md:p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-[#EDE9F6]" style={{ fontFamily: 'Noto Serif SC, serif' }}>树洞信筱</h2>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-xs font-medium text-white" style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)' }}>
                  {unreadCount} 封新回信
                </span>
              )}
            </div>
            <p className="text-sm text-[#9B93C4] mt-1">写下说不出口的话，心屿会回信你</p>
          </div>
          <button
            onClick={() => setShowWrite(!showWrite)}
            className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-white transition-all duration-300 hover:scale-105"
            style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
            写信
          </button>
        </div>

        {/* Write form */}
        {showWrite && (
          <div className="rounded-3xl p-6" style={{ background: 'rgba(28,24,48,0.8)', border: '1px solid rgba(46,40,80,0.8)' }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(192,132,168,0.2)' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C084A8" strokeWidth="2">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-[#EDE9F6]">写给树洞</p>
                <p className="text-xs text-[#9B93C4]">这里的每一封信都会被认真对待</p>
              </div>
            </div>
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="亲爱的心屿，我想对你说..."
              rows={6}
              className="w-full px-4 py-3 rounded-2xl text-sm text-[#EDE9F6] placeholder-[#9B93C4] outline-none resize-none mb-4 leading-relaxed"
              style={{ background: 'rgba(15,13,26,0.6)', border: '1px solid rgba(46,40,80,0.8)' }}
              onFocus={e => e.target.style.borderColor = '#C084A8'}
              onBlur={e => e.target.style.borderColor = 'rgba(46,40,80,0.8)'}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#9B93C4]">{content.length} 字</span>
              <div className="flex gap-3">
                <button
                  onClick={() => { setShowWrite(false); setContent(''); }}
                  className="px-4 py-2 rounded-full text-sm text-[#9B93C4] transition-colors"
                  style={{ border: '1px solid rgba(46,40,80,0.8)' }}
                >
                  取消
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!content.trim() || submitting}
                  className="px-6 py-2 rounded-full text-sm font-medium text-white transition-all disabled:opacity-40"
                  style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)' }}
                >
                  {submitting ? '投入树洞...' : '投入树洞'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Letter detail modal */}
        {selectedLetter && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
            <div className="w-full max-w-lg rounded-3xl overflow-hidden" style={{ background: 'rgba(28,24,48,0.98)', border: '1px solid rgba(46,40,80,0.8)', maxHeight: '80vh' }}>
              <div className="flex items-center justify-between p-6" style={{ borderBottom: '1px solid rgba(46,40,80,0.6)' }}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(192,132,168,0.2)' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C084A8" strokeWidth="2">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#EDE9F6]">树洞信筱</p>
                    <p className="text-xs text-[#9B93C4]">{formatDate(selectedLetter.createdAt)}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedLetter(null)} className="p-2 rounded-lg text-[#9B93C4] hover:text-[#EDE9F6] transition-colors">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
              <div className="overflow-y-auto p-6 space-y-6" style={{ maxHeight: 'calc(80vh - 80px)' }}>
                {/* User letter */}
                <div>
                  <p className="text-xs text-[#9B93C4] mb-3 uppercase tracking-wide">你写的</p>
                  <div className="p-4 rounded-2xl text-sm text-[#EDE9F6] leading-relaxed" style={{ background: 'rgba(124,111,205,0.1)', border: '1px solid rgba(124,111,205,0.2)' }}>
                    {selectedLetter.content}
                  </div>
                </div>

                {/* AI reply */}
                {selectedLetter.aiReply ? (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)' }}>
                        <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                        </svg>
                      </div>
                      <p className="text-xs text-[#9B93C4] uppercase tracking-wide">心屿的回信</p>
                      {selectedLetter.emotionLabel && (
                        <span className="px-2 py-0.5 rounded-full text-xs" style={{ background: `${EMOTION_COLORS[selectedLetter.emotionLabel] || '#9B93C4'}20`, color: EMOTION_COLORS[selectedLetter.emotionLabel] || '#9B93C4' }}>
                          {selectedLetter.emotionLabel}
                        </span>
                      )}
                    </div>
                    <div className="p-4 rounded-2xl text-sm text-[#EDE9F6] leading-relaxed" style={{ background: 'rgba(192,132,168,0.1)', border: '1px solid rgba(192,132,168,0.2)' }}>
                      {selectedLetter.aiReply.split('\n').map((line, i) => (
                        <span key={i}>{line}{i < selectedLetter.aiReply!.split('\n').length - 1 && <br />}</span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 p-4 rounded-2xl" style={{ background: 'rgba(124,111,205,0.08)', border: '1px solid rgba(124,111,205,0.2)' }}>
                    <div className="w-5 h-5 rounded-full border-2 border-[#7C6FCD] border-t-transparent animate-spin flex-shrink-0" />
                    <p className="text-sm text-[#9B93C4]">心屿正在认真阅读你的信，将尽快回信...</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Letters list */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 rounded-full border-2 border-[#7C6FCD] border-t-transparent animate-spin" />
          </div>
        ) : letters.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: 'rgba(192,132,168,0.15)', border: '1px solid rgba(192,132,168,0.3)' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#C084A8" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-[#EDE9F6] mb-2">树洞在等待你</h3>
            <p className="text-sm text-[#9B93C4] max-w-xs mx-auto leading-relaxed">有些话，说出来太难，但写下来，就轻了。</p>
            <button
              onClick={() => setShowWrite(true)}
              className="mt-4 px-6 py-2.5 rounded-full text-sm font-medium text-white"
              style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)' }}
            >
              写第一封信
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {letters.map(letter => (
              <div
                key={letter.id}
                onClick={() => handleOpenLetter(letter)}
                className="group relative p-5 rounded-2xl cursor-pointer transition-all duration-200 hover:-translate-y-0.5"
                style={{
                  background: 'rgba(28,24,48,0.7)',
                  border: `1px solid ${!letter.isRead && letter.aiReply ? 'rgba(192,132,168,0.5)' : 'rgba(46,40,80,0.6)'}`,
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      {!letter.isRead && letter.aiReply && (
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: '#C084A8' }} />
                      )}
                      <span className="text-xs text-[#9B93C4]">{formatDate(letter.createdAt)}</span>
                      {letter.emotionLabel && (
                        <span className="px-2 py-0.5 rounded-full text-xs" style={{ background: `${EMOTION_COLORS[letter.emotionLabel] || '#9B93C4'}20`, color: EMOTION_COLORS[letter.emotionLabel] || '#9B93C4' }}>
                          {letter.emotionLabel}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#EDE9F6] line-clamp-2 leading-relaxed">{letter.content}</p>
                    {letter.aiReply ? (
                      <p className="text-xs text-[#9B93C4] mt-2 flex items-center gap-1">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#5BBFA3" strokeWidth="2">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        心屿已回信
                      </p>
                    ) : (
                      <p className="text-xs text-[#9B93C4] mt-2 flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full border border-[#9B93C4] border-t-transparent animate-spin" />
                        心屿正在回信...
                      </p>
                    )}
                  </div>
                  <button
                    onClick={(e) => handleDelete(letter.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-[#9B93C4] hover:text-[#E05C7A] transition-all flex-shrink-0"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
