/**
 * 소셜 피드 API — 네이버 블로그 / 유튜브 / 인스타그램 게시물 프록시
 * - 네이버 블로그: RSS 피드 파싱
 * - 유튜브: RSS 피드 파싱
 * - 인스타그램: 프로필 페이지 메타데이터 (제한적)
 * - 이미지 프록시: 네이버 CDN 핫링크 차단 우회
 */
const { Router } = require("express");
const logger = require("../lib/logger");

const router = Router();

const FETCH_TIMEOUT_MS = 8000;
const CACHE_TTL_MS = 10 * 60 * 1000; // 10분

const cache = new Map();

function getCached(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

function setCache(key, data) {
  cache.set(key, { data, ts: Date.now() });
}

async function safeFetch(url, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timeout);
  }
}

/** XML에서 태그 값 추출 (단순 파서 — 외부 의존성 없음) */
function extractTag(xml, tag) {
  const open = `<${tag}>`;
  const openCdata = `<${tag}><![CDATA[`;
  const close = `</${tag}>`;

  const start = xml.indexOf(open);
  if (start === -1) return "";

  const contentStart = start + open.length;
  const end = xml.indexOf(close, contentStart);
  if (end === -1) return "";

  let value = xml.slice(contentStart, end).trim();
  if (value.startsWith("<![CDATA[") && value.endsWith("]]>")) {
    value = value.slice(9, -3);
  }
  return value;
}

/** XML에서 태그의 속성 값 추출 */
function extractAttr(xml, tag, attr) {
  const re = new RegExp(`<${tag}[^>]*\\s${attr}=["']([^"']*)["']`, "i");
  const m = xml.match(re);
  return m ? m[1] : "";
}

/** XML에서 반복되는 아이템 추출 */
function extractItems(xml, itemTag) {
  const items = [];
  let pos = 0;
  const openTag = `<${itemTag}`;
  const closeTag = `</${itemTag}>`;

  while (true) {
    const start = xml.indexOf(openTag, pos);
    if (start === -1) break;
    const end = xml.indexOf(closeTag, start);
    if (end === -1) break;
    items.push(xml.slice(start, end + closeTag.length));
    pos = end + closeTag.length;
  }
  return items;
}

/** HTML 태그 제거 */
function stripHtml(html) {
  return (html || "").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ").trim();
}

/** HTML에서 첫 번째 img src 추출 */
function extractFirstImage(html) {
  const m = (html || "").match(/<img[^>]+src=["']([^"']+)["']/i);
  return m ? m[1] : null;
}

// ─── 네이버 블로그 RSS ───
router.get("/naver-blog", async (_req, res) => {
  const cached = getCached("naver-blog");
  if (cached) return res.json({ data: cached, error: null, meta: null });

  try {
    const blogId = "highlaw";
    const rssUrl = `https://rss.blog.naver.com/${blogId}.xml`;
    const xml = await safeFetch(rssUrl);

    const items = extractItems(xml, "item").slice(0, 10);
    const posts = items.map((item, idx) => {
      const title = stripHtml(extractTag(item, "title"));
      const link = extractTag(item, "link");
      const pubDate = extractTag(item, "pubDate");
      const description = extractTag(item, "description");
      const thumbnail = extractFirstImage(description);

      return {
        id: `naver-${idx}`,
        title,
        link,
        pubDate,
        publishedAt: pubDate ? new Date(pubDate).toISOString() : null,
        description: stripHtml(description).slice(0, 200),
        thumbnail,
      };
    });

    setCache("naver-blog", posts);
    res.json({ data: posts, error: null, meta: null });
  } catch (err) {
    logger.error({ err }, "[social/naver-blog]");
    res.json({ data: [], error: null, meta: { message: "네이버 블로그 피드를 불러올 수 없습니다" } });
  }
});

