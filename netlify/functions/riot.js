const ROUTES = new Set(['americas', 'asia', 'europe', 'sea']);

function json(statusCode, body) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
    body: JSON.stringify(body),
  };
}

async function riotFetch(url, apiKey) {
  const res = await fetch(url, { headers: { 'X-Riot-Token': apiKey } });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) {
    return { ok: false, status: res.status, data };
  }
  return { ok: true, status: res.status, data };
}

exports.handler = async (event) => {
  const apiKey = process.env.RIOT_API_KEY;
  if (!apiKey) {
    return json(500, { error: 'Netlify 환경변수 RIOT_API_KEY가 없습니다.' });
  }

  const q = event.queryStringParameters || {};
  const type = q.type || 'matches';
  const region = String(q.region || 'asia').toLowerCase();
  if (!ROUTES.has(region)) {
    return json(400, { error: 'region은 asia, americas, europe, sea 중 하나여야 합니다.' });
  }

  if (type === 'matches') {
    const puuid = q.puuid;
    const count = Math.min(Math.max(Number(q.count || 10), 1), 20);
    if (!puuid) return json(400, { error: 'puuid가 필요합니다.' });
    const url = `https://${region}.api.riotgames.com/lol/match/v5/matches/by-puuid/${encodeURIComponent(puuid)}/ids?start=0&count=${count}`;
    const result = await riotFetch(url, apiKey);
    return json(result.ok ? 200 : result.status, result.ok ? { matches: result.data } : { error: result.data });
  }

  if (type === 'match') {
    const matchId = q.matchId;
    if (!matchId) return json(400, { error: 'matchId가 필요합니다.' });
    const url = `https://${region}.api.riotgames.com/lol/match/v5/matches/${encodeURIComponent(matchId)}`;
    const result = await riotFetch(url, apiKey);
    return json(result.ok ? 200 : result.status, result.ok ? { match: result.data } : { error: result.data });
  }

  return json(400, { error: '지원하지 않는 type입니다.' });
};
