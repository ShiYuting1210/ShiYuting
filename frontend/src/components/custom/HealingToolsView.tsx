import { useState, useEffect, useRef } from 'react';

type BreathPhase = 'idle' | 'inhale' | 'hold' | 'exhale' | 'rest';

const BREATHING_EXERCISES = [
  {
    id: '4-7-8',
    name: '4-7-8 呼吸法',
    desc: '用于快速平静和入睡',
    inhale: 4, hold: 7, exhale: 8, rest: 0,
    color: '#7C6FCD',
  },
  {
    id: 'box',
    name: '方块呼吸法',
    desc: '平衡神经系统，减轻焦虑',
    inhale: 4, hold: 4, exhale: 4, rest: 4,
    color: '#5BBFA3',
  },
  {
    id: 'calm',
    name: '平静呼吸法',
    desc: '简单易学，适合日常放松',
    inhale: 4, hold: 0, exhale: 6, rest: 0,
    color: '#C084A8',
  },
];

const MEDITATION_AUDIOS = [
  {
    id: 'morning',
    title: '晨间正念',
    desc: '开始充满活力的一天',
    duration: '10分钟',
    icon: '🌅',
    color: '#F4A261',
  },
  {
    id: 'anxiety',
    title: '焦虑释放',
    desc: '帮助你在焦虑时快速平静',
    duration: '8分钟',
    icon: '🌬️',
    color: '#7C6FCD',
  },
  {
    id: 'sleep',
    title: '睡前放松',
    desc: '帮助你进入深度睡眠',
    duration: '15分钟',
    icon: '🌙',
    color: '#5BBFA3',
  },
  {
    id: 'body-scan',
    title: '身体扫描',
    desc: '全身放松，释放身体紧张',
    duration: '12分钟',
    icon: '✨',
    color: '#C084A8',
  },
  {
    id: 'self-compassion',
    title: '自我关爱',
    desc: '学会对自己温柔以待',
    duration: '10劆钟',
    icon: '💜',
    color: '#E05C7A',
  },
  {
    id: 'gratitude',
    title: '感恩冥想',
    desc: '发现生活中的美好',
    duration: '8分钟',
    icon: '🌿',
    color: '#5BBFA3',
  },
];

