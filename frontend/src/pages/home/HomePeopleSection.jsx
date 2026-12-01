/** 홈 구성원 소개 섹션 — 변호사 카드 (모바일: 좌우 스와이프 캐러셀) */
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../../utils/api";
import { FALLBACK_LAWYERS, parseSpecialtyList } from "./homeTokens";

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

/* 경력 데이터에서 항목 추출 (JSON 배열 또는 줄바꿈 텍스트)
   currentOnly=true 이면 現 항목만 반환 */
function parseCredentialList(raw, maxItems = 3, currentOnly = false) {
  if (!raw) return [];

  if (typeof raw === "string") {
    let arr;
    try { arr = JSON.parse(raw); } catch {
      const lines = raw.split("\n").map((s) => s.trim()).filter(Boolean);
      if (currentOnly) {
        return lines
          .filter((l) => l.startsWith("現"))
          .map((l) => l.replace(/^現\)\s*/, ""))
          .slice(0, maxItems);
      }
      return lines.slice(0, maxItems);
    }
    if (!Array.isArray(arr)) return [];
    if (currentOnly) {
      return arr
        .filter((item) => item.period === "現" || item.period === "현")
        .map((item) => item.title || "")
        .filter(Boolean)
        .slice(0, maxItems);
    }
    return arr.slice(0, maxItems).map((item) =>
      typeof item === "string" ? item : (item.title || item.period || "")
    ).filter(Boolean);
  }

  if (!Array.isArray(raw)) return [];
  return raw.slice(0, maxItems).map((item) =>
    typeof item === "string" ? item : (item.title || item.period || "")
  ).filter(Boolean);
}

export default function HomePeopleSection({ copy, settings }) {
  const [lawyerList, setLawyerList] = useState(FALLBACK_LAWYERS.filter((l) => l.position === "대표변호사" || l.position === "변호사"));
  const [usingFallback, setUsingFallback] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    let cancelled = false;
    api.get("/lawyers")
      .then((res) => {
        if (cancelled) return;
        const rows = (res.data || []).filter(
          (l) => l.position === "대표변호사" || l.position === "변호사"
        );
        setLawyerList(rows.length ? rows : FALLBACK_LAWYERS);
        setUsingFallback(rows.length === 0);
      })
      .catch(() => {
        if (!cancelled) setUsingFallback(true);
      });
    return () => { cancelled = true; };
  }, []);

  return (
    // 수평 padding은 CSS 반응형(.hp-section)이 제어하고, 수직은 인라인으로 고정
    <section className="hp-section" style={{ background: "#ffffff", paddingTop: "60px", paddingBottom: "60px" }}>
      <div className="hp-section-inner">
        <div className="hp-section-centered">
          <p className="hp-kicker">{settings?.peopleHeader?.kicker || copy.peopleKicker}</p>
          <h2 className="hp-title">{settings?.peopleHeader?.title || copy.peopleTitle}</h2>
        </div>

        {/* 데스크톱: flex wrap 그리드 / 모바일: 좌우 스와이프 캐러셀 */}
        <div className="hp-people-carousel-wrap">
          <div className="hp-people-carousel">
            {lawyerList.map((lawyer) => (
              <LawyerCard key={lawyer.id} lawyer={lawyer} isMobile={isMobile} />
            ))}
          </div>
        </div>

        {usingFallback && (
          <p className="hp-data-note" role="status" style={{ textAlign: "center", marginTop: 24 }}>
            현재 기본 프로필 정보를 표시하고 있습니다.
          </p>
        )}

        <div style={{ textAlign: "center", marginTop: "48px" }}>
          <Link
            to="/partners"
            className="hp-hero-button hp-hero-button-secondary"
            style={{
              borderColor: "var(--accent-gold)",
              color: "var(--accent-gold)",
              background: "transparent",
              fontSize: "14px",
              padding: "12px 32px",
              minHeight: "44px",
            }}
          >
            구성원 전체보기 →
          </Link>
        </div>
      </div>
    </section>
  );
}

function parseMembershipList(raw, maxItems = 2) {
  if (!raw) return [];
  if (typeof raw === "string") {
    try { const p = JSON.parse(raw); if (Array.isArray(p)) return p.map((s) => typeof s === "string" ? s : (s.title || s.name || "")).filter(Boolean).slice(0, maxItems); } catch {}
    return raw.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, maxItems);
  }
  if (Array.isArray(raw)) return raw.map((s) => typeof s === "string" ? s : (s.title || s.name || "")).filter(Boolean).slice(0, maxItems);
  return [];
}

function LawyerCard({ lawyer, isMobile }) {
  const specialties = parseSpecialtyList(lawyer.specialties);
  const mobileSpecialties = specialties.slice(0, 3);
  const careerItems = isMobile ? parseCredentialList(lawyer.career, 3, true) : [];
  const membershipItems = isMobile ? parseMembershipList(lawyer.memberships, 2) : [];

  return (
    <Link
      to={`/partners/${lawyer.slug || lawyer.id}`}
      className="hp-lawyer-card"
    >
      {lawyer.photoUrl ? (
        <div style={{
          width: "100%", aspectRatio: "3/4",
          position: "relative", overflow: "hidden",
          background: "#e8e6e3",
        }}>
          <img
            src={lawyer.photoUrl}
            alt={lawyer.name}
            loading="lazy"
            decoding="async"
            className="hp-lawyer-card-img"
            style={{
              width: "88%", height: "88%",
              objectFit: "cover",
              objectPosition: lawyer.photoFocus || "center top",
              display: "block",
              margin: "auto",
              marginTop: "6%",
            }}
          />
          <div style={{
            position: "absolute", bottom: 0, left: 0, right: 0,
            height: 80,
            background: "linear-gradient(transparent, rgba(0,0,0,0.4))",
          }} />
        </div>
      ) : (
        <div className="hp-lawyer-placeholder" aria-hidden="true">
          <span>변호사</span>
        </div>
      )}

      <div className="hp-lawyer-body">
        {/* 모바일: 이름 + 직급 가로 배치 / 데스크톱: 세로 배치 */}
        <div className="hp-lawyer-name-row">
          <h3 className="hp-lawyer-name">
            {lawyer.name}
          </h3>
          <span className="hp-lawyer-position-inline">
            {lawyer.position}
          </span>
        </div>

        {/* 데스크톱 전용: 기존 position (모바일에서 숨김) */}
        <p className="hp-lawyer-position hp-desktop-only">
          {lawyer.position}
        </p>

        {/* 전문분야 — 모바일: 최대 3개 */}
        {(isMobile ? mobileSpecialties : specialties).length > 0 && (
          <div className="hp-tags">
            {(isMobile ? mobileSpecialties : specialties).map((tag) => (
              <span key={tag} className="hp-tag">
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* 모바일 전용: 現 경력 3개 + 소속위원회/학회 2개 */}
        {isMobile && (careerItems.length > 0 || membershipItems.length > 0) && (
          <div className="hp-lawyer-credentials">
            {careerItems.map((item, i) => (
              <span key={`c${i}`} className="hp-credential-item">{item}</span>
            ))}
            {membershipItems.map((item, i) => (
              <span key={`m${i}`} className="hp-credential-item hp-credential-membership">{item}</span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
