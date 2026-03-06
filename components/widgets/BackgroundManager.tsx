"use client";

import { useState, useEffect } from 'react';

interface BackgroundConfig {
  type: 'solid' | 'gradient' | 'image';
  value: string;
  values?: string[];
  interval?: number;
  opacity: number;
  blur: number;
}

const presets = [
  { name: '纯黑', config: { type: 'solid' as const, value: '#000000', opacity: 1, blur: 0 } },
  { name: '深灰', config: { type: 'solid' as const, value: '#18181b', opacity: 1, blur: 0 } },
  { name: '渐变1', config: { type: 'gradient' as const, value: 'from-zinc-900 via-black to-zinc-900', opacity: 1, blur: 0 } },
  { name: '渐变2', config: { type: 'gradient' as const, value: 'from-black via-zinc-800 to-black', opacity: 1, blur: 0 } },
];

interface BackgroundManagerProps {
  onClose: () => void;
}

export default function BackgroundManager({ onClose }: BackgroundManagerProps) {
  const [activeTab, setActiveTab] = useState<'preset' | 'custom' | 'image' | 'anime'>('preset');
  const [customImages, setCustomImages] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [rotationInterval, setRotationInterval] = useState(60);
  const [opacity, setOpacity] = useState(0.5);
  const [blur, setBlur] = useState(0);
  const [animeCovers, setAnimeCovers] = useState<{title: string, coverUrl: string}[]>([]);

  useEffect(() => {
    // 加载当前设置
    const saved = localStorage.getItem('app-background-config');
    if (saved) {
      const config = JSON.parse(saved) as BackgroundConfig;
      if (config.type === 'image') {
        setCustomImages(config.values || (config.value ? [config.value] : []));
      }
      setOpacity(config.opacity ?? 0.5);
      setBlur(config.blur ?? 0);
      setRotationInterval(config.interval ?? 60);
    }
    // ... (anime covers loading stays same)

    // 预加载收藏的番剧封面
    fetch('/api/anime')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setAnimeCovers(data.filter(a => a.coverUrl).map(a => ({
            title: a.title,
            coverUrl: a.coverUrl
          })));
        }
      });
  }, []);

  const applyBackground = (config: BackgroundConfig) => {
    localStorage.setItem('app-background-config', JSON.stringify(config));
    // 触发全局自定义事件
    window.dispatchEvent(new CustomEvent('background-changed', { detail: config }));
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl w-full max-w-2xl mx-4 max-h-[90vh] flex flex-col overflow-hidden">
        {/* 头部 */}
        <div className="flex items-center justify-between p-6 border-b border-zinc-800 flex-shrink-0">
          <h2 className="text-2xl font-bold">背景设置</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center hover:bg-zinc-800 rounded-lg transition"
          >
            ✕
          </button>
        </div>

        {/* 标签页 */}
        <div className="flex border-b border-zinc-800 flex-shrink-0">
          {[
            { id: 'preset', label: '预设' },
            { id: 'image', label: '图片URL' },
            { id: 'anime', label: '追番封面' },
            { id: 'custom', label: '自定义' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-6 py-3 font-medium transition ${
                activeTab === tab.id
                  ? 'text-white border-b-2 border-white'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 内容区 */}
        <div className="p-6 overflow-y-auto flex-grow">
          {/* 通用控制：透明度和模糊度 */}
          <div className="mb-8 grid grid-cols-2 gap-6 bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
            <div>
              <label className="block text-sm font-medium mb-2 text-zinc-400">
                透明度 ({Math.round(opacity * 100)}%)
              </label>
              <input 
                type="range" 
                min="0" max="1" step="0.05" 
                value={opacity}
                onChange={(e) => setOpacity(parseFloat(e.target.value))}
                className="w-full accent-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 text-zinc-400">
                模糊度 ({blur}px)
              </label>
              <input 
                type="range" 
                min="0" max="20" step="1" 
                value={blur}
                onChange={(e) => setBlur(parseInt(e.target.value))}
                className="w-full accent-white"
              />
            </div>
          </div>

          {activeTab === 'preset' && (
            <div className="grid grid-cols-2 gap-4">
              {presets.map((preset) => (
                <button
                  key={preset.name}
                  className="h-32 rounded-lg border-2 border-zinc-800 hover:border-white transition relative overflow-hidden group"
                  onClick={() => {
                    applyBackground({ ...preset.config, opacity, blur });
                  }}
                >
                  <div
                    className={
                      preset.config.type === 'gradient'
                        ? `absolute inset-0 bg-gradient-to-br ${preset.config.value}`
                        : 'absolute inset-0'
                    }
                    style={
                      preset.config.type === 'solid'
                        ? { backgroundColor: preset.config.value }
                        : undefined
                    }
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition">
                    <span className="font-medium">{preset.name}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {activeTab === 'image' && (
            <div className="space-y-6">
              <div className="space-y-4">
                <label className="block text-sm font-medium text-zinc-400">
                  添加背景图片 URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && newImageUrl) {
                            setCustomImages([...customImages, newImageUrl]);
                            setNewImageUrl('');
                        }
                    }}
                    placeholder="粘贴 https://... 图片链接"
                    className="flex-grow px-4 py-2 bg-zinc-900 border border-zinc-700 rounded-lg focus:border-primary focus:outline-none text-sm transition-colors"
                  />
                  <button
                    onClick={() => {
                      if (newImageUrl) {
                        setCustomImages([...customImages, newImageUrl]);
                        setNewImageUrl('');
                      }
                    }}
                    className="px-4 py-2 bg-zinc-800 text-white rounded-lg hover:bg-zinc-700 transition"
                  >
                    添加
                  </button>
                </div>
              </div>

              {customImages.length > 0 && (
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-zinc-400">图片列表 ({customImages.length})</label>
                        {customImages.length > 1 && (
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] text-zinc-500 text-nowrap">轮播间隔(秒)</span>
                                <input 
                                    type="number" 
                                    value={rotationInterval}
                                    onChange={(e) => setRotationInterval(parseInt(e.target.value) || 10)}
                                    className="w-16 px-2 py-1 bg-zinc-900 border border-zinc-700 rounded text-xs"
                                />
                            </div>
                        )}
                    </div>
                    <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto p-2 bg-zinc-900/30 rounded-lg border border-zinc-800/50">
                        {customImages.map((src, idx) => (
                            <div key={idx} className="aspect-video relative rounded border border-zinc-700 overflow-hidden group">
                                <img src={src} className="w-full h-full object-cover" alt="" />
                                <button 
                                    onClick={() => setCustomImages(customImages.filter((_, i) => i !== idx))}
                                    className="absolute inset-0 bg-red-500/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs text-white"
                                >
                                    删除
                                </button>
                            </div>
                        ))}
                    </div>
                    
                    <button
                        onClick={() => {
                            if (customImages.length > 0) {
                                applyBackground({ 
                                    type: 'image', 
                                    value: customImages[0], 
                                    values: customImages,
                                    interval: rotationInterval,
                                    opacity, 
                                    blur 
                                });
                                // 提示用户已应用
                                alert('背景设置已生效');
                            }
                        }}
                        className="w-full py-3 bg-primary text-white rounded-xl hover:bg-primary/90 transition shadow-lg shadow-primary/20 font-bold"
                    >
                        立即应用设置
                    </button>
                </div>
              )}

              <p className="text-[11px] text-zinc-500 leading-relaxed italic border-l-2 border-zinc-800 pl-3">
                技巧：如果你填入多张图，系统会自动按设定的时间间隔进行轮播。建议使用同一个网站的图以免加载速度差异过大。
              </p>
            </div>
          )}


          {activeTab === 'anime' && (
            <div className="grid grid-cols-3 gap-3">
              {animeCovers.length > 0 ? (
                animeCovers.map((anime, index) => (
                  <button
                    key={`${anime.title}-${index}`}
                    onClick={() => applyBackground({ type: 'image', value: anime.coverUrl, opacity, blur })}
                    className="aspect-[3/4] rounded-lg border border-zinc-800 hover:border-white transition overflow-hidden group relative"
                  >
                    <img 
                      src={anime.coverUrl} 
                      alt={anime.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-end p-2">
                      <span className="text-[10px] truncate">{anime.title}</span>
                    </div>
                  </button>
                ))
              ) : (
                <div className="col-span-3 text-center py-8 text-zinc-500">
                  暂无带封面的追番记录
                </div>
              )}
            </div>
          )}

          {activeTab === 'custom' && (
            <div className="text-center text-zinc-500 py-8">
              自定义配色功能开发中...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

