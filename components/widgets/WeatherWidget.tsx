"use client";

import { useState, useEffect } from 'react';

interface WeatherData {
  temperature: number;
  condition: string;
  location: string;
}

export default function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    // 1. Get Location
    if (!navigator.geolocation) {
        setLoading(false);
        return;
    }

    const fetchWeather = async (latitude: number, longitude: number) => {
        try {
            // 2. Fetch Weather from Open-Meteo (Free, no key)
            const res = await fetch(
                `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,is_day&timezone=auto`
            );
            const data = await res.json();
            
            if (data.current) {
                const code = data.current.weather_code;
                setWeather({
                    temperature: Math.round(data.current.temperature_2m),
                    condition: getWeatherLabel(code),
                    location: 'Current Location', 
                });
            }
        } catch (e) {
            console.error(e);
            setError(true);
        } finally {
            setLoading(false);
        }
    };

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const { latitude, longitude } = position.coords;
            fetchWeather(latitude, longitude);

            // Refresh every 30 minutes
            const intervalId = setInterval(() => {
                fetchWeather(latitude, longitude);
            }, 30 * 60 * 1000);

            // Cleanup interval on unmount
            return () => clearInterval(intervalId);
        },
        (err) => {
            console.error(err);
             // Default to Beijing if permission denied
             setWeather({ temperature: 0, condition: '未知', location: 'N/A' }); 
             setLoading(false);
        }
    );
  }, []);

  const getWeatherLabel = (code: number) => {
      // WMO Weather interpretation codes (WW)
      if (code === 0) return '晴';
      if (code <= 3) return '多云';
      if (code <= 48) return '雾';
      if (code <= 67) return '雨';
      if (code <= 77) return '雪';
      if (code <= 82) return '暴雨';
      if (code <= 86) return '雪';
      if (code <= 99) return '雷暴';
      return '未知';
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-zinc-600 animate-pulse">
        <span className="text-[10px] font-mono">定位中...</span>
      </div>
    );
  }

  if (error || !weather) return (
      <div className="text-[10px] text-zinc-600">Weather Unavailable</div>
  );

  return (
    <div className="flex items-center gap-4 group cursor-default">
      <div className="flex flex-col items-end">
        <span className="text-2xl font-bold leading-none tracking-tighter">
          {weather.temperature}°
        </span>
        <span className="text-[10px] text-zinc-500 font-medium tracking-widest uppercase mt-1">
          {weather.condition}
        </span>
      </div>
      
      <div className="h-8 w-px bg-zinc-800/50"></div>
      
      <div className="flex flex-col justify-center">
        <span className="text-sm font-bold text-zinc-300">
          {weather.condition}
        </span>
        <span className="text-[10px] text-zinc-600 font-mono">
          CURRENT
        </span>
      </div>
    </div>
  );
}
