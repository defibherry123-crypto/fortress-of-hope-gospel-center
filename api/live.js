// Resolve only the church's own channel. Never accept a URL from the caller.
const channel = 'https://www.youtube.com/@rev.princeamba1506';
module.exports = async function live(req, res) {
  res.setHeader('Cache-Control', 'public, max-age=10, s-maxage=45');
  try {
    const {mode,url} = await require("../lib/media").read();
    if (mode!=="auto") return res.json({mode,url});
    const read = async path => {
      const response = await fetch(channel + path, {signal: AbortSignal.timeout(5500)});
      if (!response.ok) throw Error('YouTube unavailable');
      return response.text();
    };
    const [home, broadcast] = await Promise.all([read(''), read('/live').catch(() => '')]);
    const id = home.match(/"externalId":"(UC[\w-]{22})"/)?.[1] ||
      home.match(/<link rel="canonical" href="https:\/\/www.youtube.com\/channel\/(UC[\w-]{22})"/)?.[1];
    if (!id) throw Error('Missing channel');
    const video = broadcast.match(/"videoDetails":\{"videoId":"([\w-]{11})"/)?.[1];
    const active = video && broadcast.includes('"channelId":"' + id + '"') &&
      broadcast.includes('"isLiveNow":true');
    res.json({channel:id, video:active ? video : null});
  } catch {
    res.json({channel:null, video:null});
  }
};
