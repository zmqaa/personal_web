"use client";

import { useState } from 'react';
import { ArrowPathIcon, SignalIcon, WifiIcon } from '@heroicons/react/24/outline';

export default function NetworkWidget() {
  const [loading, setLoading] = useState(false);
  const [ping, setPing] = useState<number | null>(null);
  const [downloadSpeed, setDownloadSpeed] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);

  const startTest = async () => {
    setLoading(true);
    setPing(null);
    setDownloadSpeed(null);
    setProgress(0);

    try {
      // 1. Measure Latency (Ping) - Average of 3
      let totalPing = 0;
      for(let i=0; i<3; i++) {
          const start = performance.now();
          await fetch(`https://speed.cloudflare.com/__down?bytes=0&t=${Date.now()}`, { cache: 'no-store' });
          totalPing += (performance.now() - start);
          setProgress(5 + (i * 5)); // 5, 10, 15
      }
      setPing(Math.round(totalPing / 3));

      // 2. Measure Download Speed (Duration based)
      // Test for approximately 5-8 seconds
      const TEST_DURATION = 5000; 
      const startTime = performance.now();
      let loadedBytes = 0;
      let lastUpdate = startTime;

      // Start with 1MB chunks, increase if fast
      let chunkSize = 1024 * 1024; 

      while (performance.now() - startTime < TEST_DURATION) {
          const chunkStart = performance.now();
          await fetch(`https://speed.cloudflare.com/__down?bytes=${chunkSize}&t=${Date.now()}`, { cache: 'no-store' });
          const chunkEnd = performance.now();
          
          loadedBytes += chunkSize;
          const duration = (chunkEnd - startTime) / 1000; // Total duration so far
          
          // Current speed estimate
          const currentBps = (loadedBytes * 8) / duration;
          const currentMbps = currentBps / (1024 * 1024);
          
          setDownloadSpeed(Number(currentMbps.toFixed(1)));
          
          // Progress based on time
          const timeProgress = Math.min(95, 20 + ((chunkEnd - startTime) / TEST_DURATION) * 80);
          setProgress(timeProgress);

          // Adaptive chunk size: if request took < 200ms, double size for next request
          // This helps saturate high bandwidth connections
          if (chunkEnd - chunkStart < 200) {
              chunkSize = Math.min(chunkSize * 2, 50 * 1024 * 1024); // Cap at 50MB
          }
      }
      
      setProgress(100);

    } catch (e) {
      console.error(e);
      setPing(-1); 
    } finally {
      setLoading(false);
    }
  };

  const getPingColor = (ms: number) => {
    if (ms < 50) return 'text-green-400';
    if (ms < 100) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="bg-zinc-900/50 border border-white/10 rounded-xl p-6 relative overflow-hidden group h-full flex flex-col justify-center">
      <div className="flex justify-between items-start mb-12">
        <div>
          <h3 className="font-bold text-lg text-zinc-200 flex items-center gap-2">
            <SignalIcon className="w-5 h-5 text-blue-400" />
            网络测速仪
          </h3>
          <p className="text-xs text-zinc-500 mt-1">基于 Cloudflare Global Network</p>
        </div>
        <button 
          onClick={startTest} 
          disabled={loading}
          className={`p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all ${loading ? 'animate-spin cursor-not-allowed' : 'hover:rotate-180'}`}
        >
          <ArrowPathIcon className="w-5 h-5 text-zinc-400" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Latency Section */}
        <div className="bg-black/20 rounded-lg p-4 flex flex-col justify-center items-center relative overflow-hidden">
          <span className="text-zinc-500 text-xs uppercase font-bold mb-1">Ping 延迟</span>
          <div className="flex items-baseline gap-1">
             {ping === null ? (
               <span className="text-2xl font-mono text-zinc-600">-</span>
             ) : ping === -1 ? (
               <span className="text-xl text-red-500">Error</span>
             ) : (
               <span className={`text-4xl font-mono font-bold ${getPingColor(ping)} animate-in zoom-in`}>{ping}</span>
             )}
             <span className="text-xs text-zinc-500">ms</span>
          </div>
          {loading && !ping && (
             <div className="absolute bottom-0 left-0 h-1 bg-blue-500/50 w-full animate-pulse" />
          )}
        </div>

        {/* Speed Section */}
        <div className="bg-black/20 rounded-lg p-4 flex flex-col justify-center items-center relative overflow-hidden">
          <span className="text-zinc-500 text-xs uppercase font-bold mb-1">下载带宽</span>
          <div className="flex items-baseline gap-1">
              {downloadSpeed === null ? (
               <span className="text-2xl font-mono text-zinc-600">-</span>
             ) : (
               <span className="text-4xl font-mono font-bold text-blue-400 animate-in zoom-in transition-all duration-300">{downloadSpeed}</span>
             )}
             <span className="text-xs text-zinc-500">Mbps</span>
          </div>
           <div className="absolute bottom-0 left-0 h-1 bg-zinc-800 w-full">
                {loading && (
                    <div 
                        className="h-full bg-blue-500 transition-all duration-300 ease-out"
                        style={{ width: `${progress}%` }}
                    />
                )}
           </div>
        </div>
      </div>
    </div>
  );
}
