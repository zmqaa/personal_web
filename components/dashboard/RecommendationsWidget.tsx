"use client";

import { useEffect, useState } from 'react';
import { AnimeRecord, RecommendationItem } from '@/lib/dashboard-types';

interface RecommendationsWidgetProps {
    animeList: AnimeRecord[];
    preferredTags?: string[];
}

export default function RecommendationsWidget({ animeList, preferredTags = [] }: RecommendationsWidgetProps) {
    const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);
    const [recType, setRecType] = useState<'seasonal' | 'ai'>('seasonal');
    const [isAiLoading, setIsAiLoading] = useState(false);

    useEffect(() => {
        const tagAffinity = (tags: string[] | undefined) => {
            if (!tags || tags.length === 0 || preferredTags.length === 0) return 0;
            const tagSet = new Set(preferredTags.map((t) => t.toLowerCase()));
            return tags.reduce((score, tag, idx) => {
                const normalized = tag.toLowerCase();
                if (!tagSet.has(normalized)) return score;
                const weight = preferredTags.length - preferredTags.findIndex((t) => t.toLowerCase() === normalized);
                return score + Math.max(1, weight) * (1 - idx * 0.05);
            }, 0);
        };

        const processSeasonalData = (data: any[]) => {
            const filtered = data
                .filter((anime: any) =>
                    !animeList.some(
                        (my) =>
                            my.title.includes(anime.title) ||
                            (anime.title_japanese && my.title.includes(anime.title_japanese))
                    )
                )
                .map((anime: any) => ({
                    id: String(anime.mal_id),
                    title: anime.title,
                    title_japanese: anime.title_japanese,
                    imageUrl: anime.images?.jpg?.image_url,
                    score: anime.score,
                    type: 'seasonal' as const,
                    tags: anime.genres?.map((g: any) => g.name),
                }))
                .sort((a, b) => tagAffinity(b.tags) - tagAffinity(a.tags))
                .slice(0, 3);

            setRecommendations(filtered);
        };

        const fetchRecommendations = async (silent = false) => {
            if (recType === 'seasonal') {
                const cached = sessionStorage.getItem('jikan_seasonal_cache');
                const cachedTime = sessionStorage.getItem('jikan_seasonal_time');
                const isFresh = cachedTime && Date.now() - parseInt(cachedTime || '0', 10) < 1000 * 60 * 60;

                if (cached && isFresh) {
                    const data = JSON.parse(cached);
                    processSeasonalData(data);
                    return;
                }

                try {
                    const res = await fetch('https://api.jikan.moe/v4/seasons/now?filter=tv&sfw&limit=15');
                    const data = await res.json();
                    if (data.data) {
                        sessionStorage.setItem('jikan_seasonal_cache', JSON.stringify(data.data));
                        sessionStorage.setItem('jikan_seasonal_time', Date.now().toString());
                        processSeasonalData(data.data);
                    }
                } catch (e) {
                    console.error('Failed to fetch recommendations', e);
                }
            } else {
                if (!silent) setIsAiLoading(true);
                try {
                    const res = await fetch('/api/recommendations');
                    const data = await res.json();

                    if (data.items && data.items.length > 0) {
                        const mapped = data.items.map((rec: any, i: number) => ({
                            id: `ai-${i}`,
                            title: rec.title,
                            synopsis: rec.reason,
                            type: 'ai' as const,
                            tags: rec.tags,
                            imageUrl: rec.imageUrl || '',
                        }));

                        setRecommendations(mapped.sort((a, b) => tagAffinity(b.tags) - tagAffinity(a.tags)));
                    } else if (!silent) {
                        setRecommendations([]);
                    }
                } catch (e) {
                    console.error(e);
                } finally {
                    if (!silent) setIsAiLoading(false);
                }
            }
        };

        fetchRecommendations(false);

        let interval: NodeJS.Timeout | undefined;
        if (recType === 'ai') {
            interval = setInterval(() => {
                fetchRecommendations(true);
            }, 30000);
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [animeList, recType, preferredTags]);

    return (
        <div className="glass-panel p-5 rounded-xl space-y-4 min-h-[300px]">
            <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium flex items-center gap-2 text-zinc-200">
                    <span className="text-lg">🔥</span>
                    本季热门推荐
                </h2>
                {preferredTags.length > 0 && (
                    <div className="flex flex-wrap gap-1 text-[10px] text-zinc-500">
                        <span className="uppercase tracking-widest">偏好:</span>
                        {preferredTags.slice(0, 3).map((tag) => (
                            <span key={tag} className="px-2 py-0.5 rounded-full bg-white/5 border border-white/5 text-zinc-400">
                                #{tag}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {isAiLoading ? (
                <div className="h-40 flex flex-col items-center justify-center text-zinc-500 animate-pulse">
                    <span className="text-2xl mb-2">🔮</span>
                    <p className="text-xs">AI 正在分析你的观看历史...</p>
                </div>
            ) : recommendations.length > 0 ? (
                <div className="space-y-3">
                    {recommendations.map((anime) => (
                        <div
                            key={anime.id}
                            className="flex gap-3 group hover:bg-white/5 p-2 -mx-2 rounded-lg transition-colors cursor-pointer"
                            onClick={() => {
                                if (anime.type === 'seasonal') window.open(`https://myanimelist.net/anime/${anime.id}`, '_blank');
                            }}
                        >
                            <div className="w-12 h-16 rounded overflow-hidden flex-shrink-0 bg-zinc-800 relative flex items-center justify-center text-2xl">
                                {anime.imageUrl ? (
                                    /* eslint-disable-next-line @next/next/no-img-element */
                                    <img
                                        src={anime.imageUrl}
                                        alt={anime.title}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                                    />
                                ) : (
                                    <span className="opacity-30">📺</span>
                                )}
                            </div>
                            <div className="flex-1 min-w-0 flex flex-col justify-center">
                                <h4
                                    className="text-xs font-bold text-zinc-100 line-clamp-1 group-hover:text-primary transition-colors leading-relaxed"
                                    title={anime.title_japanese || anime.title}
                                >
                                    {anime.title_japanese || anime.title}
                                </h4>
                                {anime.type === 'ai' && (
                                    <p className="text-[10px] text-zinc-400 mt-0.5 line-clamp-2 leading-relaxed">
                                        <span className="text-purple-400 font-bold mr-1">推荐理由:</span>
                                        {anime.synopsis}
                                    </p>
                                )}
                                <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                                    {anime.score && (
                                        <span className="text-[10px] bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 px-1.5 py-0.5 rounded font-mono">
                                            ⭐ {anime.score}
                                        </span>
                                    )}
                                    {anime.tags &&
                                        anime.tags.slice(0, 3).map((tag) => (
                                            <span key={tag} className="text-[10px] bg-white/5 text-zinc-400 border border-white/5 px-1.5 py-0.5 rounded">
                                                {tag}
                                            </span>
                                        ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="py-8 text-center text-xs text-zinc-500 flex flex-col gap-2 items-center">
                    <p>{recType === 'ai' ? 'AI 暂未生成推荐，请先添加一些番剧' : '暂无推荐'}</p>
                    {recType === 'ai' && (
                        <button
                            onClick={async (e) => {
                                e.currentTarget.disabled = true;
                                e.currentTarget.innerText = '生成中...';
                                await fetch('/api/ai/recommend-refresh', { method: 'POST' });
                                setRecType('seasonal');
                                setTimeout(() => setRecType('ai'), 100);
                            }}
                            className="bg-white/5 border border-white/10 px-3 py-1 rounded hover:bg-white/10 transition-colors text-[10px]"
                        >
                            手动刷新 AI 推荐
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}