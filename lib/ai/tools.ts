
export async function getTodayAnimeSchedule() {
    try {
        const res = await fetch('https://api.bgm.tv/calendar', {
            headers: {
                'User-Agent': 'PersonalAnimeWeb/1.0'
            },
            next: { revalidate: 3600 } // Cache for 1 hour
        });
        if (!res.ok) return null;
        const data = await res.json();
        
        // Find today (0 is Sunday, 1-6 Mon-Sat in Bangumi API but it's an array of weekday objects)
        const today = new Date().getDay(); // 0-6
        // Bangumi calendar returns 1 (Mon) to 7 (Sun)
        let bgmDay = today === 0 ? 7 : today;
        
        const todayInfo = data.find((d: any) => d.weekday.id === bgmDay);
        if (!todayInfo) return null;
        
        return todayInfo.items.slice(0, 15).map((item: any) => {
            return `${item.name_cn || item.name} (评分: ${item.rating?.score || '暂无'})`;
        }).join(', ');
    } catch (e) {
        return null;
    }
}

export async function getLatestNews() {
    try {
        // Use a public RSS to JSON or similar if possible. 
        // For now, let's use a simple news API if available, 
        // or just fetch a known RSS feed and parse it simply.
        // Simplified: Fetch some top headlines from a public source.
        const res = await fetch('https://news.google.com/rss?hl=zh-CN&gl=CN&ceid=CN:zh-Hans', {
            next: { revalidate: 3600 }
        });
        const text = await res.text();
        // Very basic XML parsing using regex (brittle but works for headlines without complex libs)
        const titles = [...text.matchAll(/<title>(.*?)<\/title>/g)]
            .slice(1, 8) // Skip first title (the channel title)
            .map(m => m[1].replace('<![CDATA[', '').replace(']]>', ''));
        
        return titles.join(' | ');
    } catch (e) {
        return null;
    }
}
