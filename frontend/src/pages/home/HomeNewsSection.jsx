/** 홈 소식 섹션 — 섹션 헤더 + 좌측 CTA 카드 + 우측 탭별 기사 목록
 *  모바일: 소셜 탭(네이버 블로그/유튜브/인스타그램) — 이미지 카드
 *  데스크톱: 블로그 카테고리 탭(전체/하이로 뉴스/판례 분석/법률 가이드) */
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../../utils/api";
import { KAKAO_CHANNEL_CHAT } from "../../utils/kakaoChannel";

const BLOG_TABS = [
  { id: "all",                     label: "전체" },
  { id: "construction_realestate", label: "하이로 뉴스" },
  { id: "case_analysis",           label: "판례 분석" },
  { id: "law_guide",               label: "법률 가이드" },
];

/* 모바일: "전체" 탭 없이 소셜 탭만 */
const SOCIAL_TABS = [
  { id: "naver",     label: "네이버 블로그" },
  { id: "youtube",   label: "유튜브" },
  { id: "instagram", label: "인스타그램" },
];

const FALLBACK_POSTS = [
  {
    id: "fb-1", slug: "highlaw-serious-accident",
    category: "construction_realestate",
    title: "법무법인 하이로, 중대재해 컴플라이언스 전담 지원 센터 출범",
    publishedAt: "2026-05-15T00:00:00.000Z",
  },
  {
    id: "fb-2", slug: "highlaw-military-defense",
    category: "construction_realestate",
    title: "방산·군사건 전문팀 신설, 국가안보 관련 법률 서비스 강화",
    publishedAt: "2026-04-20T00:00:00.000Z",
  },
  {
    id: "fb-3", slug: "illegal-dispatch-precedents",
    category: "case_analysis",
    title: "불법파견 소송에서의 주요 쟁점과 실무 요령",
    publishedAt: "2026-05-28T00:00:00.000Z",
  },
  {
    id: "fb-4", slug: "serious-accident-case-review",
    category: "case_analysis",
    title: "중대재해처벌법 첫 유죄 판결 분석 — 실형 기준과 시사점",
    publishedAt: "2026-05-10T00:00:00.000Z",
  },
  {
    id: "fb-5", slug: "game-fraud-legal-guide",
    category: "law_guide",
    title: "게임 아이템 및 계정 사기 형사고소 시 주의사항",
    publishedAt: "2026-05-20T00:00:00.000Z",
  },
  {
    id: "fb-6", slug: "labor-dispute-guide",
    category: "law_guide",
    title: "부당해고 구제신청부터 손해배상까지 — 노동분쟁 단계별 대응",
    publishedAt: "2026-04-15T00:00:00.000Z",
  },
];

function formatDate(dateStr) {
  if (!dateStr) return "";
  return dateStr.slice(0, 10).replace(/-/g, ".");
}

