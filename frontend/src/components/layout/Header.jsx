import { useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { setLanguage } from "../../hooks/useSiteSettings";
import HamburgerButton from "./HamburgerButton";
import LogoCanvas from "./LogoCanvas";
import { NAV_DROPDOWN } from "./layoutConfig";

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

/* 모바일 네비게이션 메뉴 항목 (군사센터처럼) */
const MOBILE_NAV_ITEMS = [
  { label: "소개", to: "/about", key: "/about" },
  { label: "업무분야", to: "/practice", key: "/practice" },
  { label: "구성원", to: "/partners", key: "/partners" },
  { label: "뉴스", to: "/blog", key: "/blog" },
  { label: "상담문의", to: "/consultation", key: "/consultation" },
];

export default function Header({ heroTop, isLawyerDetail, menuOpen, onToggleMenu, navItems, lang }) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [expandedMenu, setExpandedMenu] = useState(null);
  const isMobile = useIsMobile();
  const { pathname } = useLocation();
  const isCorporateMobile = isMobile && pathname.startsWith("/practice/corporate");

  useEffect(() => {
    if (mobileNavOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [mobileNavOpen]);

  const toggleSubMenu = (key) => {
    setExpandedMenu(expandedMenu === key ? null : key);
  };

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
      style={{
        background: isCorporateMobile
          ? "rgba(10,22,40,0.97)"
          : heroTop
            ? (isLawyerDetail ? "#333333" : "transparent")
            : (mobileNavOpen && isMobile ? "rgba(10,20,38,0.97)" : "rgba(255,255,255,0.95)"),
        borderBottom: isCorporateMobile
          ? "1px solid rgba(201,168,76,0.18)"
          : heroTop ? "1px solid var(--white-15)" : (mobileNavOpen && isMobile ? "none" : "1px solid var(--border-color)"),
        backdropFilter: (isCorporateMobile || heroTop) ? "none" : "blur(16px)",
      }}
    >
      {/* Utility bar */}
      <div style={{ borderBottom: "none" }}>
        <div className="container flex items-center justify-between" style={{ height: 30 }}>
          <div className="flex gap-4" style={{ fontSize: 12, visibility: "hidden" }}>
            HIGH & LAW FIRM
          </div>
          <div className="hidden md:flex gap-6 items-center" style={{ fontSize: 9, color: heroTop ? "var(--white-40)" : "var(--text-muted)", transition: "color 0.5s ease" }}>
            <button onClick={() => setLanguage(lang === "ko" ? "en" : "ko")}
               style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", fontSize: 9, letterSpacing: "0.15em", padding: 0 }}
               aria-label="언어 전환 (한국어/English)">
              한/EN
            </button>
          </div>
        </div>
      </div>

      {/* Main header */}
      <div className="container" style={{ height: 78, position: "relative" }}>
        <div className="flex items-center justify-between h-full" style={{ gap: 20 }}>
          {/* 좌측: 센터 메뉴 햄버거 — B2B 모바일에서는 숨김 */}
          {!isCorporateMobile && (
            <div className="flex items-center" style={{ gap: 14 }}>
              <HamburgerButton menuOpen={menuOpen} onToggle={onToggleMenu} heroTop={heroTop || (mobileNavOpen && isMobile)} />
            </div>
          )}

          {/* 중앙 브랜드 — 모바일: 좌측 편향 + 3D 로고 / 데스크톱: 중앙 LogoCanvas */}
          <Link
            to="/"
            className="header-brand-link"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              textDecoration: "none",
              position: isMobile ? "relative" : "absolute",
              left: isMobile ? "auto" : "50%",
              transform: isMobile ? "none" : "translateX(-50%)",
              zIndex: 2,
              marginLeft: isMobile ? -4 : 0,
            }}
          >
            {isMobile ? (
              <img
                src="/corp-logo-v4.png"
                alt="법무법인 하이로"
                style={{ height: 30, width: "auto", display: "block" }}
              />
            ) : (
              <LogoCanvas
                size={34}
                color={heroTop ? "rgb(241, 190, 90)" : "#111111"}
                style={{ display: "block", transition: "color 0.5s ease" }}
              />
            )}
            <div className="header-brand-text" style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", lineHeight: 1.25 }}>
              <span
                className="font-serif header-brand-en"
                style={{
                  fontSize: isMobile ? 13 : 15,
                  letterSpacing: "0.18em",
                  color: (isCorporateMobile || heroTop || (mobileNavOpen && isMobile)) ? "#ffffff" : "var(--text-primary)",
                  fontWeight: "600",
                  textTransform: "uppercase",
                  transition: "color 0.5s ease",
                  whiteSpace: "nowrap",
                }}
              >
                HIGHLAW LAW FIRM
              </span>
              <span
                className="font-serif header-brand-kr"
                style={{
                  fontSize: isMobile ? 10 : 11,
                  letterSpacing: "0.15em",
                  color: (isCorporateMobile || heroTop || (mobileNavOpen && isMobile)) ? "rgba(255,255,255,0.7)" : "var(--text-secondary)",
                  fontWeight: "400",
                  marginTop: 2,
                  transition: "color 0.5s ease",
                }}
              >
                법무법인 하이로
              </span>
            </div>
          </Link>

          {/* 데스크톱 nav */}
          <nav
            className="hidden lg:grid grid-cols-6 items-center flex-shrink-0 lg:gap-3 xl:gap-4 lg:px-4 xl:px-6 lg:min-w-[560px] xl:min-w-[640px]"
            style={{ position: "relative" }}
            aria-label="주요 메뉴"
            onMouseLeave={() => setIsDropdownOpen(false)}
          >
            {navItems.map((item) => {
              const dropdownItems = NAV_DROPDOWN[item.to];
              return (
                <div
                  key={item.to}
                  onMouseEnter={() => {
                    if (dropdownItems) setIsDropdownOpen(true);
                  }}
                >
                  <NavLink
                    to={item.to}
                    className="transition-colors duration-300"
                    style={({ isActive }) => ({
                      fontFamily: "Pretendard, 'Noto Sans KR', -apple-system, sans-serif",
                      fontSize: 12,
                      letterSpacing: "0.1em",
                      fontWeight: isActive ? 500 : 400,
                      textTransform: "uppercase",
                      textDecoration: "none",
                      color: isActive
                        ? (heroTop ? "#fff" : "var(--text-primary)")
                        : (heroTop ? "rgba(255,255,255,0.65)" : "var(--text-muted)"),
                      paddingBottom: 4,
                      paddingLeft: 8,
                      paddingRight: 8,
                      borderBottom: isActive ? `1.5px solid ${heroTop ? "rgba(255,255,255,0.7)" : "var(--accent-gold)"}` : "1.5px solid transparent",
                      transition: "color 0.5s ease, border-color 0.5s ease",
                      display: "inline-block",
                      textAlign: "left",
                      whiteSpace: "nowrap",
                    })}
                  >
                    {item.label}
                  </NavLink>
                </div>
              );
            })}

            {isDropdownOpen && (
              <div
                style={{
                  position: "absolute",
                  top: "100%",
                  left: 0,
                  right: 0,
                  paddingTop: 12,
                  zIndex: 100,
                  animation: "fadeIn 0.15s ease",
                }}
              >
                <div
                  className="grid grid-cols-6 lg:gap-3 xl:gap-4 lg:px-4 xl:px-6"
                  style={{
                    background: heroTop ? "rgba(10,20,38,0.96)" : "#fff",
                    border: heroTop ? "1px solid rgba(201,168,76,0.2)" : "1px solid #e8eaed",
                    borderRadius: 8,
                    boxShadow: "0 8px 28px rgba(0,0,0,0.15)",
                    backdropFilter: "blur(12px)",
                    paddingTop: 20,
                    paddingBottom: 20,
                  }}
                >
                  {navItems.map((item) => {
                    const dropdownItems = NAV_DROPDOWN[item.to] || [];
                    return (
                      <div key={item.to} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        {dropdownItems.map((sub) => (
                          <Link
                            key={sub.to}
                            to={sub.to}
                            onClick={() => setIsDropdownOpen(false)}
                            style={{
                              display: "block",
                              padding: "6px 8px",
                              borderRadius: 4,
                              fontSize: 11,
                              fontFamily: "Pretendard, 'Noto Sans KR', sans-serif",
                              letterSpacing: "0.04em",
                              color: heroTop ? "rgba(255,255,255,0.80)" : "var(--text-secondary)",
                              textDecoration: "none",
                              whiteSpace: "nowrap",
                              transition: "background 0.15s, color 0.15s",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = heroTop ? "rgba(201,168,76,0.12)" : "#fdf6e8";
                              e.currentTarget.style.color = heroTop ? "#DEC584" : "var(--accent-gold)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = "transparent";
                              e.currentTarget.style.color = heroTop ? "rgba(255,255,255,0.80)" : "var(--text-secondary)";
                            }}
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </nav>

          {/* 모바일 우측: 네비게이션 햄버거 토글 */}
          {isMobile && (
            <button
              onClick={() => { setMobileNavOpen(!mobileNavOpen); setExpandedMenu(null); }}
              aria-label="네비게이션 메뉴"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: 8,
                display: "flex",
                flexDirection: "column",
                gap: 5,
                zIndex: 202,
              }}
            >
              {mobileNavOpen ? (
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">
                  <line x1="4" y1="4" x2="18" y2="18" />
                  <line x1="18" y1="4" x2="4" y2="18" />
                </svg>
              ) : (
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke={(isCorporateMobile || heroTop) ? "#fff" : "#222"} strokeWidth="2" strokeLinecap="round">
                  <line x1="3" y1="6" x2="19" y2="6" />
                  <line x1="3" y1="11" x2="19" y2="11" />
                  <line x1="3" y1="16" x2="19" y2="16" />
                </svg>
              )}
            </button>
          )}
        </div>
      </div>

      {/* 모바일 네비게이션 오버레이 — 아코디언 방식 */}
      {isMobile && mobileNavOpen && (
        <div
          style={{
            position: "fixed",
            top: 108,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(10,20,38,0.97)",
            zIndex: 201,
            overflowY: "auto",
            animation: "fadeIn 0.2s ease",
          }}
        >
          <nav style={{ padding: "12px 24px 40px" }}>
            {MOBILE_NAV_ITEMS.map((item) => {
              const subItems = NAV_DROPDOWN[item.key] || [];
              const isExpanded = expandedMenu === item.key;
              return (
                <div key={item.key} style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                  {/* 메인 메뉴 항목 — 하위 메뉴가 있으면 토글, 없으면 바로 이동 */}
                  <button
                    onClick={() => {
                      if (subItems.length > 0) {
                        toggleSubMenu(item.key);
                      } else {
                        setMobileNavOpen(false);
                        window.location.href = item.to;
                      }
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      width: "100%",
                      padding: "16px 0",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "#fff",
                      fontSize: 17,
                      fontWeight: 600,
                      letterSpacing: "0.02em",
                      fontFamily: "Pretendard, 'Noto Sans KR', sans-serif",
                      textAlign: "left",
                    }}
                  >
                    <span>{item.label}</span>
                    {subItems.length > 0 && (
                      <svg
                        width="14" height="14" viewBox="0 0 14 14" fill="none"
                        stroke="rgba(255,255,255,0.4)" strokeWidth="2" strokeLinecap="round"
                        style={{
                          transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                          transition: "transform 0.2s ease",
                        }}
                      >
                        <polyline points="3,5 7,9 11,5" />
                      </svg>
                    )}
                  </button>
                  {/* 하위 메뉴 — 펼침/접힘 */}
                  {isExpanded && subItems.length > 0 && (
                    <div style={{ paddingBottom: 8 }}>
                      {subItems.map((sub) => (
                        <Link
                          key={sub.to}
                          to={sub.to}
                          onClick={() => setMobileNavOpen(false)}
                          style={{
                            display: "block",
                            padding: "10px 0 10px 16px",
                            textDecoration: "none",
                            color: "rgba(255,255,255,0.6)",
                            fontSize: 14,
                            fontFamily: "Pretendard, 'Noto Sans KR', sans-serif",
                          }}
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
