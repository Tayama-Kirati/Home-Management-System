import { useState, useMemo, useRef, useEffect } from "react";
import { P } from '../constants/palette';
import { inp, btn } from '../constants/styles';
import { today, fmt, genId } from '../utils/helpers';
import {
  FL, G2, Badge, PageHeader, Stats, Stat, Panel, GroupLabel, EmptyState,
  DelBtn, Tabs, Pills, Lead, Ico,
} from '../components/ui';

/* NPR money formatter used across the health module. */
const npr = n => "Rs " + (Number(n) || 0).toLocaleString("en-IN");

const DOC_TYPES = ["Checkup", "Prescription", "Lab Report", "X-Ray / Scan", "Discharge Summary", "Bill / Receipt", "Vaccination", "Other"];

/* ────────────────────────────────────────────────────────────────────────
   OCR HOOK (for later)
   Returns pre-filled fields read from a scanned image, or null if none.
   Today it returns null so the user tags the scan manually. To enable real
   text reading later, add an OCR library (e.g. tesseract.js) and resolve
   { date, patientName, hospital, doctor, type, billAmount } from the image.
──────────────────────────────────────────────────────────────────────── */
async function extractInfoFromScan(/* dataUrl */) {
  return null;
}

export default function HospitalDocsPage({ user, users, sharedData, setSharedData, connections }) {
  const [tab, setTab] = useState("docs");

  // Family circle (same pattern as the Medicine page)
  const myConns = connections.filter(c => (c.from === user.id || c.to === user.id) && c.status === "accepted");
  const familyIds = [user.id, ...myConns.map(c => c.from === user.id ? c.to : c.from)];
  const familyUsers = familyIds.map(id => users.find(u => u.id === id)).filter(Boolean);

  // ── Data slices (defensive defaults so older saved data still works) ──
  const docs = sharedData.hospitalDocs || [];
  const setDocs = fn => setSharedData(d => ({ ...d, hospitalDocs: typeof fn === "function" ? fn(d.hospitalDocs || []) : fn }));
  const scripts = sharedData.prescriptions || [];
  const setScripts = fn => setSharedData(d => ({ ...d, prescriptions: typeof fn === "function" ? fn(d.prescriptions || []) : fn }));

  return (
    <div>
      <PageHeader e="🏥" title="Hospital Documents" subtitle="Scan and store medical documents, prescriptions, and bills — tagged by date, patient and hospital." />

      <Tabs
        tabs={[["docs", "📄 Documents"], ["rx", "💊 Prescriptions"], ["bills", "💳 Bills & Costs"]]}
        value={tab} onChange={setTab}
      />

      {tab === "docs" && (
        <DocumentsTab docs={docs} setDocs={setDocs} familyUsers={familyUsers} user={user} />
      )}
      {tab === "rx" && (
        <PrescriptionsTab scripts={scripts} setScripts={setScripts} familyUsers={familyUsers} user={user} />
      )}
      {tab === "bills" && (
        <BillsTab docs={docs} scripts={scripts} />
      )}
    </div>
  );
}