function useIsMobile() {
  const [mobile, setMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth <= 768 : false
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const handler = (e) => setMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return mobile;
}

/* 소셜 소스별 뱃지 색상 */
const SOURCE_BADGE = {
  naver:     { bg: "#03C75A", label: "블로그" },
  youtube:   { bg: "#FF0000", label: "유튜브" },
  instagram: { bg: "#E1306C", label: "인스타" },
};

/* 소셜 아이템 썸네일 URL — 네이버는 CDN 핫링크 차단이므로 프록시 경유 */
function getSocialThumb(item) {
  const raw = item.thumbnail || item.mediaUrl || null;
  if (!raw) return null;
  if (item._source === "naver") {
    return `/api/social/img-proxy?url=${encodeURIComponent(raw)}`;
  }
  return raw;
}

/* ── 모바일 전용: 이미지 카드형 소셜 아이템 ── */
function SocialCard({ item }) {
  const link = item.link || item.permalink || item.url || "#";
  const title = item.title || item.caption?.split("\n")[0] || "게시물";
  const thumb = getSocialThumb(item);
  const badge = SOURCE_BADGE[item._source] || {};
  const date = formatDate(item.publishedAt || item.pubDate || item.timestamp);

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: "block",
        textDecoration: "none",
        borderRadius: 10,
        overflow: "hidden",
        background: "#fff",
        border: "1px solid #e8eaef",
      }}
    >
      {thumb ? (
        <div style={{ width: "100%", aspectRatio: "16/9", overflow: "hidden", background: "#eee", position: "relative" }}>
          <img
            src={thumb}
            alt={title}
            loading="lazy"
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
          {badge.bg && (
            <span style={{
              position: "absolute", top: 8, left: 8,
              background: badge.bg, color: "#fff",
              fontSize: 10, fontWeight: 700, padding: "3px 8px",
              borderRadius: 4, letterSpacing: "0.02em",
            }}>
              {badge.label}
            </span>
          )}
        </div>
      ) : (
        <div style={{ width: "100%", aspectRatio: "16/9", background: "#f0f1f5", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
          <span style={{ fontSize: 28, opacity: 0.3 }}>📄</span>
          {badge.bg && (
            <span style={{
              position: "absolute", top: 8, left: 8,
              background: badge.bg, color: "#fff",
              fontSize: 10, fontWeight: 700, padding: "3px 8px",
              borderRadius: 4,
            }}>
              {badge.label}
            </span>
          )}
        </div>
      )}
      <div style={{ padding: "12px 14px 14px" }}>
        <p style={{
          fontSize: 14, fontWeight: 600, color: "#1a1a2e",
          lineHeight: 1.45, margin: 0,
          display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
        }}>
          {title}
        </p>
        {date && (
          <span style={{ fontSize: 11, color: "#adb5bd", marginTop: 6, display: "block" }}>
            {date}
          </span>
        )}
      </div>
    </a>
  );
}

