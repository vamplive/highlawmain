/**
 * 포털 구성원 관리 — 변호사 경력(前/現) 편집
 * portalAdmin 권한이 있는 사용자만 접근 가능
 */
import { useState, useEffect } from "react";
import { portalApi } from "../../utils/api";
import { T, fieldStyle, labelStyle, pageHeaderStyle, pageHeaderIconStyle } from "./portalStyles";
import { Users, ChevronDown, ChevronUp, Plus, Trash2, Save, ArrowUp, ArrowDown } from "lucide-react";
import { showToast } from "../../utils/showToast";

const TIMELINE_FIELDS = [
  { key: "period", label: "시기", placeholder: "現 또는 前", width: 100 },
  { key: "title", label: "내용", placeholder: "예: 법무법인 하이로 대표변호사" },
  { key: "detail", label: "부가설명", placeholder: "선택", width: 200 },
];

function parseArray(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try { const p = JSON.parse(raw); if (Array.isArray(p)) return p; } catch {}
    if (raw.includes("\n")) return raw.split("\n").map((s) => s.trim()).filter(Boolean);
    if (raw.includes(",")) return raw.split(",").map((s) => s.trim()).filter(Boolean);
    return raw.trim() ? [raw.trim()] : [];
  }
  return [];
}

function parseStringArray(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.map(String).filter(Boolean);
  if (typeof raw === "string") {
    try { const p = JSON.parse(raw); if (Array.isArray(p)) return p.map(String).filter(Boolean); } catch {}
    if (raw.includes("\n")) return raw.split("\n").map((s) => s.trim()).filter(Boolean);
    if (raw.includes(",")) return raw.split(",").map((s) => s.trim()).filter(Boolean);
    return raw.trim() ? [raw.trim()] : [];
  }
  return [];
}

const ACTIVITY_FIELDS = [
  { key: "publications", label: "학술 발표 / 논문", placeholder: "예: 건설 하도급법 연구 (2023)" },
  { key: "books", label: "저서", placeholder: "예: 부동산 거래의 실무 (2022)" },
  { key: "media", label: "언론 보도 / 방송", placeholder: "예: KBS 뉴스 출연 (2024)" },
  { key: "columns", label: "기고 칼럼", placeholder: "예: 법률신문 기고 (2023)" },
  { key: "cases", label: "주요 수행 사건", placeholder: "예: 공사대금 청구 소송 승소" },
  { key: "memberships", label: "소속 협회 / 사회 활동", placeholder: "예: 대한변호사협회 건설전문변호사 등록" },
];

