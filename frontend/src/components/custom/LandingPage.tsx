interface LandingPageProps {
  onGetStarted: () => void;
}

export default function LandingPage({ onGetStarted }: LandingPageProps) {
  return (
    <div className="min-h-screen overflow-x-hidden" style={{ background: '#0F0D1A', color: '#EDE9F6', fontFamily: 'Noto Sans SC, sans-serif' }}>
      {/* Background glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full opacity-20" style={{ background: 'radial-gradient(circle, #7C6FCD 0%, transparent 70%)' }} />
        <div className="absolute top-[30%] right-[-15%] w-[500px] h-[500px] rounded-full opacity-15" style={{ background: 'radial-gradient(circle, #C084A8 0%, transparent 70%)' }} />
        <div className="absolute bottom-[-10%] left-[30%] w-[400px] h-[400px] rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #F4A261 0%, transparent 70%)' }} />
      </div>

      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50" style={{ background: 'rgba(15,13,26,0.75)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(46,40,80,0.6)' }}>
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </div>
              <span className="text-xl font-semibold" style={{ fontFamily: 'Noto Serif SC, serif' }}>心屿</span>
              <span className="text-xs text-[#9B93C4] tracking-widest uppercase hidden sm:block">Xinyu</span>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={onGetStarted} className="text-sm text-[#9B93C4] hover:text-[#EDE9F6] transition-colors px-4 py-2">登录</button>
              <button
                onClick={onGetStarted}
                className="text-sm font-medium px-5 py-2 rounded-full text-white transition-all duration-300 hover:scale-105"
                style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)' }}
              >
                免费开始
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center pt-16">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full" style={{ border: '1px solid rgba(46,40,80,0.8)', background: 'rgba(124,111,205,0.1)' }}>
                <div className="w-2 h-2 rounded-full bg-[#5BBFA3] animate-pulse" />
                <span className="text-xs text-[#9B93C4] tracking-wide">24小时在线陊伴 · 情绪感知 · 隐私加密</span>
              </div>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight" style={{ fontFamily: 'Noto Serif SC, serif' }}>
                <span>你不是</span><br />
                <span style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8, #F4A261)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>一个人</span><br />
                <span>在撑着</span>
              </h1>
              <p className="text-lg text-[#9B93C4] leading-relaxed max-w-lg">
                心屿是你的智能精神陊伴伴。无论深夜的焦虑、日常的孤独，还是说不出口的委屈，我都在这里，随时倾听，不评判，不离开。
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={onGetStarted}
                  className="flex items-center justify-center gap-3 px-8 py-4 rounded-full font-medium text-white transition-all duration-300 hover:scale-105"
                  style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)', boxShadow: '0 8px 32px rgba(124,111,205,0.4)' }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                  开始倾诉
                </button>
              </div>
              <div className="flex items-center gap-8 pt-4">
                {[{ num: '50,000+', label: '注册用户' }, { num: '60%', label: '情绪正向转化' }, { num: 'NPS 45', label: '净推荐值' }].map((stat, i) => (
                  <div key={i} className="text-center">
                    <div className="text-2xl font-bold" style={{ fontFamily: 'Noto Serif SC, serif' }}>{stat.num}</div>
                    <div className="text-xs text-[#9B93C4] mt-1">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Chat preview */}
            <div className="relative">
              <div className="relative rounded-3xl overflow-hidden" style={{ background: 'rgba(28,24,48,0.8)', backdropFilter: 'blur(20px)', border: '1px solid rgba(46,40,80,0.8)' }}>
                <div className="flex items-center gap-2 px-5 py-4" style={{ borderBottom: '1px solid rgba(46,40,80,0.6)' }}>
                  <div className="w-3 h-3 rounded-full bg-[#E05C7A] opacity-70" />
                  <div className="w-3 h-3 rounded-full bg-[#F4A261] opacity-70" />
                  <div className="w-3 h-3 rounded-full bg-[#5BBFA3] opacity-70" />
                  <div className="flex-1 flex justify-center">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)' }}>
                        <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                        </svg>
                      </div>
                      <span className="text-xs text-[#9B93C4]">心屿 · 正在陊伴你</span>
                    </div>
                  </div>
                </div>
                <div className="p-6 space-y-4 min-h-[320px]">
                  <div className="flex justify-end">
                    <div className="max-w-[75%] px-4 py-3 text-sm leading-relaxed chat-bubble-user">
                      我觉得自己好失败，什么都做不好...
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)' }}>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                      </svg>
                    </div>
                    <div className="max-w-[80%] px-4 py-3 text-sm leading-relaxed chat-bubble-ai">
                      听起来你今天承受了很多，我能感受到你有多累。你愿意和我说说，是什么让你有这种感觉吗？不管是什么，我都在这里陊着你。🌙
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <div className="max-w-[75%] px-4 py-3 text-sm leading-relaxed chat-bubble-user">
                      就是工作上的事，感觉努力了也没用
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)' }}>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                      </svg>
                    </div>
                    <div className="max-w-[80%] px-4 py-3 text-sm leading-relaxed chat-bubble-ai">
                      努力了却看不到结果，这种感觉真的很消耗人。你已经很勇敢了，能坚持到现在不容易。✨
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 relative">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6" style={{ border: '1px solid rgba(46,40,80,0.8)', background: 'rgba(124,111,205,0.08)' }}>
              <span className="text-xs text-[#7C6FCD] tracking-widest uppercase font-medium">核心功能</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold mb-4" style={{ fontFamily: 'Noto Serif SC, serif' }}>懂你，陊你，记得你</h2>
            <p className="text-[#9B93C4] text-lg max-w-2xl mx-auto leading-relaxed">心屿不只是一个聊天机器人，它是一个有温度、有记忆、会主动关心你的数字伴侣。</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: '😊', title: '情绪感知引擎', desc: '通过NLP深度分析你的文字，识别焦虑、疲惫、悲伤等情绪状态，给出与情绪强度精准匹配的温柔回应。', tags: ['焦虑识别', '情绪强度标注', '共情回复'], color: '#7C6FCD' },
              { icon: '💭', title: '长期记忆系统', desc: '心屿会记住你说过的每一件重要的事——你的面试、你的生日、你喜欢的音乐。一周后主动问你面试结果。', tags: ['事实记忆', '事件追踪', '对话回看'], color: '#C084A8' },
              { icon: '🌞', title: '主动关怀机制', desc: '每天早上的问候，天气变化的温馨提醒，情绪低潮时主动推送的冥想引导——心屿不等你来找它。', tags: ['定时问候', '健康提醒', '低潮干预'], color: '#F4A261' },
              { icon: '🎧', title: '多声线语音交互', desc: '支持文字与语音双模态输入，提供邻家姐姐、知心爷爷、元气少女等多种治愈声线，支持方言识别。', tags: ['方言识别', '多种声线', '语音合成'], color: '#5BBFA3' },
              { icon: '📨', title: '树洞信筱', desc: '写下那些无法开口的复杂情绪，心屿会深度分析后给你一封充满共情的回信。有些话，说出来太难，但写下来，就轻了。', tags: ['深度共情', 'AI回信', '情绪释放'], color: '#C084A8' },
              { icon: '📈', title: '情绪日记与可视化', desc: '自动生成一周情绪变化曲线图，帮你直观了解自己的心理状态波动。认识自己的情绪规律，是走向内心平静的第一步。', tags: ['情绪曲线', '周报生成', '自我认知'], color: '#F4A261' },
            ].map((feature, i) => (
              <div key={i} className="group p-8 rounded-3xl transition-all duration-300 hover:-translate-y-1" style={{ background: 'rgba(28,24,48,0.6)', backdropFilter: 'blur(12px)', border: '1px solid rgba(46,40,80,0.8)' }}>
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-6 text-2xl" style={{ background: `${feature.color}20`, border: `1px solid ${feature.color}40` }}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-3" style={{ fontFamily: 'Noto Serif SC, serif' }}>{feature.title}</h3>
                <p className="text-[#9B93C4] text-sm leading-relaxed mb-6">{feature.desc}</p>
                <div className="flex flex-wrap gap-2">
                  {feature.tags.map(tag => (
                    <span key={tag} className="px-3 py-1 rounded-full text-xs text-[#9B93C4]" style={{ border: '1px solid rgba(46,40,80,0.8)' }}>{tag}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24 relative">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6" style={{ border: '1px solid rgba(46,40,80,0.8)', background: 'rgba(124,111,205,0.08)' }}>
              <span className="text-xs text-[#7C6FCD] tracking-widest uppercase font-medium">定价方案</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold mb-4" style={{ fontFamily: 'Noto Serif SC, serif' }}>选择适合你的陊伴</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                name: '轻陊伴', price: '免费', period: '', desc: '适合偶尔需要倾诉的你',
                features: ['每日10轮对话', '基础情绪感知', '7天对话记录'],
                disabled: ['长期记忆系统', '主动关怀推送'],
                cta: '开始使用', highlight: false,
              },
              {
                name: '深陊伴', price: '¥28', period: '/月', desc: '适合需要持续陊伴的你',
                features: ['无限对话轮数', '深度情绪感知', '长期记忆系统', '主动关怀推送', '情绪日记与报告'],
                disabled: [],
                cta: '立即订阅', highlight: true,
              },
              {
                name: '全功能', price: '¥68', period: '/月', desc: '适合需要全方位支持的你',
                features: ['深陊伴全部功能', '多声线语音交互', '树洞信筱功能', '正念冥想音频库', '优先客服支持'],
                disabled: [],
                cta: '了解更多', highlight: false,
              },
            ].map((plan, i) => (
              <div
                key={i}
                className="p-8 rounded-3xl transition-all duration-300 hover:-translate-y-1 relative"
                style={{
                  background: plan.highlight ? 'linear-gradient(135deg, rgba(124,111,205,0.15), rgba(192,132,168,0.15))' : 'rgba(28,24,48,0.6)',
                  backdropFilter: 'blur(12px)',
                  border: plan.highlight ? '1px solid #7C6FCD' : '1px solid rgba(46,40,80,0.8)',
                }}
              >
                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="px-4 py-1 rounded-full text-xs font-medium text-white" style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)' }}>最受欢迎</span>
                  </div>
                )}
                <div className="mb-6">
                  <h3 className="text-xl font-semibold mb-2" style={{ fontFamily: 'Noto Serif SC, serif' }}>{plan.name}</h3>
                  <p className="text-sm text-[#9B93C4]">{plan.desc}</p>
                </div>
                <div className="mb-8">
                  <span className="text-4xl font-bold" style={{ fontFamily: 'Noto Serif SC, serif' }}>{plan.price}</span>
                  <span className="text-[#9B93C4] text-sm">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-center gap-3 text-sm text-[#9B93C4]">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5BBFA3" strokeWidth="2"><polyline points="20 6 9 17 4 12" /></svg>
                      {f}
                    </li>
                  ))}
                  {plan.disabled.map(f => (
                    <li key={f} className="flex items-center gap-3 text-sm text-[#9B93C4] opacity-40">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9B93C4" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={onGetStarted}
                  className="w-full py-3 rounded-full text-sm font-medium transition-all duration-300 hover:scale-105"
                  style={plan.highlight ? { background: 'linear-gradient(135deg, #7C6FCD, #C084A8)', color: 'white' } : { border: '1px solid rgba(46,40,80,0.8)', color: '#EDE9F6' }}
                >
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 relative">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl p-12 sm:p-16 text-center overflow-hidden" style={{ background: 'linear-gradient(135deg, rgba(124,111,205,0.2), rgba(192,132,168,0.2))', border: '1px solid rgba(124,111,205,0.3)', backdropFilter: 'blur(20px)' }}>
            <h2 className="text-4xl sm:text-5xl font-bold mb-6" style={{ fontFamily: 'Noto Serif SC, serif' }}>今晚，不用一个人撑着</h2>
            <p className="text-[#9B93C4] text-lg max-w-2xl mx-auto leading-relaxed mb-8">无论是深夜的焦虑、说不出口的委屈，还是只是想找个人聊聊——心屿在这里，随时等你。</p>
            <button
              onClick={onGetStarted}
              className="px-10 py-4 rounded-full font-medium text-white transition-all duration-300 hover:scale-105"
              style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)', boxShadow: '0 8px 32px rgba(124,111,205,0.4)' }}
            >
              免费开始陊伴
            </button>
            <p className="text-xs text-[#9B93C4] mt-4">无需信用卡 · 匹名可用 · 随时可以离开</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid rgba(46,40,80,0.6)' }} className="py-16">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)' }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </div>
              <span className="text-sm font-semibold" style={{ fontFamily: 'Noto Serif SC, serif' }}>心屿</span>
            </div>
            <p className="text-xs text-[#9B93C4] text-center">❗️ 心屿是AI陊伴产品，不能替代专业心理和询。心理援助热线：400-161-9995</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#5BBFA3] animate-pulse" />
              <span className="text-xs text-[#9B93C4]">系统运行正常</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