/* ═══════════════════════════ DOCUMENTS TAB ═══════════════════════════ */
function DocumentsTab({ docs, setDocs, familyUsers, user }) {
  const emptyDraft = () => ({
    files: [], date: today(), patientName: "", hospital: "", doctor: "",
    type: "Checkup", billAmount: "", notes: "",
  });
  const [draft, setDraft] = useState(emptyDraft());
  const [staging, setStaging] = useState(false);   // is the tag form open?
  const [reading, setReading] = useState(false);
  const scanRef = useRef(null);
  const uploadRef = useRef(null);

  // filters
  const [patient, setPatient] = useState("all");
  const [hospital, setHospital] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [q, setQ] = useState("");
  const [lightbox, setLightbox] = useState(null);

  const patientNames = useMemo(() => [...new Set(docs.map(d => d.patientName).filter(Boolean))], [docs]);
  const hospitals = useMemo(() => [...new Set(docs.map(d => d.hospital).filter(Boolean))], [docs]);
  const datalistNames = [...new Set([...familyUsers.map(u => u.name), ...patientNames])];

  const addFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    for (const file of files) {
      if (file.size > 12 * 1024 * 1024) { alert(`"${file.name}" is too large (max 12MB).`); continue; }
      const url = await new Promise(res => {
        const r = new FileReader();
        r.onload = ev => res(ev.target.result);
        r.readAsDataURL(file);
      });
      const page = { id: genId(), name: file.name, url, date: today() };
      setDraft(d => ({ ...d, files: [...d.files, page] }));
      setStaging(true);
      // OCR hook — try to auto-read info from the first scanned page only
      if (!draft.files.length) {
        setReading(true);
        try {
          const info = await extractInfoFromScan(url);
          if (info) setDraft(d => ({ ...d, ...Object.fromEntries(Object.entries(info).filter(([, v]) => v)) }));
        } catch { /* ignore */ }
        setReading(false);
      }
    }
  };

  const removeDraftPage = id => setDraft(d => ({ ...d, files: d.files.filter(f => f.id !== id) }));

  const saveDoc = () => {
    if (!draft.files.length) { alert("Scan or upload at least one page first."); return; }
    if (!draft.patientName.trim()) { alert("Please enter the patient's name."); return; }
    setDocs(list => [...list, {
      id: genId(),
      patientName: draft.patientName.trim(),
      hospital: draft.hospital.trim(),
      doctor: draft.doctor.trim(),
      type: draft.type,
      date: draft.date,
      billAmount: parseFloat(draft.billAmount) || 0,
      notes: draft.notes.trim(),
      files: draft.files,
      addedBy: user.name,
      createdAt: Date.now(),
    }]);
    setDraft(emptyDraft());
    setStaging(false);
  };

  const cancelDraft = () => { setDraft(emptyDraft()); setStaging(false); };
  const removeDoc = id => { if (confirm("Delete this document and its scans?")) setDocs(list => list.filter(d => d.id !== id)); };

  // apply filters
  const filtered = docs.filter(d => {
    if (patient !== "all" && d.patientName !== patient) return false;
    if (hospital !== "all" && d.hospital !== hospital) return false;
    if (dateFilter !== "all" && d.date !== dateFilter) return false;
    if (q.trim()) {
      const hay = `${d.patientName} ${d.hospital} ${d.doctor} ${d.type} ${d.notes}`.toLowerCase();
      if (!hay.includes(q.trim().toLowerCase())) return false;
    }
    return true;
  });

  // group filtered docs by date (newest first)
  const byDate = useMemo(() => {
    const m = {};
    filtered.forEach(d => { (m[d.date] = m[d.date] || []).push(d); });
    return Object.entries(m).sort((a, b) => a[0] < b[0] ? 1 : -1);
  }, [filtered]);

  // date chips (all dates present in the full set, newest first, with counts)
  const dateChips = useMemo(() => {
    const m = {};
    docs.forEach(d => { m[d.date] = (m[d.date] || 0) + 1; });
    return Object.entries(m).sort((a, b) => a[0] < b[0] ? 1 : -1);
  }, [docs]);

  const monthStart = today().slice(0, 7);
  const thisMonth = docs.filter(d => (d.date || "").startsWith(monthStart)).length;
  const totalBills = docs.reduce((s, d) => s + (d.billAmount || 0), 0);

  return (
    <div>
      <Stats cols={4}>
        <Stat e="📄" label="Documents stored" value={docs.length} t="blue" />
        <Stat e="📆" label="Added this month" value={thisMonth} t="teal" />
        <Stat e="👤" label="Patients" value={patientNames.length} t="purple" />
        <Stat e="💳" label="Checkup bills total" value={npr(totalBills)} t="amber" />
      </Stats>

      {/* ── Scanner ── */}
      <Panel e="📷" title="Scan or Upload a Document" t="blue" style={{ borderColor: "#bcd3ea" }}>
        <div style={{ fontSize: 12.5, color: P.muted, marginBottom: 12 }}>
          On a phone, <b style={{ color: P.navy }}>Scan</b> opens the camera — capture each page in high quality. You can add several pages to one document, then tag it with the date, patient and hospital.
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button style={btn} onClick={() => scanRef.current.click()}><Ico e="📷" size={15} style={{ marginRight: 6 }} />Scan Document</button>
          <button style={{ ...btn, background: "#fff", color: P.blue, border: `1px solid ${P.lightBlue}`, boxShadow: "none" }} onClick={() => uploadRef.current.click()}>
            <Ico name="plus" size={15} style={{ marginRight: 6 }} />Upload File
          </button>
          <input ref={scanRef} type="file" accept="image/*" capture="environment" multiple style={{ display: "none" }} onChange={e => { addFiles(e.target.files); e.target.value = ""; }} />
          <input ref={uploadRef} type="file" accept="image/*,application/pdf" multiple style={{ display: "none" }} onChange={e => { addFiles(e.target.files); e.target.value = ""; }} />
        </div>

        {staging && (
          <div style={{ marginTop: 16, borderTop: `1px dashed ${P.line}`, paddingTop: 16 }}>
            {reading && <div className="kk-alert" style={{ marginBottom: 12, padding: "7px 10px", fontSize: 12 }}><Ico e="✨" size={14} /> Reading document…</div>}

            {/* staged pages */}
            <FL>Pages in this document ({draft.files.length})</FL>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
              {draft.files.map(f => (
                <Thumb key={f.id} file={f} onOpen={() => setLightbox(f)} onRemove={() => removeDraftPage(f.id)} />
              ))}
              <button onClick={() => scanRef.current.click()} style={{
                width: 120, height: 92, borderRadius: 10, border: `1px dashed ${P.lightBlue}`,
                background: P.skyBg, color: P.blue, cursor: "pointer", fontSize: 12, fontWeight: 600,
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4,
              }}><Ico e="📷" size={20} />+ Add page</button>
            </div>

            <G2>
              <div>
                <FL>Date on document</FL>
                <input type="date" style={inp} value={draft.date} onChange={e => setDraft(d => ({ ...d, date: e.target.value }))} />
              </div>
              <div>
                <FL>Patient name</FL>
                <input style={inp} list="kk-patients" placeholder="e.g. Riya Sharma" value={draft.patientName} onChange={e => setDraft(d => ({ ...d, patientName: e.target.value }))} />
                <datalist id="kk-patients">{datalistNames.map(n => <option key={n} value={n} />)}</datalist>
              </div>
              <div>
                <FL>Hospital / Clinic</FL>
                <input style={inp} list="kk-hospitals" placeholder="e.g. Bir Hospital" value={draft.hospital} onChange={e => setDraft(d => ({ ...d, hospital: e.target.value }))} />
                <datalist id="kk-hospitals">{hospitals.map(h => <option key={h} value={h} />)}</datalist>
              </div>
              <div>
                <FL>Doctor</FL>
                <input style={inp} placeholder="e.g. Dr. Poudel" value={draft.doctor} onChange={e => setDraft(d => ({ ...d, doctor: e.target.value }))} />
              </div>
              <div>
                <FL>Document type</FL>
                <select style={inp} value={draft.type} onChange={e => setDraft(d => ({ ...d, type: e.target.value }))}>{DOC_TYPES.map(t => <option key={t}>{t}</option>)}</select>
              </div>
              <div>
                <FL>Bill amount (Rs, optional)</FL>
                <input type="number" min="0" style={inp} placeholder="0" value={draft.billAmount} onChange={e => setDraft(d => ({ ...d, billAmount: e.target.value }))} />
              </div>
            </G2>
            <div style={{ marginBottom: 12 }}>
              <FL>Notes</FL>
              <input style={inp} placeholder="Diagnosis, follow-up date, instructions…" value={draft.notes} onChange={e => setDraft(d => ({ ...d, notes: e.target.value }))} />
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button style={btn} onClick={saveDoc}><Ico name="check" size={15} style={{ marginRight: 5 }} />Save to Records</button>
              <button className="kk-btn-quiet" onClick={cancelDraft}>Cancel</button>
            </div>
          </div>
        )}
      </Panel>

      {/* ── Filters ── */}
      {docs.length > 0 && (
        <Panel style={{ padding: "16px 18px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "flex-end" }}>
            <div style={{ flex: "1 1 220px", minWidth: 0 }}>
              <FL>Search</FL>
              <input style={inp} placeholder="Patient, hospital, doctor, notes…" value={q} onChange={e => setQ(e.target.value)} />
            </div>
            <div style={{ flex: "0 1 200px" }}>
              <FL>Hospital</FL>
              <select style={inp} value={hospital} onChange={e => setHospital(e.target.value)}>
                <option value="all">All hospitals</option>
                {hospitals.map(h => <option key={h} value={h}>{h}</option>)}
              </select>
            </div>
          </div>

          {patientNames.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <FL>Patient</FL>
              <Pills value={patient} onChange={setPatient} options={[["all", "Everyone"], ...patientNames.map(n => [n, n])]} />
            </div>
          )}

          <div style={{ marginTop: 14 }}>
            <FL>Date — click a date to see that day's documents</FL>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
              <DateChip active={dateFilter === "all"} onClick={() => setDateFilter("all")}>All dates</DateChip>
              {dateChips.map(([d, n]) => (
                <DateChip key={d} active={dateFilter === d} onClick={() => setDateFilter(dateFilter === d ? "all" : d)}>
                  {fmt(d)} <span style={{ opacity: .6 }}>· {n}</span>
                </DateChip>
              ))}
            </div>
          </div>
        </Panel>
      )}

      {/* ── Document list grouped by date ── */}
      {docs.length === 0 && !staging && (
        <EmptyState e="🏥" title="No documents yet" text="Tap “Scan Document” to capture a report, prescription or bill — it’ll be filed by date, patient and hospital." />
      )}
      {docs.length > 0 && filtered.length === 0 && (
        <EmptyState e="🔍" title="No documents match" text="Try clearing the filters above." />
      )}

      {byDate.map(([date, items]) => (
        <div key={date}>
          <GroupLabel e="📅" count={items.length}>{fmt(date)}</GroupLabel>
          <div className="kk-card-grid">
            {items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).map(d => (
              <DocCard key={d.id} d={d} onOpen={setLightbox} onRemove={() => removeDoc(d.id)} />
            ))}
          </div>
        </div>
      ))}

      {lightbox && <Lightbox file={lightbox} onClose={() => setLightbox(null)} />}
    </div>
  );
}