export default function PortalLawyers() {
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [savingId, setSavingId] = useState(null);
  const [editForms, setEditForms] = useState({});

  useEffect(() => {
    (async () => {
      try {
        const check = await portalApi.get("/lawyers/admin/check");
        if (!check.data?.isAdmin) { setIsAdmin(false); setLoading(false); return; }
        setIsAdmin(true);
        const res = await portalApi.get("/lawyers/admin/list");
        const list = (res.data || []).map((l) => ({
          ...l,
          career: parseArray(l.career),
          education: parseArray(l.education),
          specialties: parseArray(l.specialties),
          qualifications: parseArray(l.qualifications),
          publications: parseStringArray(l.publications),
          books: parseStringArray(l.books),
          media: parseStringArray(l.media),
          columns: parseStringArray(l.columns),
          cases: parseStringArray(l.cases),
          memberships: parseStringArray(l.memberships),
        }));
        setLawyers(list);
        const forms = {};
        list.forEach((l) => {
          forms[l.id] = {
            career: [...l.career],
            publications: [...l.publications],
            books: [...l.books],
            media: [...l.media],
            columns: [...l.columns],
            cases: [...l.cases],
            memberships: [...l.memberships],
          };
        });
        setEditForms(forms);
      } catch { showToast("구성원 목록을 불러오지 못했습니다", "error"); }
      setLoading(false);
    })();
  }, []);

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const updateCareer = (lawyerId, newCareer) => {
    setEditForms((prev) => ({ ...prev, [lawyerId]: { ...prev[lawyerId], career: newCareer } }));
  };

  const addRow = (lawyerId) => {
    const form = editForms[lawyerId];
    updateCareer(lawyerId, [...(form?.career || []), { period: "前", title: "", detail: "" }]);
  };

  const removeRow = (lawyerId, idx) => {
    const form = editForms[lawyerId];
    const next = (form?.career || []).slice();
    next.splice(idx, 1);
    updateCareer(lawyerId, next);
  };

  const moveRow = (lawyerId, idx, dir) => {
    const form = editForms[lawyerId];
    const arr = (form?.career || []).slice();
    const target = idx + dir;
    if (target < 0 || target >= arr.length) return;
    [arr[idx], arr[target]] = [arr[target], arr[idx]];
    updateCareer(lawyerId, arr);
  };

  const updateField = (lawyerId, idx, key, value) => {
    const form = editForms[lawyerId];
    const arr = (form?.career || []).slice();
    arr[idx] = { ...(arr[idx] || {}), [key]: value };
    updateCareer(lawyerId, arr);
  };

  const handleSave = async (lawyerId) => {
    setSavingId(lawyerId);
    try {
      const form = editForms[lawyerId];
      const payload = { career: JSON.stringify(form.career || []) };
      ACTIVITY_FIELDS.forEach(({ key }) => {
        payload[key] = JSON.stringify((form[key] || []).filter((s) => s.trim()));
      });
      await portalApi.put(`/lawyers/admin/${lawyerId}`, payload);
      setLawyers((prev) =>
        prev.map((l) => l.id === lawyerId ? { ...l, career: form.career, ...ACTIVITY_FIELDS.reduce((acc, { key }) => ({ ...acc, [key]: form[key] }), {}) } : l)
      );
      showToast("저장되었습니다");
    } catch (err) {
      showToast(err.message || "저장 실패", "error");
    }
    setSavingId(null);
  };

  if (loading) return <div style={{ padding: 40, textAlign: "center", color: T.textMuted }}>불러오는 중...</div>;
  if (!isAdmin) return <div style={{ padding: 40, textAlign: "center", color: T.textMuted }}>관리 권한이 없습니다.</div>;

  return (
    <div style={{ maxWidth: 900, margin: "0 auto" }}>
      <div style={pageHeaderStyle}>
        <div style={pageHeaderIconStyle}><Users size={28} /></div>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: "#fff" }}>구성원 경력 관리</h1>
          <p style={{ fontSize: 13, margin: "4px 0 0", opacity: 0.85 }}>
            각 변호사의 경력을 前(전) / 現(현)으로 구분하여 관리합니다
          </p>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {lawyers.map((lawyer) => {
          const isOpen = expandedId === lawyer.id;
          const form = editForms[lawyer.id] || { career: [] };
          const currentCount = form.career.filter((c) => c.period === "現" || c.period === "현").length;
          const formerCount = form.career.filter((c) => c.period === "前" || c.period === "전").length;

          return (
            <div key={lawyer.id} style={{
              background: "#fff",
              border: `1px solid ${T.border}`,
              borderRadius: 12,
              overflow: "hidden",
              boxShadow: isOpen ? "0 4px 20px rgba(0,0,0,0.06)" : "none",
              transition: "box-shadow 0.2s",
            }}>
              {/* 헤더 */}
              <button
                onClick={() => toggleExpand(lawyer.id)}
                style={{
                  width: "100%", display: "flex", alignItems: "center", gap: 14,
                  padding: "16px 20px", background: "none", border: "none",
                  cursor: "pointer", textAlign: "left",
                }}
              >
                {lawyer.photoUrl ? (
                  <img src={lawyer.photoUrl} alt="" style={{
                    width: 44, height: 44, borderRadius: "50%",
                    objectFit: "cover", border: `2px solid ${T.border}`,
                  }} />
                ) : (
                  <div style={{
                    width: 44, height: 44, borderRadius: "50%",
                    background: T.accentDim, display: "flex", alignItems: "center",
                    justifyContent: "center", color: T.accent, fontWeight: 700, fontSize: 16,
                  }}>{lawyer.name?.[0]}</div>
                )}
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 600, color: T.text }}>{lawyer.name}</div>
                  <div style={{ fontSize: 12, color: T.textMuted, marginTop: 2 }}>
                    {lawyer.position}
                    {currentCount > 0 && <span style={{ marginLeft: 8, color: T.accent }}>現 {currentCount}건</span>}
                    {formerCount > 0 && <span style={{ marginLeft: 6, color: T.textMuted }}>前 {formerCount}건</span>}
                  </div>
                </div>
                {isOpen ? <ChevronUp size={18} color={T.textMuted} /> : <ChevronDown size={18} color={T.textMuted} />}
              </button>

              {/* 경력 편집 영역 */}
              {isOpen && (
                <div style={{ padding: "0 20px 20px", borderTop: `1px solid ${T.border}` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "16px 0 12px" }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: T.text }}>
                      경력 목록
                      <span style={{ fontSize: 11, fontWeight: 400, color: T.textMuted, marginLeft: 8 }}>
                        시기에 "現" 또는 "前"을 입력하세요
                      </span>
                    </div>
                    <button onClick={() => addRow(lawyer.id)} style={addBtnStyle}>
                      <Plus size={13} /> 항목 추가
                    </button>
                  </div>

                  {form.career.length === 0 ? (
                    <div style={emptyStyle}>등록된 경력이 없습니다</div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {form.career.map((row, idx) => (
                        <div key={idx} style={{
                          display: "flex", gap: 8, alignItems: "center",
                          padding: "10px 12px",
                          background: row.period === "現" || row.period === "현" ? "rgba(14,165,233,0.06)" : "#fafafa",
                          border: `1px solid ${row.period === "現" || row.period === "현" ? "rgba(14,165,233,0.25)" : T.border}`,
                          borderRadius: 8,
                        }}>
                          {/* 시기 (前/現) */}
                          <select
                            value={row.period === "現" || row.period === "현" ? "現" : "前"}
                            onChange={(e) => updateField(lawyer.id, idx, "period", e.target.value)}
                            style={{
                              width: 70, padding: "7px 4px", fontSize: 13, fontWeight: 600,
                              border: `1px solid ${T.border}`, borderRadius: 6,
                              background: "#fff", cursor: "pointer",
                              color: (row.period === "現" || row.period === "현") ? T.accent : T.textSec,
                            }}
                          >
                            <option value="現">現</option>
                            <option value="前">前</option>
                          </select>

                          {/* 내용 */}
                          <input
                            type="text"
                            value={row.title || ""}
                            onChange={(e) => updateField(lawyer.id, idx, "title", e.target.value)}
                            placeholder="경력 내용"
                            style={{ ...fieldStyle, flex: 1, padding: "7px 10px", fontSize: 13 }}
                          />

                          {/* 부가설명 */}
                          <input
                            type="text"
                            value={row.detail || ""}
                            onChange={(e) => updateField(lawyer.id, idx, "detail", e.target.value)}
                            placeholder="부가설명 (선택)"
                            style={{ ...fieldStyle, width: 160, padding: "7px 10px", fontSize: 13 }}
                          />

                          {/* 순서/삭제 */}
                          <div style={{ display: "flex", gap: 2 }}>
                            <button onClick={() => moveRow(lawyer.id, idx, -1)} disabled={idx === 0}
                              style={iconBtnStyle} title="위로"><ArrowUp size={12} /></button>
                            <button onClick={() => moveRow(lawyer.id, idx, 1)} disabled={idx === form.career.length - 1}
                              style={iconBtnStyle} title="아래로"><ArrowDown size={12} /></button>
                            <button onClick={() => removeRow(lawyer.id, idx)}
                              style={{ ...iconBtnStyle, color: "#ef4444" }} title="삭제"><Trash2 size={12} /></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 활동 & 이력 */}
                  {ACTIVITY_FIELDS.map(({ key, label, placeholder }) => {
                    const items = form[key] || [];
                    return (
                      <div key={key} style={{ marginTop: 20 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: T.text }}>{label}</div>
                          <button onClick={() => setEditForms((prev) => ({ ...prev, [lawyer.id]: { ...prev[lawyer.id], [key]: [...items, ""] } }))}
                            style={addBtnStyle}><Plus size={13} /> 항목 추가</button>
                        </div>
                        {items.length === 0 ? (
                          <div style={emptyStyle}>등록된 항목이 없습니다</div>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                            {items.map((item, idx) => (
                              <div key={idx} style={{ display: "flex", gap: 6, alignItems: "center", padding: "8px 10px", background: "#fafafa", border: `1px solid ${T.border}`, borderRadius: 8 }}>
                                <input type="text" value={item || ""} placeholder={placeholder}
                                  onChange={(e) => setEditForms((prev) => { const arr = [...(prev[lawyer.id]?.[key] || [])]; arr[idx] = e.target.value; return { ...prev, [lawyer.id]: { ...prev[lawyer.id], [key]: arr } }; })}
                                  style={{ ...fieldStyle, flex: 1, padding: "7px 10px", fontSize: 13 }} />
                                <div style={{ display: "flex", gap: 2 }}>
                                  <button disabled={idx === 0} onClick={() => setEditForms((prev) => { const arr = [...(prev[lawyer.id]?.[key] || [])]; [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]]; return { ...prev, [lawyer.id]: { ...prev[lawyer.id], [key]: arr } }; })}
                                    style={iconBtnStyle}><ArrowUp size={12} /></button>
                                  <button disabled={idx === items.length - 1} onClick={() => setEditForms((prev) => { const arr = [...(prev[lawyer.id]?.[key] || [])]; [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]]; return { ...prev, [lawyer.id]: { ...prev[lawyer.id], [key]: arr } }; })}
                                    style={iconBtnStyle}><ArrowDown size={12} /></button>
                                  <button onClick={() => setEditForms((prev) => ({ ...prev, [lawyer.id]: { ...prev[lawyer.id], [key]: (prev[lawyer.id]?.[key] || []).filter((_, i) => i !== idx) } }))}
                                    style={{ ...iconBtnStyle, color: "#ef4444" }}><Trash2 size={12} /></button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* 저장 */}
                  <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 20 }}>
                    <button
                      onClick={() => handleSave(lawyer.id)}
                      disabled={savingId === lawyer.id}
                      style={{
                        display: "flex", alignItems: "center", gap: 6,
                        padding: "9px 24px", fontSize: 13, fontWeight: 600,
                        background: savingId === lawyer.id ? T.textMuted : T.accent,
                        color: "#fff", border: "none", borderRadius: 8,
                        cursor: savingId === lawyer.id ? "default" : "pointer",
                        transition: "background 0.15s",
                      }}
                    >
                      <Save size={14} />
                      {savingId === lawyer.id ? "저장 중..." : "저장"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

const addBtnStyle = {
  display: "flex", alignItems: "center", gap: 4,
  padding: "6px 14px", fontSize: 12, fontWeight: 600,
  background: "#fff", color: T.accent,
  border: `1px solid ${T.border}`, borderRadius: 6,
  cursor: "pointer",
};

const iconBtnStyle = {
  width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center",
  background: "#fff", border: `1px solid ${T.border}`, borderRadius: 6,
  cursor: "pointer", color: T.textMuted, padding: 0,
};

const emptyStyle = {
  padding: "20px 16px", textAlign: "center",
  fontSize: 13, color: T.textMuted,
  background: "#fafafa", border: `1px dashed ${T.border}`, borderRadius: 8,
};
