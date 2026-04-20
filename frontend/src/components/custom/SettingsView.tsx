import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { getCareSettings, updateCareSettings, clearAllConversations } from '@/lib/api';
import type { CareSetting } from '@/types';
import { VOICE_STYLES } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface SettingsViewProps {
  userName: string;
  userEmail: string;
}

export default function SettingsView({ userName, userEmail }: SettingsViewProps) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [settings, setSettings] = useState<CareSetting | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const res = await getCareSettings();
      if (res.success) setSettings(res.data);
    } catch {
      toast.error('加载设置失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (updates: Partial<CareSetting>) => {
    if (!settings) return;
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    setSaving(true);
    try {
      await updateCareSettings(updates);
      toast.success('设置已保存');
    } catch {
      toast.error('保存失败');
      loadSettings();
    } finally {
      setSaving(false);
    }
  };

  const handleClearData = async () => {
    if (!confirm('确定要清空所有对话记录吗？此操作不可恢复。')) return;
    try {
      await clearAllConversations();
      toast.success('已清空所有对话记录');
    } catch {
      toast.error('清空失败');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const ToggleSwitch = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => (
    <button
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-all duration-300 flex-shrink-0 ${
        checked ? '' : ''
      }`}
      style={{ background: checked ? 'linear-gradient(135deg, #7C6FCD, #C084A8)' : 'rgba(46,40,80,0.8)' }}
    >
      <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all duration-300 ${checked ? 'left-5' : 'left-0.5'}`} />
    </button>
  );

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center" style={{ background: '#0F0D1A' }}>
        <div className="w-8 h-8 rounded-full border-2 border-[#7C6FCD] border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto" style={{ background: '#0F0D1A' }}>
      <div className="max-w-2xl mx-auto p-4 md:p-6 space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-xl font-bold text-[#EDE9F6]" style={{ fontFamily: 'Noto Serif SC, serif' }}>设置</h2>
          <p className="text-sm text-[#9B93C4] mt-1">个性化你的心屿体验</p>
        </div>

        {/* Profile */}
        <div className="rounded-3xl p-6" style={{ background: 'rgba(28,24,48,0.8)', border: '1px solid rgba(46,40,80,0.8)' }}>
          <h3 className="text-sm font-semibold text-[#EDE9F6] mb-4">个人信息</h3>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full flex items-center justify-center text-xl" style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)' }}>
              {userName.charAt(0)}
            </div>
            <div>
              <p className="text-base font-medium text-[#EDE9F6]">{userName}</p>
              <p className="text-sm text-[#9B93C4]">{userEmail}</p>
            </div>
          </div>
        </div>

        {/* Voice style */}
        {settings && (
          <div className="rounded-3xl p-6" style={{ background: 'rgba(28,24,48,0.8)', border: '1px solid rgba(46,40,80,0.8)' }}>
            <h3 className="text-sm font-semibold text-[#EDE9F6] mb-4">声线选择</h3>
            <div className="space-y-3">
              {VOICE_STYLES.map(style => (
                <button
                  key={style.value}
                  onClick={() => handleSave({ voiceStyle: style.value as CareSetting['voiceStyle'] })}
                  className={`w-full flex items-center gap-4 p-4 rounded-2xl text-left transition-all duration-200 ${
                    settings.voiceStyle === style.value ? 'scale-[1.01]' : 'hover:scale-[1.01]'
                  }`}
                  style={{
                    background: settings.voiceStyle === style.value ? 'rgba(124,111,205,0.2)' : 'rgba(15,13,26,0.5)',
                    border: `1px solid ${settings.voiceStyle === style.value ? '#7C6FCD' : 'rgba(46,40,80,0.6)'}`,
                  }}
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: settings.voiceStyle === style.value ? 'rgba(124,111,205,0.3)' : 'rgba(46,40,80,0.5)' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={settings.voiceStyle === style.value ? '#7C6FCD' : '#9B93C4'} strokeWidth="2">
                      <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
                      <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-[#EDE9F6]">{style.label}</p>
                    <p className="text-xs text-[#9B93C4]">{style.desc}</p>
                  </div>
                  {settings.voiceStyle === style.value && (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7C6FCD" strokeWidth="2">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Care settings */}
        {settings && (
          <div className="rounded-3xl p-6" style={{ background: 'rgba(28,24,48,0.8)', border: '1px solid rgba(46,40,80,0.8)' }}>
            <h3 className="text-sm font-semibold text-[#EDE9F6] mb-4">主动关怀设置</h3>
            <div className="space-y-4">
              {/* Morning greeting */}
              <div className="flex items-center justify-between p-4 rounded-2xl" style={{ background: 'rgba(15,13,26,0.5)', border: '1px solid rgba(46,40,80,0.5)' }}>
                <div className="flex items-center gap-3">
                  <span className="text-xl">🌅</span>
                  <div>
                    <p className="text-sm font-medium text-[#EDE9F6]">清晨问候</p>
                    <p className="text-xs text-[#9B93C4]">每天早上的温暖问候</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {settings.morningGreetingEnabled && (
                    <input
                      type="time"
                      value={settings.morningGreetingTime}
                      onChange={e => handleSave({ morningGreetingTime: e.target.value })}
                      className="text-xs text-[#EDE9F6] bg-transparent outline-none"
                      style={{ border: '1px solid rgba(46,40,80,0.8)', borderRadius: '8px', padding: '4px 8px' }}
                    />
                  )}
                  <ToggleSwitch
                    checked={settings.morningGreetingEnabled}
                    onChange={v => handleSave({ morningGreetingEnabled: v })}
                  />
                </div>
              </div>

              {/* Evening greeting */}
              <div className="flex items-center justify-between p-4 rounded-2xl" style={{ background: 'rgba(15,13,26,0.5)', border: '1px solid rgba(46,40,80,0.5)' }}>
                <div className="flex items-center gap-3">
                  <span className="text-xl">🌙</span>
                  <div>
                    <p className="text-sm font-medium text-[#EDE9F6]">晚安问候</p>
                    <p className="text-xs text-[#9B93C4]">每天晚上的温柔道晚安</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {settings.eveningGreetingEnabled && (
                    <input
                      type="time"
                      value={settings.eveningGreetingTime}
                      onChange={e => handleSave({ eveningGreetingTime: e.target.value })}
                      className="text-xs text-[#EDE9F6] bg-transparent outline-none"
                      style={{ border: '1px solid rgba(46,40,80,0.8)', borderRadius: '8px', padding: '4px 8px' }}
                    />
                  )}
                  <ToggleSwitch
                    checked={settings.eveningGreetingEnabled}
                    onChange={v => handleSave({ eveningGreetingEnabled: v })}
                  />
                </div>
              </div>

              {/* Medication reminder */}
              <div className="flex items-center justify-between p-4 rounded-2xl" style={{ background: 'rgba(15,13,26,0.5)', border: '1px solid rgba(46,40,80,0.5)' }}>
                <div className="flex items-center gap-3">
                  <span className="text-xl">💊</span>
                  <div>
                    <p className="text-sm font-medium text-[#EDE9F6]">吃药提醒</p>
                    <p className="text-xs text-[#9B93C4]">适合需要定时提醒的用户</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {settings.medicationReminder && (
                    <input
                      type="time"
                      value={settings.medicationTime || '08:00'}
                      onChange={e => handleSave({ medicationTime: e.target.value })}
                      className="text-xs text-[#EDE9F6] bg-transparent outline-none"
                      style={{ border: '1px solid rgba(46,40,80,0.8)', borderRadius: '8px', padding: '4px 8px' }}
                    />
                  )}
                  <ToggleSwitch
                    checked={settings.medicationReminder}
                    onChange={v => handleSave({ medicationReminder: v })}
                  />
                </div>
              </div>

              {/* Low mood intervention */}
              <div className="flex items-center justify-between p-4 rounded-2xl" style={{ background: 'rgba(15,13,26,0.5)', border: '1px solid rgba(46,40,80,0.5)' }}>
                <div className="flex items-center gap-3">
                  <span className="text-xl">💙</span>
                  <div>
                    <p className="text-sm font-medium text-[#EDE9F6]">情绪低落干预</p>
                    <p className="text-xs text-[#9B93C4]">情绪持续低落时主动推送帮助</p>
                  </div>
                </div>
                <ToggleSwitch
                  checked={settings.lowMoodIntervention}
                  onChange={v => handleSave({ lowMoodIntervention: v })}
                />
              </div>
            </div>
          </div>
        )}

        {/* Privacy & Security */}
        <div className="rounded-3xl p-6" style={{ background: 'rgba(28,24,48,0.8)', border: '1px solid rgba(46,40,80,0.8)' }}>
          <h3 className="text-sm font-semibold text-[#EDE9F6] mb-4">隐私与安全</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-4 rounded-2xl" style={{ background: 'rgba(91,191,163,0.08)', border: '1px solid rgba(91,191,163,0.2)' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5BBFA3" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <div>
                <p className="text-sm font-medium text-[#EDE9F6]">端到端加密</p>
                <p className="text-xs text-[#9B93C4]">所有对话数据经加密存储</p>
              </div>
              <span className="ml-auto text-xs text-[#5BBFA3]">已开启</span>
            </div>

            <button
              onClick={handleClearData}
              className="w-full flex items-center gap-3 p-4 rounded-2xl text-left transition-all hover:scale-[1.01]"
              style={{ background: 'rgba(224,92,122,0.08)', border: '1px solid rgba(224,92,122,0.2)' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#E05C7A" strokeWidth="2">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
              </svg>
              <div>
                <p className="text-sm font-medium text-[#E05C7A]">一键清空记录</p>
                <p className="text-xs text-[#9B93C4]">删除所有聊天记录，彻底不留痕迹</p>
              </div>
            </button>
          </div>
        </div>

        {/* AI disclaimer */}
        <div className="p-4 rounded-2xl" style={{ background: 'rgba(124,111,205,0.08)', border: '1px solid rgba(124,111,205,0.2)' }}>
          <p className="text-xs text-[#9B93C4] leading-relaxed">
            ❗️ 心屿是一款AI陊伴产品，不能替代专业心理和询。如果你正在经历严重的心理问题，请寻求专业心理和询师的帮助。
            心理援助热线：<span className="text-[#E05C7A]">400-161-9995</span>
          </p>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full py-3 rounded-full text-sm font-medium text-[#E05C7A] transition-all hover:scale-[1.01]"
          style={{ border: '1px solid rgba(224,92,122,0.3)', background: 'rgba(224,92,122,0.05)' }}
        >
          退出登录
        </button>

        {saving && (
          <div className="fixed bottom-6 right-6 flex items-center gap-2 px-4 py-2 rounded-full text-sm text-[#EDE9F6]" style={{ background: 'rgba(28,24,48,0.9)', border: '1px solid rgba(46,40,80,0.8)' }}>
            <div className="w-3 h-3 rounded-full border-2 border-[#7C6FCD] border-t-transparent animate-spin" />
            保存中...
          </div>
        )}
      </div>
    </div>
  );
}
