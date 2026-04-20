import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { getEmotionLogs, getWeeklyEmotions, logEmotion } from '@/lib/api';
import type { EmotionLog } from '@/types';
import { EMOTION_COLORS } from '@/types';

const EMOTION_OPTIONS = [
  { label: '愉悦', icon: '😄', score: 90 },
  { label: '好转', icon: '😊', score: 70 },
  { label: '平静', icon: '😐', score: 50 },
  { label: '疲惫', icon: '😴', score: 40 },
  { label: '孤独', icon: '😔', score: 35 },
  { label: '焦虑', icon: '😟', score: 30 },
  { label: '低落', icon: '😢', score: 20 },
  { label: '愤怒', icon: '😡', score: 15 },
];

const DAYS_CN = ['日', '一', '二', '三', '四', '五', '六'];

export default function EmotionView() {
  const [weeklyLogs, setWeeklyLogs] = useState<EmotionLog[]>([]);
  const [recentLogs, setRecentLogs] = useState<EmotionLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmotion, setSelectedEmotion] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [logging, setLogging] = useState(false);
  const [showLogForm, setShowLogForm] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [weeklyRes, recentRes] = await Promise.all([
        getWeeklyEmotions(),
        getEmotionLogs(14),
      ]);
      if (weeklyRes.success) setWeeklyLogs(weeklyRes.data);
      if (recentRes.success) setRecentLogs(recentRes.data);
    } catch {
      toast.error('加载情绪数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleLogEmotion = async () => {
    if (!selectedEmotion) return;
    const option = EMOTION_OPTIONS.find(o => o.label === selectedEmotion);
    if (!option) return;
    setLogging(true);
    try {
      await logEmotion({ emotionLabel: option.label, emotionScore: option.score, note: note || undefined });
      toast.success('情绪已记录', { description: `今天的心情：${option.icon} ${option.label}` });
      setSelectedEmotion(null);
      setNote('');
      setShowLogForm(false);
      loadData();
    } catch {
      toast.error('记录失败');
    } finally {
      setLogging(false);
    }
  };

  // Build weekly chart data (last 7 days)
  const buildWeeklyChart = () => {
    const days: { date: Date; label: string; logs: EmotionLog[] }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      const dayLogs = weeklyLogs.filter(log => {
        const logDate = new Date(log.logDate);
        logDate.setHours(0, 0, 0, 0);
        return logDate.getTime() === d.getTime();
      });
      days.push({
        date: d,
        label: DAYS_CN[d.getDay()],
        logs: dayLogs,
      });
    }
    return days;
  };

  const weeklyChart = buildWeeklyChart();

  const getAvgScore = (logs: EmotionLog[]) => {
    if (logs.length === 0) return null;
    return Math.round(logs.reduce((sum, l) => sum + l.emotionScore, 0) / logs.length);
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return '#5BBFA3';
    if (score >= 50) return '#7C6FCD';
    if (score >= 30) return '#C084A8';
    return '#E05C7A';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 70) return '愉悦';
    if (score >= 50) return '平静';
    if (score >= 30) return '低落';
    return '焦虑';
  };

  const overallAvg = getAvgScore(weeklyLogs);

  // Generate weekly insight
  const getWeeklyInsight = () => {
    if (weeklyLogs.length === 0) return '本周还没有情绪记录，开始与心屿对话或手动记录吧！';
    if (overallAvg !== null && overallAvg >= 60) return '🌟 本周你的情绪整体较好，继续保持！';
    if (overallAvg !== null && overallAvg >= 40) return '🌙 本周情绪有起伏，这很正常。心屿始终在这里。';
    return '💙 本周你承受了很多，记得关爱自己。如需帮助，请拨打热线：400-161-9995';
  };

  return (
    <div className="h-full overflow-y-auto" style={{ background: '#0F0D1A' }}>
      <div className="max-w-2xl mx-auto p-4 md:p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#EDE9F6]" style={{ fontFamily: 'Noto Serif SC, serif' }}>情绪日记</h2>
            <p className="text-sm text-[#9B93C4] mt-1">记录你的心情，了解自己的情绪规律</p>
          </div>
          <button
            onClick={() => setShowLogForm(!showLogForm)}
            className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-white transition-all duration-300 hover:scale-105"
            style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            记录心情
          </button>
        </div>

        {/* Log emotion form */}
        {showLogForm && (
          <div className="rounded-3xl p-6" style={{ background: 'rgba(28,24,48,0.8)', border: '1px solid rgba(46,40,80,0.8)' }}>
            <h3 className="text-base font-semibold text-[#EDE9F6] mb-4">现在的心情是？</h3>
            <div className="grid grid-cols-4 gap-2 mb-4">
              {EMOTION_OPTIONS.map(opt => (
                <button
                  key={opt.label}
                  onClick={() => setSelectedEmotion(opt.label)}
                  className={`flex flex-col items-center gap-1 p-3 rounded-2xl transition-all duration-200 ${
                    selectedEmotion === opt.label
                      ? 'scale-105'
                      : 'hover:scale-105'
                  }`}
                  style={{
                    background: selectedEmotion === opt.label
                      ? `${EMOTION_COLORS[opt.label] || '#7C6FCD'}30`
                      : 'rgba(15,13,26,0.5)',
                    border: `1px solid ${selectedEmotion === opt.label ? (EMOTION_COLORS[opt.label] || '#7C6FCD') : 'rgba(46,40,80,0.6)'}`,
                  }}
                >
                  <span className="text-2xl">{opt.icon}</span>
                  <span className="text-xs text-[#EDE9F6]">{opt.label}</span>
                </button>
              ))}
            </div>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="可以写下一些备注（可选）"
              rows={2}
              className="w-full px-4 py-3 rounded-xl text-sm text-[#EDE9F6] placeholder-[#9B93C4] outline-none resize-none mb-4"
              style={{ background: 'rgba(15,13,26,0.6)', border: '1px solid rgba(46,40,80,0.8)' }}
            />
            <div className="flex gap-3">
              <button
                onClick={() => { setShowLogForm(false); setSelectedEmotion(null); setNote(''); }}
                className="flex-1 py-2.5 rounded-full text-sm text-[#9B93C4] transition-colors"
                style={{ border: '1px solid rgba(46,40,80,0.8)' }}
              >
                取消
              </button>
              <button
                onClick={handleLogEmotion}
                disabled={!selectedEmotion || logging}
                className="flex-1 py-2.5 rounded-full text-sm font-medium text-white transition-all disabled:opacity-40"
                style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)' }}
              >
                {logging ? '记录中...' : '确认记录'}
              </button>
            </div>
          </div>
        )}

        {/* Weekly chart */}
        <div className="rounded-3xl p-6" style={{ background: 'rgba(28,24,48,0.8)', border: '1px solid rgba(46,40,80,0.8)' }}>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-semibold text-[#EDE9F6]" style={{ fontFamily: 'Noto Serif SC, serif' }}>本周情绪报告</h3>
            {overallAvg !== null && (
              <span className="text-sm font-medium px-3 py-1 rounded-full" style={{ background: `${getScoreColor(overallAvg)}20`, color: getScoreColor(overallAvg) }}>
                平均 {overallAvg}分
              </span>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-6 h-6 rounded-full border-2 border-[#7C6FCD] border-t-transparent animate-spin" />
            </div>
          ) : (
            <>
              {/* Bar chart */}
              <div className="flex items-end gap-2 h-32 mb-4">
                {weeklyChart.map((day, i) => {
                  const avg = getAvgScore(day.logs);
                  const height = avg !== null ? `${avg}%` : '4px';
                  const color = avg !== null ? getScoreColor(avg) : 'rgba(46,40,80,0.5)';
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full flex items-end justify-center" style={{ height: '100px' }}>
                        <div
                          className="w-full rounded-t-lg transition-all duration-500"
                          style={{ height, background: avg !== null ? `linear-gradient(to top, ${color}, ${color}80)` : 'rgba(46,40,80,0.3)', minHeight: '4px' }}
                          title={avg !== null ? `${getScoreLabel(avg)} (${avg}分)` : '无记录'}
                        />
                      </div>
                      <span className="text-xs text-[#9B93C4]">周{day.label}</span>
                    </div>
                  );
                })}
              </div>

              {/* Insight */}
              <div className="p-4 rounded-2xl" style={{ background: 'rgba(124,111,205,0.08)', border: '1px solid rgba(124,111,205,0.2)' }}>
                <p className="text-sm text-[#9B93C4] leading-relaxed">{getWeeklyInsight()}</p>
              </div>
            </>
          )}
        </div>

        {/* Recent logs */}
        <div className="rounded-3xl p-6" style={{ background: 'rgba(28,24,48,0.8)', border: '1px solid rgba(46,40,80,0.8)' }}>
          <h3 className="text-base font-semibold text-[#EDE9F6] mb-4" style={{ fontFamily: 'Noto Serif SC, serif' }}>近期情绪</h3>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-6 h-6 rounded-full border-2 border-[#7C6FCD] border-t-transparent animate-spin" />
            </div>
          ) : recentLogs.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-[#9B93C4] text-sm">还没有情绪记录</p>
              <p className="text-[#9B93C4] text-xs mt-1">开始与心屿对话，情绪会自动记录</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentLogs.slice(0, 10).map(log => {
                const color = EMOTION_COLORS[log.emotionLabel] || '#9B93C4';
                const logDate = new Date(log.logDate);
                return (
                  <div key={log.id} className="flex items-center gap-4 p-3 rounded-2xl" style={{ background: 'rgba(15,13,26,0.4)', border: '1px solid rgba(46,40,80,0.5)' }}>
                    <div className="flex-1 flex items-center gap-3">
                      <span className="text-sm font-medium px-3 py-1 rounded-full" style={{ background: `${color}20`, color }}>
                        {log.emotionLabel}
                      </span>
                      {log.note && <span className="text-sm text-[#9B93C4] truncate">{log.note}</span>}
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <div className="w-16 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(46,40,80,0.5)' }}>
                        <div className="h-full rounded-full" style={{ width: `${log.emotionScore}%`, background: color }} />
                      </div>
                      <span className="text-xs text-[#9B93C4] w-20 text-right">
                        {logDate.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
