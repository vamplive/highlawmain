/**
 * 업무분야 상세 페이지 — 4대 분야(불법파견·게임사기·노동·군사건) 공통 템플릿
 * URL의 :field 슬러그로 데이터를 분기한다.
 */
import { useState, useEffect } from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import { ArrowRight, Phone, CheckCircle2, AlertTriangle } from "lucide-react";
import useReveal from "../../hooks/useReveal";
import Seo from "../../components/Seo";
import { buildBreadcrumbJsonLd } from "../../lib/seo";
import { PublicHero, SectionHeading, SurfaceCard } from "../../components/public/PublicDesign";
import { api } from "../../utils/api";
import HomeNewsSection from "../home/HomeNewsSection";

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

/* B2B 센터 모바일 전용 — 스탯 데이터 */
const CORPORATE_STATS = [
  { number: "6", label: "분야" },
  { number: "1:1", label: "상담" },
  { number: "당일", label: "착수" },
  { number: "360°", label: "자문" },
];

/* B2B 센터 모바일 전용 — 구성원 섹션 */
function CorporateMembersSection() {
  const [lawyers, setLawyers] = useState([]);
  useEffect(() => {
    api.get("/lawyers")
      .then((res) => {
        const rows = (res.data || []).filter(
          (l) => l.position === "대표변호사" || l.position === "변호사"
        );
        setLawyers(rows);
      })
      .catch(() => {});
  }, []);

  if (lawyers.length === 0) return null;

  return (
    <section style={{ background: "#0a1628", padding: "48px 0" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 16px" }}>
        <p style={{ fontSize: 11, letterSpacing: "0.22em", color: "rgba(201,168,76,0.8)", fontWeight: 700, textTransform: "uppercase", textAlign: "center", marginBottom: 8 }}>
          MEMBERS
        </p>
        <h2 style={{ fontSize: 24, fontWeight: 700, color: "#fff", textAlign: "center", marginBottom: 32 }}>
          구성원
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          {lawyers.map((lawyer) => (
            <Link
              key={lawyer.id}
              to={`/partners/${lawyer.slug || lawyer.id}`}
              style={{
                display: "block",
                textDecoration: "none",
                position: "relative",
                width: "100%",
                aspectRatio: "3/4",
                overflow: "hidden",
                background: "#e8e6e3",
              }}
            >
              {lawyer.photoUrl && (
                <img
                  src={lawyer.photoUrl}
                  alt={lawyer.name}
                  loading="lazy"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: lawyer.photoFocus || "center top",
                    display: "block",
                    filter: "brightness(0.65)",
                  }}
                />
              )}
              <div style={{
                position: "absolute", bottom: 0, left: 0, right: 0,
                padding: "24px 20px",
                background: "linear-gradient(transparent, rgba(0,0,0,0.75))",
              }}>
                <h3 style={{ color: "#fff", fontSize: 22, fontWeight: 700, margin: 0 }}>
                  {lawyer.name}
                </h3>
                <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 14, margin: "4px 0 0" }}>
                  {lawyer.position}
                </p>
                {lawyer.specialties && (
                  <div style={{ display: "flex", flexWrap: "nowrap", gap: 6, marginTop: 8, overflow: "hidden" }}>
                    {(typeof lawyer.specialties === "string" ? JSON.parse(lawyer.specialties || "[]") : lawyer.specialties).slice(0, 4).map((tag) => (
                      <span key={tag} style={{
                        background: "rgba(255,255,255,0.15)",
                        color: "#fff",
                        fontSize: 11,
                        padding: "4px 10px",
                        borderRadius: 2,
                        backdropFilter: "blur(4px)",
                        whiteSpace: "nowrap",
                      }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

const FIELDS = {
  "illegal-dispatch": {
    label: "ILLEGAL DISPATCH",
    title: "불법파견",
    eyebrow: "ILLEGAL DISPATCH LAW",
    headline: "도급의 외형, 파견의 실질을 가립니다",
    description: "도급계약서 한 장이 모든 것을 정당화하지 않습니다. 실제 지휘·감독, 노무 통제, 업무 일체성을 따져 위장도급·불법파견 여부를 가려내고 직접고용·차별시정·형사대응까지 완결합니다.",
    metaDescription: "법무법인 하이로 — 불법파견·위장도급 진정, 직접고용 청구, 차별시정, 파견법 위반 형사대응 전문.",
    painPoints: [
      "도급계약이라는데 사용사업주가 직접 지시를 내린다",
      "원청 직원과 동일한 업무를 하면서 급여·복리는 차별받는다",
      "사내하청·외주 형태로 수년째 같은 일을 반복하고 있다",
      "노동부 진정·근로감독을 어떻게 시작해야 할지 모르겠다",
    ],
    services: [
      { title: "위장도급·불법파견 진정", desc: "고용노동부 진정·근로감독 청구. 도급의 실질을 입증하기 위한 증거 수집·진술 전략을 함께 설계합니다." },
      { title: "직접고용 청구 소송", desc: "파견법상 사용사업주의 직접고용 의무 위반에 따른 고용의제·근로계약 체결 청구 소송 수행." },
      { title: "차별시정 신청", desc: "기간제법·파견법상 차별시정 절차로 임금·복리 차별 회복. 노동위원회 심판·중앙노동위원회 재심까지 대리." },
      { title: "파견법 위반 형사대응", desc: "사용사업주·파견사업주에 대한 파견법 위반 형사고소 또는 대리(피의자 변호)." },
    ],
    process: [
      { step: "01", title: "사실관계 정리", desc: "도급계약서, 작업지시 기록, 업무 메신저, 출퇴근 기록 등 증거 점검" },
      { step: "02", title: "파견·도급 판단 분석", desc: "지휘·감독, 인사·노무 권한, 업무 일체성 등 대법원 판단기준 적용" },
      { step: "03", title: "절차 선택", desc: "노동부 진정 / 직접고용 청구 / 차별시정 / 형사고소 중 최적 경로 결정" },
      { step: "04", title: "절차 수행·소송 대리", desc: "노동위·법원·검찰 단계별 대리 및 의뢰인 동행" },
    ],
  },
  "game-fraud": {
    label: "GAME FRAUD",
    title: "게임사기",
    eyebrow: "GAME FRAUD LAW",
    headline: "온라인 게임 환경의 사기·분쟁, 끝까지 대응합니다",
    description: "현금 아이템 거래 사기, 계정 도용·해킹, 게임머니 편취, 운영사 부당 제재까지—온라인 게임 환경 고유의 증거 구조와 운영사 약관을 이해하는 변호인이 형사·민사 양면으로 피해를 회복합니다.",
    metaDescription: "법무법인 하이로 — 게임 아이템·계정 거래 사기 형사고소, 해킹·도용 피해 구제, 게임머니 편취 민사소송, 운영사 제재 이의제기 전문.",
    painPoints: [
      "수백만 원짜리 아이템·계정을 거래했는데 상대가 사라졌다",
      "계정이 해킹되어 아이템·재화가 모두 사라졌다",
      "게임머니·재화 편취 사기로 큰 금전적 피해를 입었다",
      "운영사로부터 부당한 영구정지 처분을 받았다",
    ],
    services: [
      { title: "아이템·계정 거래 사기 형사고소", desc: "사기죄·전자금융거래법 위반 등 적용 가능 죄명을 검토하고 고소장 작성·고소 동행." },
      { title: "해킹·도용 피해 구제", desc: "정보통신망법·개인정보보호법 위반에 따른 형사·민사 동시 대응, 가상자산·계정 환원 청구." },
      { title: "게임머니·재화 편취 민사소송", desc: "부당이득반환·손해배상 청구. 거래내역·채팅로그·운영사 협조요청 등 증거 확보." },
      { title: "운영사 제재 이의제기", desc: "약관 위반·부정행위 판단에 대한 운영사 이의신청, 불복 시 민사소송으로 정지처분 무효 확인." },
    ],
    process: [
      { step: "01", title: "피해 사실 정리", desc: "거래 메시지, 입금 내역, 게임 내 로그, 스크린샷 등 디지털 증거 정리" },
      { step: "02", title: "혐의·청구 구조 설계", desc: "사기·전자금융거래법·정보통신망법·민법상 청구권 등 최적 조합 선정" },
      { step: "03", title: "고소·소송 준비", desc: "고소장·소장 작성, 운영사 사실조회·증거보전 신청" },
      { step: "04", title: "수사·재판 동행", desc: "고소인 조사·검찰 단계 대응, 민사소송 변론 진행" },
    ],
  },
  "military": {
    label: "MILITARY CASES",
    title: "군사건",
    eyebrow: "MILITARY LAW",
    headline: "군 수사·군사법원·항고심사위원회의 모든 절차",
    description: "군형사사건, 군 징계·인사처분 항고, 국가배상, 병역 관련 분쟁까지—민간 변호사로서 군의 폐쇄적 절차를 이해하고, 군사법원법·군인사법·군인의 지위 및 복무에 관한 기본법 전 영역에서 의뢰인을 변호합니다.",
    metaDescription: "법무법인 하이로 — 군형사사건 변호, 군 징계·인사처분 항고, 국가배상, 병역·전공상 분쟁 전문.",
    painPoints: [
      "군에서 형사사건 피의자·피해자로 조사를 받고 있다",
      "부당한 징계·전역·인사처분을 받아 항고를 준비 중이다",
      "군 복무 중 다쳤지만 국가배상·보훈 처리가 거부되었다",
      "병역 관련 처분(병역면탈·전공상 불인정 등)에 다투고 싶다",
    ],
    services: [
      { title: "군형사사건 변호", desc: "군수사단·군검찰·군사법원 단계 변호. 군형법·일반형법 모두 대응, 보통군사법원·고등군사법원·대법원까지." },
      { title: "군 징계·인사처분 항고", desc: "징계항고·인사소청·항고심사위원회 절차 대리. 사실관계 입증·양정 다툼·전역 무효 청구까지." },
      { title: "국가배상·보훈 청구", desc: "군 복무 중 사망·상이에 대한 국가배상 청구, 국가유공자·보훈보상자 등록 거부·등급 불복 행정쟁송." },
      { title: "병역·전공상 분쟁", desc: "병역처분 불복, 전공상 인정 여부 다툼, 군무이탈·복무이탈 관련 행정·형사 대응." },
    ],
    process: [
      { step: "01", title: "사건 성격 파악", desc: "군 수사·징계·인사·보훈 등 사건 단계 및 관할 절차 확인" },
      { step: "02", title: "기록·증거 확보", desc: "수사기록 열람·등사, 의무기록, 진술서, 지휘관 보고서 등 수집" },
      { step: "03", title: "방어·청구 전략 수립", desc: "양형·무죄·징계 감경·처분 취소 등 목표별 전략 설계" },
      { step: "04", title: "군 절차·재판 동행", desc: "군 수사·군사법원·항고심사위·행정법원 단계별 변호인 동행" },
    ],
  },
  "civil": {
    label: "CIVIL LAW",
    title: "민사",
    eyebrow: "CIVIL LAW",
    headline: "의뢰인의 정당한 권익과 재산을 확실히 보호합니다",
    description: "대여금 반환, 계약 불이행으로 인한 손해배상, 임대차 및 부동산 분쟁 등 일상생활과 비즈니스에서 마주하는 다양한 사법적 이해관계를 정밀히 조정하고 강력히 대리합니다.",
    metaDescription: "법무법인 하이로 — 민사 전문. 대여금 청구, 손해배상, 임대차 분쟁, 부동산 소송, 가압류·강제집행 완결.",
    painPoints: [
      "빌려준 대여금이나 납품 대금을 상대방이 억지로 미루며 지급하지 않는다",
      "상대방의 계약 위반이나 불법행위로 인해 막대한 금전적 손해가 생겼다",
      "임대인·임차인 갈등으로 건물 명도 또는 임대차 보증금 반환이 시급하다",
      "소송 판례와 관련 법률이 복잡하여 변론을 어떻게 시작해야 할지 모른다",
    ],
    services: [
      { title: "대여금·물품대금 청구", desc: "차용증, 이행각서, 거래 내역 등의 객관적 증거를 기반으로 신속하게 채권을 회수합니다." },
      { title: "계약 위반 손해배상", desc: "귀책 사유로 발생한 상대방의 배상 범위를 법리적으로 산정하고 인과관계를 철저히 입증합니다." },
      { title: "부동산 및 임대차 송무", desc: "명도소송, 보증금 반환, 권리금 반환 청구 등 부동산 권리 관계 분쟁을 완결성 있게 해결합니다." },
      { title: "보전처분 및 강제집행", desc: "소송 전 가압류·가처분으로 자산 은닉을 막고 승소 판결 후 즉각 재산 조사 및 강제 집행을 실시합니다." },
    ],
    process: [
      { step: "01", title: "증거 자료 진단", desc: "계약서, 계좌 이체역, 메시지 등 청구 요건 입증 자료 분석" },
      { step: "02", title: "보전처분 신청", desc: "가압류·가처분을 통한 상대방 명의 재산 및 예금 동결" },
      { step: "03", title: "소장 접수 및 재판", desc: "합리적 청구 원인을 기재한 소장 제출 및 공판 변론 수행" },
      { step: "04", title: "승소 및 채권 회수", desc: "판결문 확보 후 집행관 사무소를 통한 강제집행 실시" },
    ],
  },
  "criminal": {
    label: "CRIMINAL LAW",
    title: "형사",
    eyebrow: "CRIMINAL LAW",
    headline: "경찰 수사 단계부터 최선의 방어권을 행사합니다",
    description: "갑작스러운 수사망 연루, 경제 범죄나 성범죄 혐의 직면 시 피의자 진술의 방향성을 정교하게 설정하고 영장실질심사와 본 공판까지 철저하게 밀착 조력합니다.",
    metaDescription: "법무법인 하이로 — 형사 전문. 경찰·검찰 수사 참관, 구속영장 실질심사, 재산범죄 및 성범죄 피의자 변호.",
    painPoints: [
      "갑작스럽게 경찰서로부터 피의자 조사를 받으러 출석하라는 전화를 받았다",
      "지인이나 비즈니스 파트너로부터 사기·배임·횡령죄로 형사 고소당했다",
      "구속영장이 청구되어 불구속 수사를 위한 구속영장실질심사를 앞두고 있다",
      "상대방의 불법행위에 대해 강력한 처벌과 합의금을 이끌어내고 싶다",
    ],
    services: [
      { title: "수사 조사 동석 조력", desc: "첫 진술 전 모의 조사를 실시하고 변호사가 동석하여 불리한 진술 조작을 적극 차단합니다." },
      { title: "구속영장 대응 및 보석 청구", desc: "도주 우려나 증거 인멸의 우려가 없음을 적극 주장하여 불구속 상태에서 재판을 받도록 합니다." },
      { title: "재산·성범죄 전문 대응", desc: "사기, 횡령, 배임 등 경제범죄와 성폭력처벌법 위반, 음주운전 사고 등에 정밀 대응합니다." },
      { title: "피해자 형사 고소 대리", desc: "범죄 구성요건을 정밀하게 갖춘 고소장을 작성 및 제출하고 엄벌 탄원을 대리합니다." },
    ],
    process: [
      { step: "01", title: "피의 사실 정밀 진단", desc: "고소장 열람 신청 및 구체적인 범죄 혐의 및 쟁점 파악" },
      { step: "02", title: "진술 로드맵 설계", desc: "자백/부인 여부 결정 및 일관되고 신뢰성 있는 진술 뼈대 구성" },
      { step: "03", title: "변호인 의견서 제출", desc: "대법원 무죄 판례 및 감형 양형 사유를 집약한 의견서 제출" },
      { step: "04", title: "공판 변론 및 합의", desc: "법정 변론 및 피해자와의 정밀한 합의 조건 협상 대행" },
    ],
  },
  "labor": {
    label: "LABOR & HR",
    title: "인사노무",
    eyebrow: "LABOR & HR LAW",
    headline: "근로기준법과 집단노동법의 정교한 해석으로 권익을 실현합니다",
    description: "부당해고 구제신청, 임금체불, 직장 내 괴롭힘, 통상임금 분쟁 등 노동 갈등 속에서 노동위원회 심판 절차 및 근로감독관 조사에 입체적으로 대응합니다.",
    metaDescription: "법무법인 하이로 — 인사노무 전문. 부당해고 구제신청, 임금체불·퇴직금 청구, 노동위 대리, 노동 자문.",
    painPoints: [
      "정당한 사유나 서면 통보 없이 구두로 갑작스럽게 해고 처분을 받았다",
      "수개월 동안 밀린 급여나 미지급 수당 및 퇴직금 정산이 되지 않는다",
      "직장 내에서 괴롭힘이나 따돌림, 성희롱을 당하고도 대처 방법을 모른다",
      "회사의 취업규칙 개정이나 노무 관리에 대한 전문적인 법률 검토가 필요하다",
    ],
    services: [
      { title: "부당해고 구제신청", desc: "지방노동위원회 및 중앙노동위원회 구제 신청부터 행정소송까지 전 단계를 전담 대리합니다." },
      { title: "임금체불 및 퇴직금 청구", desc: "정확한 미지급 근로시간을 계량 산정하고 노동청 진정부터 민사소송까지 일괄 처리합니다." },
      { title: "직장 내 괴롭힘·성희롱 대응", desc: "법정 절차에 적합한 가해 정황 증거 수집과 회사 내부 조사 동행 및 사용자 책임 추궁을 대리합니다." },
      { title: "기업 노무·컨플라이언스 자문", desc: "취업규칙 설계, 근로계약서 검토, 징계위원회 운영 등 노동법 리스크 사전 차단 솔루션을 제공합니다." },
    ],
    process: [
      { step: "01", title: "노무 갈등 분석", desc: "근로자 지위 유무, 해고 사유 실질성, 체불액 정밀 산정" },
      { step: "02", title: "증거 입증 설계", desc: "출퇴근 기록, 업무 지시 카카오톡, 동료 진술 등 객관화" },
      { step: "03", title: "노동청 진정 / 노동위 접수", desc: "이유서 및 진정서 제출을 통한 주도권 조기 확보" },
      { step: "04", title: "심문회의 대리 및 합의", desc: "지노위 심문회의 참석 구두 변론 및 유리한 합의 조율" },
    ],
  },
  "serious-accident": {
    label: "SERIOUS ACCIDENTS",
    title: "중대재해",
    eyebrow: "SERIOUS ACCIDENT LAW",
    headline: "중대재해 리스크, 철저한 예방과 강력한 현장 대응으로 해결합니다",
    description: "중대재해처벌법 및 산업안전보건법에 따른 컴플라이언스 체계 구축 조력과 함께 현장 사고 발생 시 초기 수사부터 검찰 송치까지 밀착 변호 서비스를 제공합니다.",
    metaDescription: "법무법인 하이로 — 중대재해처벌법 컴플라이언스 자문, 산업재해 형사 피의자 방어, 현장 사고 수사 대처.",
    painPoints: [
      "우리 사업장에 중대재해처벌법이 준수되도록 안전보건확보의무 체계를 만들어야 한다",
      "사업장 내 인명 사고가 발생하여 경찰 및 고용노동부의 합동 수사를 직면했다",
      "경영책임자가 징역형 등 형사책임을 받게 될 리스크에 노출되어 있다",
      "안전조치 미비로 인한 과실치사 혐의 수사에 변호인 동행이 당장 필요하다",
    ],
    services: [
      { title: "중대재해처벌법 컴플라이언스", desc: "안전보건관리체계 구축, 위해 요인 점검, 전담 조직 구성 등 컨설팅 서비스를 제공합니다." },
      { title: "산재 사고 수사 초기 대응", desc: "노동부 및 경찰의 압수수색 및 현장 검증 즉시 동행 및 임직원 조사 시 변호인 배석 방어를 제공합니다." },
      { title: "산업안전보건법 위반 소송", desc: "과실 요건 분석과 법리적 한계를 가려내어 기소 유예 혹은 재판상 감경을 도출합니다." },
      { title: "안전 진단 및 컨설팅 자문", desc: "정기 모니터링을 통한 법 개정 실태 점검 및 협력업체 상생 안전 가이드라인을 수립합니다." },
    ],
    process: [
      { step: "01", title: "안전 의무 현황 진단", desc: "기존 안전보건 매뉴얼 및 유해 요인 방치 점검" },
      { step: "02", title: "수사 즉각 밀착 조력", desc: "사고 발생 즉시 현장 지원 태스크포스(TF) 가동 및 배석" },
      { step: "03", title: "법적 쟁점 발굴 서면", desc: "안전보건의무 이행 사실 소명 및 인과관계 단절 입증" },
      { step: "04", title: "기소 방어 및 판결 유도", desc: "검찰 단계 무혐의 종결 또는 법원 단계 과실 감형 유도" },
    ],
  },
  "corporate": {
    label: "CORPORATE LAW",
    title: "기업",
    eyebrow: "CORPORATE LAW",
    headline: "신속한 비즈니스 결정과 법률적 안정을 유기적으로 결합합니다",
    description: "M&A, 주주간 계약, 인사이트 지식재산권 양도, 영업비밀 유출 분쟁, 이사회 운영 자문 등 스타트업부터 중견·대기업까지 최적의 법적 가이드라인을 안내합니다.",
    metaDescription: "법무법인 하이로 — 기업 자문 및 송무 전문. 주주간 계약, 영업비밀 침해 대응, M&A 실사, 사외 법무실 조력.",
    painPoints: [
      "해외 투자 유치 또는 M&A 추진 중 상세한 법률 실사와 계약서 독소조항 검토가 시급하다",
      "공동 창업자 간의 주주 간 계약(SHA)을 명확히 정의하지 못해 갈등이 발생했다",
      "퇴사한 임직원이 회사 핵심 기술이나 영업비밀을 무단 반출하여 대처가 필요하다",
      "상시적인 경영 활동 중 발생할 수 있는 법적 시비를 리스크 진단으로 예방하고 싶다",
    ],
    services: [
      { title: "상시 기업 법률 자문", desc: "사내 변호사를 둔 것과 같이 합리적인 비용으로 일상적인 계약서 검토 및 법률의견서를 제공합니다." },
      { title: "영업비밀 및 핵심기술 유출 방어", desc: "부정경쟁방지법에 기한 전직금지가처분 신청 및 신속한 형사 고소 절차를 통해 정보 유출을 차단합니다." },
      { title: "M&A 및 투자 라운드 조력", desc: "기업 실사(Due Diligence)부터 텀시트 분석, 투자계약 조항 조율까지 투자 거래를 완벽히 에스코트합니다." },
      { title: "경영권 분쟁 및 주총 대리", desc: "우호 주주 확보, 임시주총 소집 요청, 직무집행정지가처분 등 주주 권리 다툼을 주도합니다." },
    ],
    process: [
      { step: "01", title: "비즈니스 모델 분석", desc: "비즈니스 모델과 규제 리스크의 연계성 면밀 평가" },
      { step: "02", title: "계약 요건 검토", desc: "계약서 독소조항 및 주주 이익 보호 우선 장치 마련" },
      { step: "03", title: "협상 테이블 대리", desc: "분쟁 당사자 간 전략적 중재 또는 적극적 가처분 소 제기" },
      { step: "04", title: "지속 가능한 컴플라이언스", desc: "자문 의견 확립에 따른 후속 기업 실무 안정 조치 가이드" },
    ],
  },
  "defense": {
    label: "DEFENSE INDUSTRY",
    title: "방산",
    eyebrow: "DEFENSE INDUSTRY LAW",
    headline: "국방 및 방위산업 계약의 특수성과 법적 갈등을 정확하게 꿰뚫습니다",
    description: "방위사업청 조달 계약, 하도급 분쟁, 군수조달 참여 적격성 확보 및 부정당업자 제재처분 집행정지와 같은 행정 송무에 독보적인 조력을 제시합니다.",
    metaDescription: "법무법인 하이로 — 방위산업 전문. 부정당업자 제재 처분 취소 소송, 방위사업청 계약 분쟁, 방산 컴플라이언스.",
    painPoints: [
      "방위사업청 등 발주 기관으로부터 부당한 입찰 참가 제한(부정당업자) 처분을 통보받았다",
      "방산 물자 조달 하도급 계약 중 납기 지연에 따른 지체상금 분쟁이 생겼다",
      "방위사업법 및 군사보호구역 관련 안보 규정에 저촉될 우려가 있어 검토가 필요하다",
      "군수 사업 수주 입찰서의 법적 조건 분석 및 이의신청 제기가 필요하다",
    ],
    services: [
      { title: "부정당업자 제재 처분 취소", desc: "입찰 참가 제한 처분에 대항하여 즉각 효력정지 가처분을 인용받고 취소소송을 주도합니다." },
      { title: "방산 지체상금 면제 분쟁", desc: "발주처 귀책이나 불가항력 사유를 철저히 소명하여 과도한 지체상금 부과 처분을 방어합니다." },
      { title: "방위사업 계약 자문", desc: "국방 획득 사업 입찰 지침 검토 및 공동 개발 계약서(R&D) 등의 지식재산권 귀속 조항을 자문합니다." },
      { title: "군수조달 소송 대리", desc: "계약 대금 미지급, 물품 하자 분쟁 등 법원 재판 및 분쟁 조정위원회를 철저하게 수행합니다." },
    ],
    process: [
      { step: "01", title: "방산 절차 확인", desc: "방사청 지침 및 조달 계약 조건상 특례 요건 분석" },
      { step: "02", title: "효력정지 신청 우선", desc: "입찰 자격 조기 단절 방지를 위한 행정처분 효력정지 즉시 신청" },
      { step: "03", title: "취소 사유 법리 구성", desc: "재량권 일탈·남용, 과잉금지 원칙 등 행정법상 핵심 법리 전개" },
      { step: "04", title: "사업 기회 보존 및 완결", desc: "소송 최종 승소를 통한 입찰 참가 자격 완벽 복원" },
    ],
  },
  "military-criminal": {
    label: "MILITARY CRIMINAL",
    title: "군형사",
    eyebrow: "MILITARY CRIMINAL LAW",
    headline: "군 법무관 출신이 폐쇄적인 군 사법 절차의 방어벽이 되어 드립니다",
    description: "군형법이 엄격하게 적용되는 현역 장병, 군무원 등의 특수 지위를 이해하고 군사 경찰·군 검찰 조사 단계부터 보통군사법원 공판까지 군 전문 변호인단이 대응합니다.",
    metaDescription: "법무법인 하이로 — 군형사 전문. 군인·군무원 범죄 피의자 방어, 군 징계 조력, 군사재판 대리.",
    painPoints: [
      "현역 장교·부사관·병사 또는 군무원 신분으로 영내/영외 형사 사건 조사를 받게 되었다",
      "상명하복의 특수성 아래 항명, 초병폭행, 군성범죄 등 엄벌 요건 혐의에 직면했다",
      "보통징계위원회의 감봉·정직·파면 등의 중징계 처분을 받고 인사소청 및 항고가 급하다",
      "군사 재판 특성상 민간 사법기관과 달라 법률 조력을 얻기가 까다롭다",
    ],
    services: [
      { title: "군사 수사 절차 밀착 대리", desc: "군사경찰·군검찰의 초기 피의자 심문 과정에 법무관 출신 변호사가 밀착 동행하여 진술을 적극 보호합니다." },
      { title: "군사재판 변론 수행", desc: "계급 구조에 따른 위압적 수사와 재판 환경을 탈피하고 객관적 법리로서 합리적 양형을 도출합니다." },
      { title: "군 징계 및 소청 대리", desc: "인사처분 및 부당 징계 처분에 대항하여 항고 이유서를 명확히 서술하고 항고심사위에 대응합니다." },
      { title: "군무이탈·명예훼손 조력", desc: "가혹행위에 의한 탈영 여부 등을 면밀히 가려내고 군 조직 내 괴롭힘 등의 피해 복구를 지원합니다." },
    ],
    process: [
      { step: "01", title: "군 관할권 판별", desc: "개정 군사법원법에 따른 민간 법원/군사법원 재판 관할 정리" },
      { step: "02", title: "군 수사 기록 확보", desc: "군 내 수사 자료 등 신속한 정보공개 청구 및 증거 검토" },
      { step: "03", title: "징계/형사 병행 방어", desc: "형사처벌 방어와 동시에 인사상 직위해제 무효 등 병행 방안 기획" },
      { step: "04", title: "군사법원 재판 출석", desc: "법정 동석 구두 변론 및 억울한 양형 해소 변호 완결" },
    ],
  },
  "entertainment": {
    label: "ENTERTAINMENT",
    title: "엔터테인먼트",
    eyebrow: "ENTERTAINMENT LAW",
    headline: "크리에이터와 아티스트의 고유한 가치와 법적 권리를 온전히 실현합니다",
    description: "엔터테인먼트 전속계약 효력 해지, 저작권 분쟁, 퍼블리시티권 침해, 악의적 명예훼손에 대한 신속 고소 등 엔터 업계 생리를 꿰뚫는 토털 법률 서비스를 제안합니다.",
    metaDescription: "법무법인 하이로 — 엔터테인먼트 전문. 전속계약 해지 소송, 저작권 소송, 초상권 분쟁, 명예훼손 형사 고소.",
    painPoints: [
      "기획사와의 불공정한 수익 배분, 활동 미지원으로 전속계약 해지를 요구하고 싶다",
      "제작한 음원, 대본, 일러스트 등 저작물이 무단 유출되거나 상업적으로 도용당했다",
      "포털 사이트나 SNS에 악성 댓글 및 허위사실이 유포되어 평판 유지가 곤란하다",
      "에이전시 계약서 조항 중 지식재산권 귀속이나 가혹한 위약금 조건이 우려된다",
    ],
    services: [
      { title: "전속계약 효력정지 가처분", desc: "불공정한 계약 조건을 입증하고 가처분을 통해 법적으로 기획사 계약 구속으로부터 조기 이탈시킵니다." },
      { title: "저작권 및 침해금지 소송", desc: "저작물 동일성유지권, 복제권 침해 사실을 감정하고 침해 금지 소송 및 손해배상을 수행합니다." },
      { title: "퍼블리시티권 및 초상권 보호", desc: "아티스트의 성명이나 초상을 상업적으로 무단 도용한 제3자를 상대로 강력한 제재 조치를 펼칩니다." },
      { title: "명예훼손 범죄 엄정 고소", desc: "인터넷상의 모욕·명예훼손 범죄 채증 자료 수집, 피의자 신원 추적 및 예외 없는 형사 단죄를 보장합니다." },
    ],
    process: [
      { step: "01", title: "계약서 독소 조항 평가", desc: "문화체육관광부 표준계약서 규정 위반 및 불공정 조항 식별" },
      { step: "02", title: "가처분 및 소 제기", desc: "신속한 독자적 활동 보장을 위한 전속계약 효력정지 가처분 접수" },
      { step: "03", title: "도용 정황 채증 소송", desc: "IP 가치 산정 및 권익 침해 규모 평가에 기반한 손해배상 소송 진행" },
      { step: "04", title: "권익 승소 및 합의 권고", desc: "판결 인용 또는 아티스트 평판 유지를 고려한 비공개 합의 마감" },
    ],
  },
  "administrative": {
    label: "ADMINISTRATIVE LAW",
    title: "행정",
    eyebrow: "ADMINISTRATIVE LAW",
    headline: "국가 및 공공기관의 부당한 처분에 당당히 맞섭니다",
    description: "영업정지, 의사·세무사 등 자격면허 취소, 토지수용 보상 이의제기, 부과된 행정제재에 대해 강력한 행정심판 및 행정소송으로 구제해 드립니다.",
    metaDescription: "법무법인 하이로 — 행정소송 전문. 영업정지 취소 소송, 자격면허 구제 행정심판, 토지수용 보상 이의제기.",
    painPoints: [
      "청소년 주류 판매 등 부당한 사유로 청문회 통보 없이 갑작스럽게 영업 정지 처분을 받았다",
      "보건복지부나 국세청 처분으로 전문직 면허가 취소될 심각한 위기 상황이다",
      "공익 사업 추진에 따른 토지수용 결정액이 시세에 미치지 못해 수용 재결을 다투고 싶다",
      "행정 처분 집행으로 인해 당장 매출과 신용에 회복 불가능한 손해가 예상된다",
    ],
    services: [
      { title: "행정처분 집행정지 신청", desc: "행정 소송 본안 판결 전까지 처분의 효력을 정지시켜 영업과 일상의 불이익을 방지합니다." },
      { title: "행정심판 대리 청구", desc: "사법 절차에 비해 기간과 절차가 비교적 신속한 행정심판을 통해 행정청 스스로 시정하도록 유도합니다." },
      { title: "영업정지·면허취소 처분 취소 소송", desc: "행정 제재 절차상의 흠결, 재량권 일탈 행위를 지적하여 행정 처분의 무효와 취소를 법원에서 증명합니다." },
      { title: "토지수용 수용재결 송무", desc: "감정 평가 오류 지적 및 정당한 보상가치 재평가를 이끌어내는 소송 절차를 수행합니다." },
    ],
    process: [
      { step: "01", title: "처분서 절차 분석", desc: "행정절차법상 사전 통지, 의견 수렴 등 적법 절차 준수 검토" },
      { step: "02", title: "집행정지 긴급 청구", desc: "처분 통보 90일 내의 제척기간 준수 및 긴급 효력정지 신청" },
      { step: "03", title: "본안 행정 소송 진행", desc: "처분의 가혹성, 공익적 손실에 비한 사익 피해 주장 서면 전개" },
      { step: "04", title: "처분 취소 확정", desc: "법원 인용 결정을 통한 행정 처분 말소 및 일상 업무 회복" },
    ],
  },
  "family": {
    label: "FAMILY & INHERITANCE",
    title: "가사 및 상속",
    eyebrow: "FAMILY LAW",
    headline: "가족 간의 갈등을 따뜻하고 섬세하며 법적으로 완벽하게 정리해 드립니다",
    description: "이혼 시 정당한 재산 분할과 위자료 및 양육권 확보, 부모 사후 유산 상속분 기여도 인정, 억울하게 배제된 유류분 반환 청구 소송에 이르기까지 깊은 신뢰로 동행합니다.",
    metaDescription: "법무법인 하이로 — 이혼 및 상속 전문. 재산분할 소송, 양육권 분쟁, 기여분 판결, 유류분 반환 소송.",
    painPoints: [
      "배우자의 외도나 갈등으로 이혼을 준비하며 기여도에 맞는 확실한 재산분할을 원한다",
      "미성년 자녀를 위해 반드시 양육권자로 지정받고 충분한 양육비를 책정하고 싶다",
      "부모 사후 형제간의 상속 다툼이 생겨 부모 부양 기여도를 엄밀히 법적으로 인정받아야 한다",
      "특정 형제에게만 사전 증여된 유산으로 인해 내 몫의 상속 유류분이 크게 침해당했다",
    ],
    services: [
      { title: "재산분할 및 위자료 소송", desc: "혼인 유지 기간 동안의 잠재적 재산 형성 기여 요소를 계량 평가하여 정당한 재산 몫을 지켜냅니다." },
      { title: "양육권 및 친권 지정 송무", desc: "자녀의 복리와 성장을 위한 최선의 환경을 객관화하여 양육권 판결을 받아내고 정기 양육비를 설계합니다." },
      { title: "기여분 및 상속재산분할", desc: "부모 부양, 요양 사실, 가업 상속 기여 요인을 적극 주장하여 형제간 유산 안배의 형평성을 맞춥니다." },
      { title: "유류분 반환 청구 소송", desc: "사전 증여된 재산 내역을 금융 추적으로 색출하고 법정 상속 의무분만큼 확실하게 반환 청구합니다." },
    ],
    process: [
      { step: "01", title: "가족 관계 진단", desc: "갈등 원인 식별 및 혼인 재산 형성 목록, 기여 요건 종합" },
      { step: "02", title: "자산 확인 및 추적", desc: "부동산 조회사실, 계좌거래역, 주식 등 숨긴 재산 정밀 색출" },
      { step: "03", title: "가정법원 조정/소송", desc: "조정 위원회를 통한 원만한 조율 시도, 불성립 시 재판 소송 전개" },
      { step: "04", title: "가사 결정 및 명의 이전", desc: "양육자 확정, 위자료 지급 확약 및 상속 자산 상호 정리 마감" },
    ],
  },
  "intellectual-property": {
    label: "INTELLECTUAL PROPERTY",
    title: "지적재산권",
    eyebrow: "INTELLECTUAL PROPERTY LAW",
    headline: "무형의 자산가치를 특허법 및 저작권법의 고도로 보호합니다",
    description: "특허, 실용신안, 디자인, 상표권 침해에 관한 가처분 및 본안 금지 청구소송, 침해죄 형사 고소와 손해액 입증 절차를 다각도로 설계합니다.",
    metaDescription: "법무법인 하이로 — 특허 및 상표 소송 전문. 상표 무단 도용 금지 소송, 저작권 분쟁 조력, 특허 심판.",
    painPoints: [
      "우리가 독점 등록한 특허나 상표를 경쟁업체가 무단 모방하여 동종 상품을 출시했다",
      "웹소설, 그림, 소프트웨어 등 저작물 침해로 저작권 위반 형사 고소 및 중지가 시급하다",
      "상대방으로부터 근거 없는 특허권/상표권 침해 경고장(내용증명)을 받아 억울하다",
      "기술 제휴 계약이나 브랜드 라이선싱 진행 과정에 정교한 계약 검토를 받고 싶다",
    ],
    services: [
      { title: "침해금지 가처분 소송", desc: "경쟁사의 무단 상품 생산 및 유통을 신속히 동결시키고 대리점 판매 금지 등 처분을 이끕니다." },
      { title: "특허청 특허심판원 소청", desc: "상대방 권리의 무효 심판 청구, 권리범위 확인심판 등을 대리하여 분쟁의 근본을 타파합니다." },
      { title: "IP 침해 손해배상 청구", desc: "무단 사용에 따른 기회 비용, 판매수익 등 침해 규모를 법원에 정밀 입증해 실질적 배상을 얻어냅니다." },
      { title: "저작권 및 소스코드 분쟁", desc: "디지털 소스코드, 폰트 파일 무단 도용 합의금 남발 등에 합리적인 대응 가이드를 세웁니다." },
    ],
    process: [
      { step: "01", title: "권리 유효성 진단", desc: "해당 권리의 존속 기간, 선행 기술 존재 여부 및 권리 범위 점검" },
      { step: "02", title: "침해 내용증명 발송", desc: "경고장 송달을 통한 무단 모방행위 중단 경고 및 공식 압박" },
      { step: "03", title: "가처분 및 금지 송무", desc: "유통 및 생산을 급박히 중지시키는 임시처분 법원 신청" },
      { step: "04", title: "손해배상 완료 승소", desc: "침해자의 실제 매출 조사를 통한 정밀 보상 판결 확정" },
    ],
  },
  "immigration": {
    label: "IMMIGRATION",
    title: "이민",
    eyebrow: "IMMIGRATION LAW",
    headline: "국경을 넘는 비즈니스와 체류의 법적 안전을 완벽히 설계합니다",
    description: "외국인 우수 인재 투자 비자(D-8), 전문 취업 비자, 국적 귀화 신청 및 출입국관서의 강제퇴거·출국명령 처분 취소 소송에 이르기까지 출입국 전반에 정통합니다.",
    metaDescription: "법무법인 하이로 — 이민 및 외국인 법률 전문. 투자 비자, 취업 비자 발급, 출국명령 취소 소송, 국적 회복.",
    painPoints: [
      "국내에 합법적인 기업 법인을 설립하고 외국인 투자자 비자(D-8)를 수령하고자 한다",
      "기술·경영 전문 외국인 직원의 채용을 완료했으나 취업 비자 발급이 반려되어 곤란하다",
      "사소한 법 위반이나 행정 위반 혐의로 출입국청으로부터 강제퇴거 또는 출국권고를 받았다",
      "대한민국 국적 귀화 심사 과정의 흠결이나 불허가 결정에 이의제기 소송이 시급하다",
    ],
    services: [
      { title: "외국인 투자(D-8) 및 취업 비자 대행", desc: "외국인직접투자 신고부터 법인 등기, 세무서 등록, 비자 발급까지 원스톱 대행을 보장합니다." },
      { title: "출국명령·강제퇴거 취소 소송", desc: "출입국청의 재량적 가혹성을 주장하여 인도적 사유에 기한 처분 취소 행정 소송을 진행합니다." },
      { title: "귀화 불허가 취소 청구", desc: "대한민국 체류 요건, 품행 단정 조항 등의 부당한 불인정을 법리적으로 다투어 귀화 자격을 복원합니다." },
      { title: "상시 외국인 법무 자문", desc: "외국인 고용 절차, 세무 송금 등 글로벌 비즈니스 기업 운영에 최적 법적 가이드를 드립니다." },
    ],
    process: [
      { step: "01", title: "체류 목적 요건 진단", desc: "체류 목적, 잔고 증명, 출입국 이력 등 적격성 정밀 평가" },
      { step: "02", title: "서류 준비 및 행정 청구", desc: "비자 신청 또는 출국 정황 소명 서류 관서 접수" },
      { step: "03", title: "행정 소송 및 집행정지", desc: "출국명령에 대항한 긴급 집행정지 및 취소소송 법원 접수" },
      { step: "04", title: "체류 자격 안정 승인", desc: "비자 발급 또는 재판 승소를 통한 국내 합법 거주권 확보" },
    ],
  },
};

function usePracticeCases(field) {
  const [cases, setCases] = useState([]);
  useEffect(() => {
    if (!field) return;
    fetch(`/api/blog?practiceArea=${encodeURIComponent(field)}&limit=6`)
      .then((r) => r.json())
      .then((res) => setCases(res.data || []))
      .catch(() => {});
  }, [field]);
  return cases;
}

function formatDate(v) {
  if (!v) return "";
  const d = new Date(String(v).replace(" ", "T"));
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("ko-KR", { year: "numeric", month: "short", day: "numeric" });
}

export default function PracticeDetailPage() {
  const { field } = useParams();
  const data = FIELDS[field];
  const ref = useReveal();
  const cases = usePracticeCases(field);
  const isMobile = useIsMobile();
  const isCorporateMobile = field === "corporate" && isMobile;

  if (!data) return <Navigate to="/practice" replace />;

  return (
    <div ref={ref}>
      <Seo
        path={`/practice/${field}`}
        title={`${data.title} — 법무법인 하이로`}
        description={data.metaDescription}
        jsonLd={buildBreadcrumbJsonLd([
          { name: "홈", path: "/" },
          { name: "업무분야", path: "/practice" },
          { name: data.title, path: `/practice/${field}` },
        ])}
      />

      {/* B2B 모바일: 히어로 간소화 — 텍스트 삭제, CTA만 */}
      {isCorporateMobile ? (
        <section style={{
          background: "linear-gradient(135deg, #0a1628 0%, #0f2d5e 100%)",
          padding: "128px 20px 36px",
          textAlign: "center",
        }}>
          <img src="/corp-logo-v4.png" alt="하이로" style={{ height: 48, margin: "0 auto 16px" }} />
          <h1 style={{ fontSize: 24, fontWeight: 700, color: "#fff", marginBottom: 24 }}>
            B2B 기업법무센터
          </h1>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/consultation" style={{
              background: "var(--accent-gold)", color: "#fff", padding: "14px 32px",
              fontSize: 14, fontWeight: 600, textDecoration: "none", borderRadius: 4,
              display: "inline-flex", alignItems: "center", gap: 6,
            }}>
              <Phone size={15} /> 상담 예약
            </Link>
            <a href="tel:02-6925-6757" style={{
              border: "1px solid rgba(255,255,255,0.2)", color: "rgba(255,255,255,0.7)",
              padding: "14px 32px", fontSize: 14, textDecoration: "none", borderRadius: 4,
            }}>
              02-6925-6757
            </a>
          </div>
        </section>
      ) : (
        <PublicHero
          eyebrow={data.eyebrow}
          title={data.headline}
          description={data.description}
          primaryAction={{ to: "/consultation", label: "상담 예약", icon: <Phone size={15} /> }}
          secondaryAction={{ href: "tel:02-6925-6757", label: "02-6925-6757" }}
        />
      )}

      {/* B2B 모바일: 스탯 한 줄 */}
      {isCorporateMobile && (
        <section style={{ background: "#fff", padding: "24px 16px" }}>
          <div style={{
            display: "flex",
            justifyContent: "space-around",
            alignItems: "center",
            gap: 8,
          }}>
            {CORPORATE_STATS.map((stat, i) => (
              <div key={i} style={{ textAlign: "center", flex: 1 }}>
                <span style={{ fontSize: 22, fontWeight: 800, color: "#0f2d5e", display: "block" }}>
                  {stat.number}
                </span>
                <span style={{ fontSize: 11, color: "#6b7280", marginTop: 2, display: "block" }}>
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ━━━ 의뢰인 고민 ━━━ */}
      <section style={{ background: isCorporateMobile ? "#f8f6f2" : "#fff", padding: "var(--section-py) 24px" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <SectionHeading eyebrow="PAIN POINTS" title="이런 상황이라면 지금 바로 상담하세요" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 stagger">
            {data.painPoints.map((p, i) => (
              <SurfaceCard key={i} className="reveal flex items-start gap-3" style={{ padding: "20px 24px", background: "var(--bg-primary)", borderLeft: "3px solid var(--accent-gold)" }}>
                <AlertTriangle size={18} color="var(--accent-gold)" strokeWidth={2} style={{ flexShrink: 0, marginTop: 2 }} />
                <p style={{ fontSize: 14, color: "var(--gray-600)", lineHeight: 1.6, margin: 0 }}>{p}</p>
              </SurfaceCard>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━ 서비스 (B2B 모바일: 1열, 색상 구분) ━━━ */}
      <section style={{ background: isCorporateMobile ? "#0a1628" : "var(--bg-primary)", padding: "var(--section-py) 24px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <SectionHeading
            eyebrow="WHAT WE DO"
            title={`${data.title} 분야 주요 서비스`}
            style={isCorporateMobile ? { color: "#fff" } : undefined}
          />
          <div className={isCorporateMobile ? "stagger" : "grid grid-cols-1 md:grid-cols-2 gap-6 stagger"} style={isCorporateMobile ? { display: "flex", flexDirection: "column", gap: 12 } : undefined}>
            {data.services.map((s, i) => (
              <SurfaceCard key={i} className="reveal" style={{
                padding: isCorporateMobile ? "24px 20px" : "32px 28px",
                background: isCorporateMobile ? "rgba(255,255,255,0.06)" : undefined,
                border: isCorporateMobile ? "1px solid rgba(255,255,255,0.08)" : undefined,
              }}>
                <div className="flex items-start gap-3 mb-3">
                  <CheckCircle2 size={20} color="var(--accent-gold)" strokeWidth={2} style={{ flexShrink: 0, marginTop: 2 }} />
                  <h3 style={{ fontSize: 17, fontWeight: 600, color: isCorporateMobile ? "#fff" : "var(--text-primary)", margin: 0 }}>{s.title}</h3>
                </div>
                <p style={{ fontSize: 13.5, color: isCorporateMobile ? "rgba(255,255,255,0.6)" : "var(--gray-500)", lineHeight: 1.8, fontWeight: 300, marginLeft: 32 }}>{s.desc}</p>
              </SurfaceCard>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━ 절차 ━━━ */}
      <section style={{ background: "#fff", padding: "var(--section-py) 24px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <SectionHeading eyebrow="OUR PROCESS" title="사건 처리 절차" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 stagger">
            {data.process.map((p, i) => (
              <SurfaceCard key={i} className="reveal" style={{ padding: "28px 22px" }}>
                <p className="font-en" style={{ fontSize: 24, fontWeight: 300, color: "var(--accent-gold)", marginBottom: 12 }}>{p.step}</p>
                <h4 style={{ fontSize: 15, fontWeight: 600, color: "var(--text-primary)", marginBottom: 8 }}>{p.title}</h4>
                <p style={{ fontSize: 13, color: "var(--gray-500)", lineHeight: 1.7, fontWeight: 300, margin: 0 }}>{p.desc}</p>
              </SurfaceCard>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━ 사건사례 ━━━ */}
      {cases.length > 0 && (
        <section style={{ background: "var(--bg-primary)", padding: "var(--section-py) 24px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <SectionHeading eyebrow="CASE STUDIES" title={`${data.title} 사건사례`} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 stagger">
              {cases.map((post) => (
                <a
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="reveal"
                  style={{ textDecoration: "none", display: "block" }}
                >
                  <SurfaceCard style={{ padding: "24px 22px", height: "100%", cursor: "pointer" }}>
                    {post.thumbnailUrl && (
                      <div style={{ marginBottom: 14, borderRadius: 6, overflow: "hidden", height: 140 }}>
                        <img src={post.thumbnailUrl} alt={post.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      </div>
                    )}
                    <h4 style={{ fontSize: 15, fontWeight: 600, color: "var(--text-primary)", marginBottom: 8, lineHeight: 1.5 }}>
                      {post.title}
                    </h4>
                    {post.excerpt && (
                      <p style={{ fontSize: 13, color: "var(--gray-500)", lineHeight: 1.7, margin: "0 0 12px", fontWeight: 300,
                        display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                        {post.excerpt}
                      </p>
                    )}
                    <span style={{ fontSize: 12, color: "var(--gray-400)", display: "flex", alignItems: "center", gap: 4 }}>
                      {formatDate(post.publishedAt || post.createdAt)}
                      <span style={{ marginLeft: "auto", color: "var(--accent-gold)", fontSize: 12, fontWeight: 600 }}>
                        자세히 보기 →
                      </span>
                    </span>
                  </SurfaceCard>
                </a>
              ))}
            </div>
            <div style={{ textAlign: "center", marginTop: 32 }}>
              <Link
                to={`/blog?practiceArea=${field}`}
                style={{ fontSize: 13, fontWeight: 600, color: "var(--accent-gold)", textDecoration: "none",
                  display: "inline-flex", alignItems: "center", gap: 4 }}
              >
                {data.title} 관련 글 모두 보기 <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* B2B 모바일: 구성원 섹션 */}
      {isCorporateMobile && <CorporateMembersSection />}

      {/* B2B 모바일: 뉴스 섹션 (HIGHLAW MAIN과 동일) */}
      {isCorporateMobile && <HomeNewsSection />}

      {/* ━━━ CTA ━━━ */}
      <section style={{ background: "linear-gradient(135deg, #0a1628 0%, #0f1d32 100%)", padding: "80px 24px" }}>
        <div className="text-center reveal" style={{ maxWidth: 640, margin: "0 auto" }}>
          <div className="sep mx-auto" style={{ marginBottom: 32 }} />
          <h2 className="font-serif-kr" style={{ fontSize: "clamp(1.4rem, 3vw, 1.9rem)", fontWeight: 300, color: "#fff", marginBottom: 16, lineHeight: 1.5 }}>
            {data.title} 사건, 시간이 결과를 바꿉니다
          </h2>
          <p style={{ fontSize: 15, color: "var(--white-60)", lineHeight: 1.8, fontWeight: 300, marginBottom: 36 }}>
            법무법인 하이로의 전문 변호사가 직접 상담합니다.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/consultation" className="inline-flex items-center gap-2 transition-all duration-300 hover:opacity-90" style={{ background: "var(--accent-gold)", color: "#fff", padding: "16px 40px", fontSize: 15, fontWeight: 600 }}>
              <Phone size={16} /> 지금 상담 예약 <ArrowRight size={14} />
            </Link>
            <a href="tel:02-6925-6757" className="inline-flex items-center gap-2" style={{ border: "1px solid var(--white-15)", color: "var(--white-40)", padding: "16px 40px", fontSize: 15 }}>
              02-6925-6757
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
