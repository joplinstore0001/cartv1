export default async function handler(req, res) {
    const GIST_URL = "https://gist.githubusercontent.com/joplinstore0001/acf8d1f48380f9a3b1b185286626d416/raw/4acfb9f67781d311a4089a31cdc91a9d4368edc1/cartoon.txt";

    try {
        // 1. Gist'ten taze linki çek
        const gistRes = await fetch(GIST_URL);
        const streamUrl = (await gistRes.text()).trim();

        // 2. M3U Playlist Sunumu (IPTVnator için)
        if (!req.url.includes('stream.m3u8')) {
            const host = req.headers.host;
            const m3u = `#EXTM3U\n#EXTINF:-1 tvg-id="CN" tvg-logo="https://bit.ly/3Sj2X1s", Cartoon Network\nhttps://${host}/api/index?type=stream.m3u8`;
            res.setHeader('Content-Type', 'application/x-mpegURL');
            res.setHeader('Access-Control-Allow-Origin', '*');
            return res.status(200).send(m3u);
        }

        // 3. Yayın Tünelleme (Full Proxy)
        const response = await fetch(streamUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0',
                'Referer': 'https://canlitv.fun/'
            }
        });

        const data = await response.arrayBuffer();
        res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.status(200).send(Buffer.from(data));

    } catch (e) {
        res.status(500).send("Hata: " + e.message);
    }
}