// ─── 유튜브 RSS ───
router.get("/youtube", async (_req, res) => {
  const cached = getCached("youtube");
  if (cached) return res.json({ data: cached, error: null, meta: null });

  try {
    const channelHandle = "@하이로스튜디오";
    // 유튜브 핸들 → 채널 ID 필요. RSS는 채널 ID로 접근.
    // 먼저 핸들 페이지에서 채널 ID를 추출한다.
    let channelId = getCached("youtube-channel-id");
    if (!channelId) {
      try {
        const pageHtml = await safeFetch(
          `https://www.youtube.com/${encodeURIComponent(channelHandle)}`,
          { headers: { "Accept-Language": "ko-KR,ko" } }
        );
        const cidMatch = pageHtml.match(/\"channelId\":\"(UC[^"]+)\"/);
        if (cidMatch) {
          channelId = cidMatch[1];
          setCache("youtube-channel-id", channelId);
        }
      } catch (_) {
        // 핸들 조회 실패 시 빈 결과
      }
    }

    if (!channelId) {
      return res.json({ data: [], error: null, meta: { message: "유튜브 채널을 찾을 수 없습니다" } });
    }

    const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
    const xml = await safeFetch(rssUrl);

    const entries = extractItems(xml, "entry").slice(0, 10);
    const videos = entries.map((entry, idx) => {
      const videoId = extractTag(entry, "yt:videoId");
      const title = stripHtml(extractTag(entry, "title"));
      const published = extractTag(entry, "published");
      const thumbnail = extractAttr(entry, "media:thumbnail", "url")
        || `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`;

      return {
        id: `yt-${videoId || idx}`,
        videoId,
        title,
        link: `https://www.youtube.com/watch?v=${videoId}`,
        publishedAt: published || null,
        thumbnail,
      };
    });

    setCache("youtube", videos);
    res.json({ data: videos, error: null, meta: null });
  } catch (err) {
    logger.error({ err }, "[social/youtube]");
    res.json({ data: [], error: null, meta: { message: "유튜브 피드를 불러올 수 없습니다" } });
  }
});

// ─── 인스타그램 ───
// 인스타그램은 공식 API(토큰 필요) 없이는 피드 접근이 매우 제한적.
// 빈 배열 반환 + 프로필 링크 안내.
router.get("/instagram", async (_req, res) => {
  const cached = getCached("instagram");
  if (cached) return res.json({ data: cached, error: null, meta: null });

  // 인스타그램 Basic Display API 토큰이 없으면 빈 배열 반환
  res.json({
    data: [],
    error: null,
    meta: {
      message: "인스타그램 피드는 Instagram Basic Display API 토큰이 필요합니다",
      profileUrl: "https://www.instagram.com/highlaw.official",
    },
  });
});

// ─── 이미지 프록시 (네이버 CDN 핫링크 차단 우회) ───
router.get("/img-proxy", async (req, res) => {
  const { url } = req.query;
  if (!url || typeof url !== "string") {
    return res.status(400).json({ error: "url 파라미터가 필요합니다" });
  }

  // 허용된 도메인만 프록시 (SSRF 방지)
  try {
    const parsed = new URL(url);
    const allowed = [
      "blogfiles.pstatic.net",
      "postfiles.pstatic.net",
      "mblogthumb-phinf.pstatic.net",
      "blog.kakaocdn.net",
      "img1.daumcdn.net",
      "i.ytimg.com",
    ];
    if (!allowed.some((d) => parsed.hostname.endsWith(d))) {
      return res.status(403).json({ error: "허용되지 않은 도메인입니다" });
    }
  } catch (_) {
    return res.status(400).json({ error: "유효하지 않은 URL입니다" });
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    const upstream = await fetch(url, {
      signal: controller.signal,
      headers: { Referer: "https://blog.naver.com/" },
    });
    clearTimeout(timeout);

    if (!upstream.ok) {
      return res.status(upstream.status).end();
    }

    const contentType = upstream.headers.get("content-type") || "image/jpeg";
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, max-age=86400");

    const buffer = Buffer.from(await upstream.arrayBuffer());
    res.end(buffer);
  } catch (err) {
    logger.error({ err }, "[social/img-proxy]");
    res.status(502).json({ error: "이미지를 불러올 수 없습니다" });
  }
});

module.exports = router;