export default function HomeNewsSection() {
  const [posts, setPosts] = useState(FALLBACK_POSTS);
  const [activeTab, setActiveTab] = useState("all");
  const [socialPosts, setSocialPosts] = useState([]);
  const [socialLoading, setSocialLoading] = useState(false);
  const isMobile = useIsMobile();

  /* 모바일에서 소셜 탭 첫번째(naver)를 기본값으로 */
  useEffect(() => {
    if (isMobile && activeTab === "all") {
      setActiveTab("naver");
    }
  }, [isMobile]);

  /* 블로그 데이터 로드 (데스크톱용) */
  useEffect(() => {
    let cancelled = false;
    api.get("/blog?limit=12")
      .then((res) => {
        if (cancelled) return;
        const rows = res.data || [];
        if (rows.length > 0) setPosts(rows);
        else setPosts(FALLBACK_POSTS);
      })
      .catch(() => { if (!cancelled) setPosts(FALLBACK_POSTS); });
    return () => { cancelled = true; };
  }, []);

  /* 소셜 데이터 로드 (모바일용) */
  useEffect(() => {
    if (!isMobile) return;
    let cancelled = false;
    setSocialLoading(true);
    const toArray = (res) => Array.isArray(res) ? res : (res.data || []);
    Promise.all([
      api.get("/social/naver-blog").catch(() => []),
      api.get("/social/youtube").catch(() => []),
      api.get("/social/instagram").catch(() => []),
    ]).then(([naver, youtube, insta]) => {
      if (cancelled) return;
      const naverItems = toArray(naver).map((item) => ({ ...item, _source: "naver" }));
      const ytItems = toArray(youtube).map((item) => ({ ...item, _source: "youtube" }));
      const instaItems = toArray(insta).map((item) => ({ ...item, _source: "instagram" }));
      const all = [...naverItems, ...ytItems, ...instaItems].sort(
        (a, b) => new Date(b.publishedAt || b.pubDate || b.timestamp || 0) - new Date(a.publishedAt || a.pubDate || a.timestamp || 0)
      );
      setSocialPosts(all);
      setSocialLoading(false);
    });
    return () => { cancelled = true; };
  }, [isMobile]);

  const tabs = isMobile ? SOCIAL_TABS : BLOG_TABS;

  /* 모바일: 소셜 탭 필터링 */
  const filteredSocialPosts = socialPosts.filter((p) => p._source === activeTab).slice(0, 6);

  /* 데스크톱: 블로그 카테고리 필터링 */
  const filteredPosts = activeTab === "all"
    ? posts.slice(0, 5)
    : posts.filter((p) => p.category === activeTab).slice(0, 5);

  const displayPosts = isMobile ? filteredSocialPosts : filteredPosts;

  return (
    <section className="hp-section" style={{ background: "#f2f4f8" }}>
      <div className="hp-section-inner">

        {/* ── 섹션 헤더 ── */}
        <div className="hp-section-centered">
          <p className="hp-kicker">NEWS &amp; INSIGHT</p>
          <h2 className="hp-title">
            하이로 뉴스 &amp; 법률 인사이트
          </h2>
          <p className="hp-copy">
            전문 변호사가 직접 분석한 최신 판례와 특화 분야 법률 정보를 제공합니다.
          </p>
        </div>

        {/* ── 2컬럼 본문 (모바일: 1컬럼) ── */}
        <div className="hp-news-grid">
          {/* 좌측: CTA 카드 2개 */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* 카카오톡 상담 */}
            <a
              href={KAKAO_CHANNEL_CHAT}
              target="_blank"
              rel="noopener noreferrer"
              className="hp-news-cta-card"
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                padding: "40px 36px",
                background: "#ede8de",
                borderRadius: 12,
                textDecoration: "none",
                transition: "transform 0.2s ease, box-shadow 0.2s ease",
                border: "1px solid rgba(0,0,0,0.04)",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,0,0,0.10)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
            >
              <div>
                <p style={{ fontSize: 11, letterSpacing: "0.24em", color: "#8a7550", marginBottom: 14, textTransform: "uppercase", fontWeight: 600 }}>
                  QUICK CONTACT
                </p>
                <h3 style={{ fontSize: 26, fontWeight: 700, color: "#111", marginBottom: 10, letterSpacing: "-0.02em", lineHeight: 1.2 }}>
                  카카오톡 상담
                </h3>
                <p style={{ fontSize: 15, color: "#555", fontWeight: 300, lineHeight: 1.7 }}>
                  카카오톡으로 빠른 답변을 받아 보세요
                </p>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 28 }}>
                <span style={{
                  width: 40, height: 40, borderRadius: "50%",
                  background: "rgba(138,117,80,0.15)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 18, color: "#8a7550",
                }}>→</span>
              </div>
            </a>

            {/* 상담 신청 */}
            <Link
              to="/consultation"
              className="hp-news-cta-card"
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                padding: "40px 36px",
                background: "linear-gradient(150deg, #0b1f3a 0%, #1a3a6b 100%)",
                borderRadius: 12,
                textDecoration: "none",
                transition: "transform 0.2s ease, box-shadow 0.2s ease",
                border: "1px solid rgba(201,168,76,0.18)",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 12px 32px rgba(11,31,58,0.32)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
            >
              <div>
                <p style={{ fontSize: 11, letterSpacing: "0.24em", color: "rgba(201,168,76,0.75)", marginBottom: 14, textTransform: "uppercase", fontWeight: 600 }}>
                  1:1 LEGAL CONSULTATION
                </p>
                <h3 style={{ fontSize: 26, fontWeight: 700, color: "#fff", marginBottom: 10, letterSpacing: "-0.02em", lineHeight: 1.2 }}>
                  상담 신청
                </h3>
                <p style={{ fontSize: 15, color: "rgba(255,255,255,0.58)", fontWeight: 300, lineHeight: 1.7 }}>
                  1:1 맞춤 법률 상담을 신청하세요
                </p>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 28 }}>
                <span style={{
                  width: 40, height: 40, borderRadius: "50%",
                  background: "rgba(201,168,76,0.18)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 18, color: "var(--accent-gold)",
                }}>→</span>
              </div>
            </Link>
          </div>

          {/* 우측: 소식과 자료 패널 */}
          <div
            className="hp-news-panel"
            style={{
              background: "#fff",
              borderRadius: 12,
              padding: "36px 40px 28px",
              display: "flex",
              flexDirection: "column",
              border: "1px solid #e2e5ea",
              boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
            }}
          >
            {/* 패널 헤더 + 탭 */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                <span style={{ fontSize: 11, letterSpacing: "0.22em", color: "var(--accent-gold)", fontWeight: 700, textTransform: "uppercase" }}>
                  LATEST
                </span>
                <h3 style={{ fontSize: 22, fontWeight: 700, color: "#0b0e14", margin: 0, letterSpacing: "-0.02em" }}>
                  소식과 자료
                </h3>
              </div>
              <div className="hp-news-tab-bar" style={{ display: "flex", gap: 8 }}>
                {tabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      style={{
                        padding: "7px 18px",
                        fontSize: 13,
                        fontWeight: isActive ? 600 : 400,
                        borderRadius: 20,
                        border: "1px solid",
                        borderColor: isActive ? "#c9a84c" : "#dde1e8",
                        background: isActive ? "#fdf6e8" : "transparent",
                        color: isActive ? "#8a6520" : "#6b7280",
                        cursor: "pointer",
                        transition: "all 0.2s",
                        fontFamily: "inherit",
                        minHeight: 34,
                        lineHeight: 1,
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 구분선 */}
            <div style={{ height: 1, background: "linear-gradient(to right, var(--accent-gold), transparent)", opacity: 0.4, marginBottom: 4 }} />

            {/* 기사 목록 */}
            <div style={{ flex: 1 }}>
              {(isMobile && socialLoading) ? (
                <p style={{ padding: "48px 0", textAlign: "center", fontSize: 15, color: "#aaa" }}>
                  불러오는 중…
                </p>
              ) : displayPosts.length === 0 ? (
                <p style={{ padding: "48px 0", textAlign: "center", fontSize: 15, color: "#ccc" }}>
                  게시된 글이 없습니다.
                </p>
              ) : isMobile ? (
                /* ── 모바일: 이미지 카드 그리드 ── */
                <div style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                  paddingTop: 12,
                }}>
                  {displayPosts.map((item, idx) => (
                    <SocialCard key={item.id || item.videoId || idx} item={item} />
                  ))}
                </div>
              ) : (
                /* ── 데스크톱: 텍스트 목록 (기존과 동일) ── */
                filteredPosts.map((post, idx) => (
                  <Link
                    key={post.id}
                    to={`/blog/${post.slug}`}
                    className="hp-news-post-item"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                      padding: "16px 10px",
                      borderBottom: idx < filteredPosts.length - 1 ? "1px solid #f0f0f4" : "none",
                      textDecoration: "none",
                      borderRadius: 4,
                      transition: "background 0.15s, padding-left 0.15s",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "#fafbfc"; e.currentTarget.style.paddingLeft = "18px"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.paddingLeft = "10px"; }}
                  >
                    <span style={{ fontSize: 12.5, color: "#adb5bd", flexShrink: 0, letterSpacing: "0.01em", minWidth: 80 }}>
                      {formatDate(post.publishedAt || post.createdAt)}
                    </span>
                    <span style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--accent-gold)", flexShrink: 0, opacity: 0.7 }} />
                    <span
                      className="hp-news-post-title"
                      style={{
                        fontSize: 16,
                        color: "#1a1a2e",
                        lineHeight: 1.45,
                        fontWeight: 400,
                        flex: 1,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        letterSpacing: "-0.01em",
                      }}
                    >
                      {post.title}
                    </span>
                  </Link>
                ))
              )}
            </div>

            {/* 전체보기 */}
            <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: 14, marginTop: "auto", borderTop: "1px solid #f0f2f5" }}>
              <Link
                to="/blog"
                style={{
                  fontSize: 12,
                  color: "#8a6520",
                  textDecoration: "none",
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  transition: "gap 0.2s",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.gap = "10px"; }}
                onMouseLeave={(e) => { e.currentTarget.style.gap = "5px"; }}
              >
                전체보기 <span>→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
