export interface AnimeMetadata {
    coverUrl?: string;
    totalEpisodes?: number;
    title?: string;
    originalTitle?: string;
    score?: number;
    description?: string;
    studio?: string;
    originalWork?: string;
    cast?: string[];
    director?: string;
    isFinished?: boolean;
}

export async function fetchAnimeMetadata(title: string): Promise<AnimeMetadata | null> {
    if (!title) return null;

    let result: AnimeMetadata = {};
    let found = false;

    console.log(`[AnimeProvider] Searching metadata for: ${title}`);

    // Strategy 1: Bangumi (bgm.tv)
    try {
        // Fetch more results to find the best match
        const res = await fetch(`https://api.bgm.tv/search/subject/${encodeURIComponent(title)}?type=2&responseGroup=small&max_results=5`, {
            headers: {
                'User-Agent': 'PersonalAnimeWeb/1.0 (https://github.com/yourname/personal-web)' 
            }
        });
        
        if (res.ok) {
            const data = await res.json();
            if (data && data.list && data.list.length > 0) {
                // Better matching logic:
                // 1. Look for exact match in name_cn or name
                // 2. Look for best partial match
                // 3. Fallback to first result
                let subject = data.list.find((item: any) => 
                    item.name_cn === title || item.name === title
                );

                if (!subject) {
                    // Try to avoid sequels if title doesn't specify season
                    const hasSeasonInTitle = /第([一二三四五六七八九十0-9]+)季|Season ([0-9]+)|S([0-9]+)/i.test(title);
                    if (!hasSeasonInTitle) {
                        subject = data.list.find((item: any) => {
                            const itemName = item.name_cn || item.name || '';
                            const itemHasSeason = /第[二三四五六七八九十2-9]+季|Season [2-9]|S[2-9]+/i.test(itemName);
                            return !itemHasSeason;
                        });
                    } else {
                        // If title explicitly has a season, try to match it
                        // This is a simple check to at least avoid obvious mismatches
                        const seasonQuery = title.match(/第([一二三四五六七八九十0-9]+)季|Season ([0-9]+)|S([0-9]+)/i)?.[0];
                        if (seasonQuery) {
                            subject = data.list.find((item: any) => {
                                const itemName = item.name_cn || item.name || '';
                                return itemName.includes(seasonQuery);
                            });
                        }
                    }
                }

                if (!subject) subject = data.list[0];

                if (subject) {
                    // Extract cover
                    if (subject.images) {
                        const bgmCover = subject.images.large || subject.images.common || subject.images.medium;
                        if (bgmCover) {
                            result.coverUrl = bgmCover.replace('http://', 'https://');
                            found = true;
                        }
                    }
                    // Extract name (don't overwrite unless necessary)
                    if (subject.name_cn) {
                        result.title = subject.name_cn;
                    }
                    if (subject.name) {
                        result.originalTitle = subject.name;
                    }
                }
            }
        }
    } catch (e) {
        console.error('Bangumi search failed', e);
    }

    // Strategy 2: Jikan (MyAnimeList) - Fallback or supplementary
    // Try Jikan if we miss key info (Cover OR Episodes OR Description)
    // Always Try Jikan for episodes/summary if missing, as Bangumi simple search lacks deep data
    if ((!result.coverUrl || !result.totalEpisodes || !result.description)) { 
        try {
            // Rate limit check or simple fetch
            const res = await fetch(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(title)}&limit=1`);
            
            if (res.ok) {
                const data = await res.json();
                if (data.data && data.data.length > 0) {
                    const anime = data.data[0];
                    
                    // Cover
                    if (!result.coverUrl) {
                        const imageUrl = anime.images?.jpg?.large_image_url || anime.images?.jpg?.image_url;
                        if (imageUrl) {
                            result.coverUrl = imageUrl;
                        }
                    }

                    // Episodes
                    if (!result.totalEpisodes && anime.episodes) {
                        result.totalEpisodes = anime.episodes;
                    }

                    // Description / Synopsis
                    if (!result.description && anime.synopsis) {
                        result.description = anime.synopsis;
                    }
                    
                    // Score
                    if (!result.score && anime.score) {
                        result.score = anime.score;
                    }
                    
                    if (anime.title_japanese) {
                        result.originalTitle = anime.title_japanese;
                    }

                    // Airing status
                    if (anime.airing !== undefined) {
                        result.isFinished = !anime.airing;
                    }

                    // Studios
                    if (anime.studios && anime.studios.length > 0) {
                        result.studio = anime.studios.map((s: any) => s.name).join(',');
                    }
                    
                    // Original Work / Source
                    if (anime.source) {
                        result.originalWork = anime.source;
                    }

                    found = true;
                }
            }
        } catch (e) {
            console.error('Jikan search failed', e);
        }
    }
    
    return found ? result : null;
}

