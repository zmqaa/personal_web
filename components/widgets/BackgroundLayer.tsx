"use client";

import { useEffect, useState } from 'react';

interface BackgroundConfig {
  type: 'solid' | 'gradient' | 'image';
  value: string;
  values?: string[]; // 支持多图
  interval?: number; // 切换间隔（秒）
  opacity: number;
  blur: number;
}

export default function BackgroundLayer() {
  const [config, setConfig] = useState<BackgroundConfig | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hp, setHp] = useState<number>(100); // 默认 100 HP

  useEffect(() => {
    const loadConfig = () => {
      const saved = localStorage.getItem('app-background-config');
      if (saved) {
        const parsed = JSON.parse(saved);
        setConfig(parsed);
        setCurrentIndex(0);
      }
      
      const savedHp = localStorage.getItem('app-last-hp');
      if (savedHp) setHp(Number(savedHp));
    };

    loadConfig();

    const handleUpdate = (e: any) => {
      setConfig(e.detail);
      setCurrentIndex(0);
    };

    const handleHpUpdate = (e: any) => {
      setHp(e.detail);
      localStorage.setItem('app-last-hp', e.detail.toString());
    };

    window.addEventListener('background-changed', handleUpdate);
    window.addEventListener('hp-updated', handleHpUpdate);
    return () => {
      window.removeEventListener('background-changed', handleUpdate);
      window.removeEventListener('hp-updated', handleHpUpdate);
    };
  }, []);

  // 轮播逻辑
  useEffect(() => {
    if (config?.type === 'image' && config.values && config.values.length > 1) {
      const timer = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % config.values!.length);
      }, (config.interval || 60) * 1000);
      return () => clearInterval(timer);
    }
  }, [config]);

  if (!config) return null;

  const currentImageUrl = config.type === 'image' 
    ? (config.values && config.values.length > 0 ? config.values[currentIndex] : config.value)
    : '';

  // 动态天空逻辑：根据时间计算亮度和元素
  const hour = new Date().getHours();
  const isNight = hour < 6 || hour > 18;
  const skyIntensity = isNight ? 0.3 : 0.8; 

  // 情绪表现：根据财务 HP 调整色调
  // HP > 80: 活力金, 60-80: 正常, 40-60: 忧郁蓝, < 40: 枯萎灰
  const moodFilter = hp > 80 
    ? 'sepia(0.2) saturate(1.2) brightness(1.1)' 
    : hp < 40 
      ? 'grayscale(0.6) brightness(0.8)' 
      : 'none';

  return (
    <div className="fixed inset-0 -z-50 pointer-events-none overflow-hidden surface-background">
      {/* 基础背景色 */}
      <div className="absolute inset-0 bg-zinc-950" />
      
      {config.type === 'image' && currentImageUrl && (
        <>
            {/* 使用两个层实现平滑交叉淡入淡出 */}
            <div 
              className="absolute inset-0 bg-cover bg-center transition-all duration-[2000ms] ease-in-out"
              style={{
                  backgroundImage: `url(${currentImageUrl})`,
                  opacity: (config.opacity ?? 0.5) * (isNight ? 0.6 : 1), // 晚上降低图片亮度
                  filter: `blur(${config.blur ?? 0}px) brightness(${isNight ? 0.4 : 0.8}) ${moodFilter}`,
                  transform: 'scale(1.05)'
              }}
            />
            {/* 动态天空覆盖层 */}
            <div 
              className={`absolute inset-0 transition-colors duration-[5000ms] ${
                isNight 
                  ? (hp < 40 ? 'bg-slate-900/40' : 'bg-indigo-950/20')
                  : (hp > 80 ? 'bg-yellow-500/10' : 'bg-orange-500/10')
              }`} 
            />
            
            {/* 模拟太阳/月亮光辉 */}
            <div 
              className="absolute w-[500px] h-[500px] rounded-full blur-[120px] transition-all duration-[5000ms]"
              style={{
                top: isNight ? '10%' : '15%',
                right: isNight ? '10%' : '20%',
                background: isNight 
                  ? 'radial-gradient(circle, rgba(200,200,255,0.15) 0%, transparent 70%)' // 月光
                  : hp > 80 
                    ? 'radial-gradient(circle, rgba(255,220,100,0.3) 0%, transparent 70%)' // 强力阳光
                    : 'radial-gradient(circle, rgba(255,200,100,0.2) 0%, transparent 70%)', // 普通阳光
                opacity: hp < 40 ? skyIntensity * 0.5 : skyIntensity
              }}
            />

            {/* 叠加层：确保文字依然清晰 */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80" />
            <div className="absolute inset-0 bg-black/20" />
        </>
      )}


      {config.type === 'gradient' && (
        <div className={`absolute inset-0 bg-gradient-to-br ${config.value} opacity-40`} />
      )}

      {config.type === 'solid' && (
        <div className="absolute inset-0" style={{ backgroundColor: config.value }} />
      )}
    </div>
  );
}