export default function HealingToolsView() {
  const [activeTab, setActiveTab] = useState<'breathing' | 'meditation'>('breathing');
  const [selectedExercise, setSelectedExercise] = useState(BREATHING_EXERCISES[0]);
  const [breathPhase, setBreathPhase] = useState<BreathPhase>('idle');
  const [countdown, setCountdown] = useState(0);
  const [cycles, setCycles] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cycleRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const runPhase = (phase: BreathPhase, duration: number, nextFn: () => void) => {
    if (duration === 0) {
      nextFn();
      return;
    }
    setBreathPhase(phase);
    setCountdown(duration);
    let remaining = duration;
    const tick = () => {
      remaining -= 1;
      setCountdown(remaining);
      if (remaining > 0) {
        timerRef.current = setTimeout(tick, 1000);
      } else {
        nextFn();
      }
    };
    timerRef.current = setTimeout(tick, 1000);
  };

  const runCycle = (ex: typeof BREATHING_EXERCISES[0], running: { value: boolean }) => {
    if (!running.value) return;
    runPhase('inhale', ex.inhale, () => {
      if (!running.value) return;
      runPhase('hold', ex.hold, () => {
        if (!running.value) return;
        runPhase('exhale', ex.exhale, () => {
          if (!running.value) return;
          runPhase('rest', ex.rest, () => {
            if (!running.value) return;
            cycleRef.current += 1;
            setCycles(cycleRef.current);
            runCycle(ex, running);
          });
        });
      });
    });
  };

  const runningRef = useRef({ value: false });

  const startBreathing = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    cycleRef.current = 0;
    setCycles(0);
    setIsRunning(true);
    runningRef.current.value = true;
    runCycle(selectedExercise, runningRef.current);
  };

  const stopBreathing = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    runningRef.current.value = false;
    setIsRunning(false);
    setBreathPhase('idle');
    setCountdown(0);
  };

  const getPhaseText = () => {
    switch (breathPhase) {
      case 'inhale': return '吸气';
      case 'hold': return '屏气';
      case 'exhale': return '呼气';
      case 'rest': return '休息';
      default: return '准备开始';
    }
  };

  const getCircleScale = () => {
    switch (breathPhase) {
      case 'inhale': return 'scale-125';
      case 'hold': return 'scale-125';
      case 'exhale': return 'scale-100';
      case 'rest': return 'scale-100';
      default: return 'scale-100';
    }
  };

  return (
    <div className="h-full overflow-y-auto" style={{ background: '#0F0D1A' }}>
      <div className="max-w-2xl mx-auto p-4 md:p-6 space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-xl font-bold text-[#EDE9F6]" style={{ fontFamily: 'Noto Serif SC, serif' }}>心灵疗愈工具</h2>
          <p className="text-sm text-[#9B93C4] mt-1">经过心理学验证的自助疗愈工具</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 p-1 rounded-2xl" style={{ background: 'rgba(28,24,48,0.8)', border: '1px solid rgba(46,40,80,0.8)' }}>
          {[{ id: 'breathing', label: '呼吸练习', icon: '🌬️' }, { id: 'meditation', label: '冥想音频', icon: '🎵' }].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as 'breathing' | 'meditation')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeTab === tab.id ? 'text-white' : 'text-[#9B93C4] hover:text-[#EDE9F6]'
              }`}
              style={activeTab === tab.id ? { background: 'linear-gradient(135deg, #7C6FCD, #C084A8)' } : {}}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'breathing' && (
          <>
            {/* Exercise selector */}
            <div className="grid grid-cols-3 gap-3">
              {BREATHING_EXERCISES.map(ex => (
                <button
                  key={ex.id}
                  onClick={() => { if (!isRunning) setSelectedExercise(ex); }}
                  className={`p-4 rounded-2xl text-left transition-all duration-200 ${
                    selectedExercise.id === ex.id ? 'scale-105' : 'hover:scale-102'
                  }`}
                  style={{
                    background: selectedExercise.id === ex.id ? `${ex.color}20` : 'rgba(28,24,48,0.7)',
                    border: `1px solid ${selectedExercise.id === ex.id ? ex.color : 'rgba(46,40,80,0.6)'}`,
                  }}
                >
                  <p className="text-sm font-medium text-[#EDE9F6] mb-1">{ex.name}</p>
                  <p className="text-xs text-[#9B93C4] leading-relaxed">{ex.desc}</p>
                </button>
              ))}
            </div>

            {/* Breathing circle */}
            <div className="flex flex-col items-center py-8">
              <div className="relative flex items-center justify-center mb-8">
                {/* Outer glow ring */}
                <div
                  className={`absolute w-48 h-48 rounded-full transition-all duration-1000 ${getCircleScale()}`}
                  style={{ background: `radial-gradient(circle, ${selectedExercise.color}20, transparent 70%)` }}
                />
                {/* Main circle */}
                <div
                  className={`w-36 h-36 rounded-full flex flex-col items-center justify-center transition-all duration-1000 ${getCircleScale()}`}
                  style={{
                    background: `radial-gradient(circle, ${selectedExercise.color}40, ${selectedExercise.color}20)`,
                    border: `2px solid ${selectedExercise.color}60`,
                    boxShadow: isRunning ? `0 0 40px ${selectedExercise.color}40` : 'none',
                  }}
                >
                  <span className="text-3xl font-bold text-[#EDE9F6]">{isRunning && countdown > 0 ? countdown : ''}</span>
                  <span className="text-sm text-[#EDE9F6] mt-1">{getPhaseText()}</span>
                </div>
              </div>

              {cycles > 0 && (
                <p className="text-sm text-[#9B93C4] mb-4">已完成 {cycles} 个循环</p>
              )}

              <div className="flex gap-4">
                {!isRunning ? (
                  <button
                    onClick={startBreathing}
                    className="px-8 py-3 rounded-full text-sm font-medium text-white transition-all duration-300 hover:scale-105"
                    style={{ background: `linear-gradient(135deg, ${selectedExercise.color}, ${selectedExercise.color}cc)`, boxShadow: `0 8px 24px ${selectedExercise.color}40` }}
                  >
                    开始练习
                  </button>
                ) : (
                  <button
                    onClick={stopBreathing}
                    className="px-8 py-3 rounded-full text-sm font-medium text-[#EDE9F6] transition-all duration-300 hover:scale-105"
                    style={{ border: '1px solid rgba(46,40,80,0.8)', background: 'rgba(28,24,48,0.8)' }}
                  >
                    停止
                  </button>
                )}
              </div>

              {/* Phase guide */}
              <div className="mt-6 flex gap-4 text-center">
                <div className="flex flex-col items-center">
                  <span className="text-lg font-bold" style={{ color: selectedExercise.color }}>{selectedExercise.inhale}</span>
                  <span className="text-xs text-[#9B93C4]">吸气</span>
                </div>
                {selectedExercise.hold > 0 && (
                  <div className="flex flex-col items-center">
                    <span className="text-lg font-bold" style={{ color: selectedExercise.color }}>{selectedExercise.hold}</span>
                    <span className="text-xs text-[#9B93C4]">屏气</span>
                  </div>
                )}
                <div className="flex flex-col items-center">
                  <span className="text-lg font-bold" style={{ color: selectedExercise.color }}>{selectedExercise.exhale}</span>
                  <span className="text-xs text-[#9B93C4]">呼气</span>
                </div>
                {selectedExercise.rest > 0 && (
                  <div className="flex flex-col items-center">
                    <span className="text-lg font-bold" style={{ color: selectedExercise.color }}>{selectedExercise.rest}</span>
                    <span className="text-xs text-[#9B93C4]">休息</span>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {activeTab === 'meditation' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {MEDITATION_AUDIOS.map(audio => (
              <div
                key={audio.id}
                className="p-5 rounded-2xl transition-all duration-200 hover:-translate-y-0.5"
                style={{ background: 'rgba(28,24,48,0.7)', border: '1px solid rgba(46,40,80,0.6)' }}
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 text-2xl" style={{ background: `${audio.color}20`, border: `1px solid ${audio.color}40` }}>
                    {audio.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-sm font-semibold text-[#EDE9F6]">{audio.title}</h4>
                      <span className="text-xs text-[#9B93C4]">{audio.duration}</span>
                    </div>
                    <p className="text-xs text-[#9B93C4] leading-relaxed mb-3">{audio.desc}</p>
                    <button
                      onClick={() => setPlayingAudio(playingAudio === audio.id ? null : audio.id)}
                      className="flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200 hover:scale-105"
                      style={{
                        background: playingAudio === audio.id ? `${audio.color}30` : 'rgba(15,13,26,0.5)',
                        border: `1px solid ${playingAudio === audio.id ? audio.color : 'rgba(46,40,80,0.6)'}`,
                        color: playingAudio === audio.id ? audio.color : '#9B93C4',
                      }}
                    >
                      {playingAudio === audio.id ? (
                        <>
                          <div className="flex gap-0.5">
                            <div className="w-0.5 h-3 rounded-full animate-pulse" style={{ background: audio.color }} />
                            <div className="w-0.5 h-4 rounded-full animate-pulse" style={{ background: audio.color, animationDelay: '150ms' }} />
                            <div className="w-0.5 h-2 rounded-full animate-pulse" style={{ background: audio.color, animationDelay: '300ms' }} />
                          </div>
                          播放中...
                        </>
                      ) : (
                        <>
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                            <polygon points="5 3 19 12 5 21 5 3" />
                          </svg>
                          开始冥想
                        </>
                      )}
                    </button>
                  </div>
                </div>
                {playingAudio === audio.id && (
                  <div className="mt-4 p-3 rounded-xl" style={{ background: `${audio.color}10`, border: `1px solid ${audio.color}20` }}>
                    <p className="text-xs text-[#9B93C4] leading-relaxed">
                      🎵 找一个舒适的姿势，闭上眼睛，深呼吸，让心屿引导你进入内心的平静之地...
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Crisis support */}
        <div className="p-5 rounded-2xl" style={{ background: 'rgba(224,92,122,0.08)', border: '1px solid rgba(224,92,122,0.2)' }}>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(244,162,97,0.2)' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F4A261" strokeWidth="2">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.5a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2.69h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 10a16 16 0 0 0 6 6l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21.73 17z" />
              </svg>
            </div>
            <div>
              <h4 className="text-sm font-medium text-[#EDE9F6] mb-1">如果你现在很难过</h4>
              <p className="text-xs text-[#9B93C4] leading-relaxed">
                心理援助热线：<span className="text-[#E05C7A] font-medium">400-161-9995</span>（全天24小时）
                <br />北京心理危机研究与干预中心：<span className="text-[#E05C7A] font-medium">010-82951332</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