function DocCard({ d, onOpen, onRemove }) {
  const typeColor = {
    "Checkup": P.blue, "Prescription": P.purple, "Lab Report": P.teal, "X-Ray / Scan": P.navy,
    "Discharge Summary": P.success, "Bill / Receipt": P.amber, "Vaccination": P.success, "Other": P.muted,
  }[d.type] || P.blue;
  return (
    <Panel style={{ margin: 0 }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <Lead e="📄" t="blue" />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontWeight: 800, color: P.navy, fontSize: 14.5 }}>{d.patientName}</span>
            <Badge label={d.type} color={typeColor} bg={P.skyBg} />
          </div>
          <div className="kk-meta">
            {d.hospital && <span><Ico e="🏥" size={13} />{d.hospital}</span>}
            {d.doctor && <span><Ico e="👨‍⚕️" size={13} />{d.doctor}</span>}
            {d.billAmount > 0 && <span><Ico e="💳" size={13} />{npr(d.billAmount)}</span>}
          </div>
          {d.notes && <div style={{ fontSize: 12.5, color: P.muted, marginTop: 6 }}>{d.notes}</div>}
        </div>
        <DelBtn onClick={onRemove} label="Delete document" />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
        {(d.files || []).map(f => <Thumb key={f.id} file={f} small onOpen={() => onOpen(f)} />)}
      </div>
    </Panel>
  );
}

function Thumb({ file, onOpen, onRemove, small }) {
  const w = small ? 92 : 120, h = small ? 70 : 92;
  const isImg = (file.url || "").startsWith("data:image");
  return (
    <div style={{ position: "relative", width: w, borderRadius: 10, overflow: "hidden", border: `1px solid ${P.lightBlue}`, background: P.white }}>
      <button onClick={onOpen} title="View full size" style={{ display: "block", width: w, height: h, padding: 0, border: "none", cursor: "pointer", background: P.skyBg }}>
        {isImg
          ? <img src={file.url} alt={file.name} style={{ width: w, height: h, objectFit: "cover", display: "block" }} />
          : <span style={{ display: "flex", width: w, height: h, alignItems: "center", justifyContent: "center", color: P.blue }}><Ico e="📄" size={28} /></span>}
      </button>
      {!small && <div style={{ padding: "4px 7px", fontSize: 10, color: P.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{file.name}</div>}
      {onRemove && (
        <button onClick={onRemove} aria-label="Remove page" style={{
          position: "absolute", top: 4, right: 4, background: "rgba(0,0,0,.6)", color: "#fff", border: "none",
          borderRadius: "50%", width: 20, height: 20, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: 0,
        }}><Ico name="close" size={12} /></button>
      )}
    </div>
  );
}

function DateChip({ active, onClick, children }) {
  return (
    <button onClick={onClick} style={{
      fontSize: 12, fontWeight: 600, cursor: "pointer", padding: "6px 12px", borderRadius: 999,
      border: `1px solid ${active ? P.blue : P.line}`, background: active ? P.blue : "#fff",
      color: active ? "#fff" : P.navy, whiteSpace: "nowrap",
    }}>{children}</button>
  );
}

function Lightbox({ file, onClose }) {
  useEffect(() => {
    const onKey = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const isImg = (file.url || "").startsWith("data:image");
  return (
    <div onClick={e => { if (e.target === e.currentTarget) onClose(); }} style={{
      position: "fixed", inset: 0, background: "rgba(10,20,35,.82)", zIndex: 1000,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
    }}>
      <div style={{ position: "relative", maxWidth: "92vw", maxHeight: "92vh", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <button onClick={onClose} aria-label="Close" style={{
          position: "absolute", top: -6, right: -6, background: "#fff", color: P.navy, border: "none",
          borderRadius: "50%", width: 34, height: 34, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 10px rgba(0,0,0,.3)",
        }}><Ico name="close" size={17} /></button>
        {isImg
          ? <img src={file.url} alt={file.name} style={{ maxWidth: "92vw", maxHeight: "82vh", objectFit: "contain", borderRadius: 8, background: "#fff" }} />
          : <div style={{ background: "#fff", borderRadius: 12, padding: 40, textAlign: "center" }}>
              <Ico e="📄" size={48} style={{ color: P.blue }} />
              <div style={{ marginTop: 12, color: P.navy, fontWeight: 700 }}>{file.name}</div>
              <a href={file.url} download={file.name} style={{ ...btn, display: "inline-block", marginTop: 16, textDecoration: "none" }}>Download / Open PDF</a>
            </div>}
        {isImg && <a href={file.url} download={file.name} style={{ color: "#fff", fontSize: 12.5, fontWeight: 600, textDecoration: "none", opacity: .9 }}>⬇ Download original</a>}
      </div>
    </div>
  );
}

/* ═══════════════════════════ PRESCRIPTIONS TAB ═══════════════════════════ */
function PrescriptionsTab({ scripts, setScripts, familyUsers, user }) {
  const empty = () => ({
    medicine: "", dosage: "", frequency: "Daily", patientName: "", hospital: "", doctor: "",
    prescribedDate: today(), notes: "",
  });
  const [form, setForm] = useState(empty());
  const [open, setOpen] = useState(scripts.length === 0);
  const [statusFilter, setStatusFilter] = useState("all");
  const [buyFor, setBuyFor] = useState(null); // prescription id to add a purchase to

  const datalistNames = [...new Set([...familyUsers.map(u => u.name), ...scripts.map(s => s.patientName).filter(Boolean)])];

  const add = () => {
    if (!form.medicine.trim()) { alert("Medicine name is required."); return; }
    if (!form.patientName.trim()) { alert("Patient name is required."); return; }
    setScripts(list => [...list, {
      id: genId(), ...form,
      medicine: form.medicine.trim(), patientName: form.patientName.trim(),
      hospital: form.hospital.trim(), doctor: form.doctor.trim(),
      status: "ongoing", stoppedDate: "", purchases: [], addedBy: user.name,
    }]);
    setForm(empty());
    setOpen(false);
  };
  const remove = id => { if (confirm("Delete this prescription and its purchase history?")) setScripts(l => l.filter(s => s.id !== id)); };
  const toggleStatus = id => setScripts(l => l.map(s => s.id === id
    ? { ...s, status: s.status === "ongoing" ? "stopped" : "ongoing", stoppedDate: s.status === "ongoing" ? today() : "" }
    : s));
  const addPurchase = (id, pur) => setScripts(l => l.map(s => s.id === id ? { ...s, purchases: [...(s.purchases || []), pur] } : s));
  const removePurchase = (id, purId) => setScripts(l => l.map(s => s.id === id ? { ...s, purchases: s.purchases.filter(p => p.id !== purId) } : s));

  const totals = s => {
    const ps = s.purchases || [];
    return { qty: ps.reduce((a, p) => a + (p.qty || 0), 0), cost: ps.reduce((a, p) => a + (p.qty || 0) * (p.unitCost || 0), 0) };
  };

  const ongoing = scripts.filter(s => s.status === "ongoing");
  const stopped = scripts.filter(s => s.status === "stopped");
  const totalSpend = scripts.reduce((a, s) => a + totals(s).cost, 0);
  const totalItems = scripts.reduce((a, s) => a + totals(s).qty, 0);

  const shown = scripts.filter(s => statusFilter === "all" || s.status === statusFilter);

  return (
    <div>
      <Stats cols={4}>
        <Stat e="💊" label="Ongoing" value={ongoing.length} t="green" />
        <Stat e="⏹️" label="Stopped" value={stopped.length} t="muted" />
        <Stat e="🪙" label="Items purchased" value={totalItems} t="teal" />
        <Stat e="💰" label="Medicine spend" value={npr(totalSpend)} t="amber" />
      </Stats>

      <Panel e="📝" title="Add Prescription" t="purple" style={{ borderColor: "#dccbf5", display: open ? "block" : "none" }}>
        <G2>
          <div><FL>Medicine</FL><input style={inp} placeholder="Amoxicillin 500mg…" value={form.medicine} onChange={e => setForm(f => ({ ...f, medicine: e.target.value }))} /></div>
          <div><FL>Dosage</FL><input style={inp} placeholder="1 tablet…" value={form.dosage} onChange={e => setForm(f => ({ ...f, dosage: e.target.value }))} /></div>
          <div><FL>Frequency</FL><select style={inp} value={form.frequency} onChange={e => setForm(f => ({ ...f, frequency: e.target.value }))}><option>Daily</option><option>Twice daily</option><option>Three times daily</option><option>Weekly</option><option>As needed</option></select></div>
          <div><FL>Patient</FL><input style={inp} list="kk-rx-patients" placeholder="e.g. Riya Sharma" value={form.patientName} onChange={e => setForm(f => ({ ...f, patientName: e.target.value }))} /><datalist id="kk-rx-patients">{datalistNames.map(n => <option key={n} value={n} />)}</datalist></div>
          <div><FL>Prescribed by (doctor)</FL><input style={inp} placeholder="Dr. Poudel…" value={form.doctor} onChange={e => setForm(f => ({ ...f, doctor: e.target.value }))} /></div>
          <div><FL>Hospital / Clinic</FL><input style={inp} placeholder="Bir Hospital…" value={form.hospital} onChange={e => setForm(f => ({ ...f, hospital: e.target.value }))} /></div>
          <div><FL>Prescribed date</FL><input type="date" style={inp} value={form.prescribedDate} onChange={e => setForm(f => ({ ...f, prescribedDate: e.target.value }))} /></div>
          <div><FL>Notes</FL><input style={inp} placeholder="After food, 7 days…" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} /></div>
        </G2>
        <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
          <button style={btn} onClick={add}>Save Prescription</button>
          {scripts.length > 0 && <button className="kk-btn-quiet" onClick={() => setOpen(false)}>Cancel</button>}
        </div>
      </Panel>

      {!open && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "4px 0 14px" }}>
          <button style={btn} onClick={() => setOpen(true)}><Ico name="plus" size={15} style={{ marginRight: 5 }} />Add Prescription</button>
          <div style={{ marginLeft: "auto" }}>
            <Pills value={statusFilter} onChange={setStatusFilter} options={[["all", "All"], ["ongoing", "Ongoing"], ["stopped", "Stopped"]]} />
          </div>
        </div>
      )}

      {scripts.length === 0 && !open && (
        <EmptyState e="💊" title="No prescriptions yet" text="Add a prescription to track ongoing vs stopped medicines and every purchase." />
      )}

      {shown.length > 0 && (
        <div className="kk-card-grid">
          {shown.sort((a, b) => (a.status === b.status ? (a.prescribedDate < b.prescribedDate ? 1 : -1) : a.status === "ongoing" ? -1 : 1)).map(s => {
            const t = totals(s);
            const on = s.status === "ongoing";
            return (
              <Panel key={s.id} style={{ margin: 0, borderColor: on ? "#bfe3cf" : P.line, background: on ? P.white : "#fbfcfe" }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                  <Lead e="💊" t={on ? "green" : "muted"} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span style={{ fontWeight: 800, color: P.navy, fontSize: 14.5 }}>{s.medicine}</span>
                      {on ? <Badge label="● Ongoing" color={P.success} bg="#e2f5eb" /> : <Badge label="⏹ Stopped" color={P.muted} bg={P.skyBg} />}
                    </div>
                    <div className="kk-meta">
                      <span><Ico e="👤" size={13} />{s.patientName}</span>
                      {s.dosage && <span><Ico e="💊" size={13} />{s.dosage} · {s.frequency}</span>}
                      {s.doctor && <span><Ico e="👨‍⚕️" size={13} />{s.doctor}</span>}
                      {s.hospital && <span><Ico e="🏥" size={13} />{s.hospital}</span>}
                    </div>
                    <div style={{ fontSize: 11.5, color: P.muted, marginTop: 4 }}>
                      Prescribed {fmt(s.prescribedDate)}{!on && s.stoppedDate ? ` · Stopped ${fmt(s.stoppedDate)}` : ""}
                    </div>
                    {s.notes && <div style={{ fontSize: 12.5, color: P.muted, marginTop: 4 }}>{s.notes}</div>}
                  </div>
                  <DelBtn onClick={() => remove(s.id)} label="Delete prescription" />
                </div>

                {/* purchase summary */}
                <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
                  <MiniStat label="Purchased" value={`${t.qty} items`} />
                  <MiniStat label="Spent so far" value={npr(t.cost)} accent />
                </div>

                {/* purchase history */}
                {(s.purchases || []).length > 0 && (
                  <div style={{ marginTop: 10, borderTop: `1px solid ${P.line}`, paddingTop: 10 }}>
                    {s.purchases.slice().sort((a, b) => a.date < b.date ? 1 : -1).map(p => (
                      <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: P.muted, padding: "3px 0" }}>
                        <Ico e="🏪" size={13} />
                        <span>{fmt(p.date)}</span>
                        <span>· {p.qty} × {npr(p.unitCost)}</span>
                        {p.pharmacy && <span>· {p.pharmacy}</span>}
                        <b style={{ color: P.navy, marginLeft: "auto" }}>{npr((p.qty || 0) * (p.unitCost || 0))}</b>
                        <button onClick={() => removePurchase(s.id, p.id)} aria-label="Remove purchase" style={{ background: "none", border: "none", color: P.muted, cursor: "pointer", padding: 2 }}><Ico name="close" size={12} /></button>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
                  <button style={{ ...btn, padding: "7px 13px", fontSize: 12.5 }} onClick={() => setBuyFor(s.id)}><Ico e="🏪" size={14} style={{ marginRight: 5 }} />Log Purchase</button>
                  <button style={{ ...btn, padding: "7px 13px", fontSize: 12.5, background: on ? "#fff" : P.success, color: on ? P.muted : "#fff", border: on ? `1px solid ${P.line}` : "none", boxShadow: on ? "none" : undefined }} onClick={() => toggleStatus(s.id)}>
                    {on ? "⏹ Mark Stopped" : "▶ Resume"}
                  </button>
                </div>
              </Panel>
            );
          })}
        </div>
      )}

      {buyFor && (
        <PurchaseModal
          script={scripts.find(s => s.id === buyFor)}
          onClose={() => setBuyFor(null)}
          onSave={pur => { addPurchase(buyFor, pur); setBuyFor(null); }}
        />
      )}
    </div>
  );
}

function MiniStat({ label, value, accent }) {
  return (
    <div style={{ background: accent ? "#fdf3e1" : P.skyBg, border: `1px solid ${accent ? "#f0dcb4" : P.line}`, borderRadius: 10, padding: "7px 12px", minWidth: 110 }}>
      <div style={{ fontSize: 10.5, color: P.muted, fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: 15, fontWeight: 800, color: accent ? P.amber : P.navy }}>{value}</div>
    </div>
  );
}

function PurchaseModal({ script, onClose, onSave }) {
  const [p, setP] = useState({ date: today(), qty: "", unitCost: "", pharmacy: "" });
  useEffect(() => {
    const onKey = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const save = () => {
    const qty = parseFloat(p.qty), unitCost = parseFloat(p.unitCost);
    if (!qty || qty <= 0) { alert("Enter how many items were purchased."); return; }
    onSave({ id: genId(), date: p.date, qty, unitCost: unitCost || 0, pharmacy: p.pharmacy.trim() });
  };
  const total = (parseFloat(p.qty) || 0) * (parseFloat(p.unitCost) || 0);
  return (
    <div onClick={e => { if (e.target === e.currentTarget) onClose(); }} className="kk-modal-back">
      <div className="kk-modal" role="dialog" aria-modal="true" style={{ maxWidth: 420 }}>
        <button className="kk-modal-x" onClick={onClose} aria-label="Close"><Ico name="close" size={16} /></button>
        <h3 style={{ fontFamily: "Georgia,serif", color: P.navy, fontSize: 18, margin: "0 0 4px" }}>Log Purchase</h3>
        <div style={{ fontSize: 12.5, color: P.muted, marginBottom: 16 }}>{script?.medicine} · {script?.patientName}</div>
        <G2>
          <div><FL>Date</FL><input type="date" style={inp} value={p.date} onChange={e => setP(x => ({ ...x, date: e.target.value }))} /></div>
          <div><FL>Quantity (items)</FL><input type="number" min="1" style={inp} placeholder="10" value={p.qty} onChange={e => setP(x => ({ ...x, qty: e.target.value }))} /></div>
          <div><FL>Cost per item (Rs)</FL><input type="number" min="0" style={inp} placeholder="25" value={p.unitCost} onChange={e => setP(x => ({ ...x, unitCost: e.target.value }))} /></div>
          <div><FL>Pharmacy (optional)</FL><input style={inp} placeholder="Sastobazar Pharmacy" value={p.pharmacy} onChange={e => setP(x => ({ ...x, pharmacy: e.target.value }))} /></div>
        </G2>
        <div style={{ textAlign: "right", fontSize: 13, color: P.muted, marginBottom: 14 }}>Total: <b style={{ color: P.navy, fontSize: 16 }}>{npr(total)}</b></div>
        <div style={{ display: "flex", gap: 8 }}>
          <button style={{ ...btn, flex: 1 }} onClick={save}>Save Purchase</button>
          <button className="kk-btn-quiet" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════ BILLS & COSTS TAB ═══════════════════════════ */
function BillsTab({ docs, scripts }) {
  const [scope, setScope] = useState("all"); // patient filter

  // Build a unified list of cost entries
  const entries = useMemo(() => {
    const out = [];
    docs.forEach(d => {
      if (d.billAmount > 0) out.push({ id: "d" + d.id, kind: "checkup", date: d.date, patientName: d.patientName, label: `${d.type}${d.hospital ? " · " + d.hospital : ""}`, place: d.hospital, amount: d.billAmount });
    });
    scripts.forEach(s => (s.purchases || []).forEach(p => {
      out.push({ id: "p" + p.id, kind: "medicine", date: p.date, patientName: s.patientName, label: `${s.medicine} (${p.qty} items)${p.pharmacy ? " · " + p.pharmacy : ""}`, place: p.pharmacy, amount: (p.qty || 0) * (p.unitCost || 0) });
    }));
    return out.sort((a, b) => a.date < b.date ? 1 : -1);
  }, [docs, scripts]);

  const patientNames = [...new Set(entries.map(e => e.patientName).filter(Boolean))];
  const shown = entries.filter(e => scope === "all" || e.patientName === scope);

  const checkupTotal = shown.filter(e => e.kind === "checkup").reduce((a, e) => a + e.amount, 0);
  const medicineTotal = shown.filter(e => e.kind === "medicine").reduce((a, e) => a + e.amount, 0);
  const grand = checkupTotal + medicineTotal;

  // per-patient breakdown (respects scope = all)
  const perPatient = useMemo(() => {
    const m = {};
    entries.forEach(e => {
      const k = e.patientName || "Unknown";
      m[k] = m[k] || { checkup: 0, medicine: 0 };
      m[k][e.kind] += e.amount;
    });
    return Object.entries(m).map(([name, v]) => ({ name, ...v, total: v.checkup + v.medicine })).sort((a, b) => b.total - a.total);
  }, [entries]);

  return (
    <div>
      <Stats cols={3}>
        <Stat e="🏥" label="Hospital & checkup bills" value={npr(checkupTotal)} t="blue" />
        <Stat e="💊" label="Medicine cost" value={npr(medicineTotal)} t="purple" />
        <Stat e="💰" label="Total health spend" value={npr(grand)} t="amber" />
      </Stats>

      {entries.length === 0 && (
        <EmptyState e="💳" title="No costs recorded yet" text="Add a bill amount when you scan a document, or log a medicine purchase — totals appear here." />
      )}

      {entries.length > 0 && (
        <>
          {patientNames.length > 1 && (
            <div style={{ marginBottom: 14 }}>
              <Pills value={scope} onChange={setScope} options={[["all", "Everyone"], ...patientNames.map(n => [n, n])]} />
            </div>
          )}

          {scope === "all" && perPatient.length > 1 && (
            <Panel e="👤" title="Spend by patient" t="navy">
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {perPatient.map(row => (
                  <div key={row.name} style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1fr", gap: 8, alignItems: "center", padding: "9px 0", borderBottom: `1px solid ${P.line}`, fontSize: 13 }}>
                    <span style={{ fontWeight: 700, color: P.navy }}><Ico e="👤" size={13} style={{ marginRight: 6 }} />{row.name}</span>
                    <span style={{ color: P.muted, textAlign: "right" }}>Checkups {npr(row.checkup)}</span>
                    <span style={{ color: P.muted, textAlign: "right" }}>Medicine {npr(row.medicine)}</span>
                    <b style={{ color: P.navy, textAlign: "right" }}>{npr(row.total)}</b>
                  </div>
                ))}
              </div>
            </Panel>
          )}

          <GroupLabel e="📋" count={shown.length}>All bills &amp; purchases</GroupLabel>
          <Panel style={{ padding: "8px 18px" }}>
            {shown.map(e => (
              <div key={e.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 0", borderBottom: `1px solid ${P.line}` }}>
                <Lead e={e.kind === "checkup" ? "🏥" : "💊"} t={e.kind === "checkup" ? "blue" : "purple"} size={32} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, color: P.navy, fontSize: 13.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.label}</div>
                  <div style={{ fontSize: 11.5, color: P.muted, marginTop: 2 }}>{e.patientName} · {fmt(e.date)}</div>
                </div>
                <Badge label={e.kind === "checkup" ? "Checkup" : "Medicine"} color={e.kind === "checkup" ? P.blue : P.purple} bg={P.skyBg} />
                <b style={{ color: P.navy, fontSize: 14, minWidth: 90, textAlign: "right" }}>{npr(e.amount)}</b>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, alignItems: "baseline", padding: "12px 0 6px" }}>
              <span style={{ color: P.muted, fontSize: 12.5 }}>Total{scope !== "all" ? ` · ${scope}` : ""}</span>
              <b style={{ color: P.amber, fontSize: 20 }}>{npr(grand)}</b>
            </div>
          </Panel>
        </>
      )}
    </div>
  );
}
