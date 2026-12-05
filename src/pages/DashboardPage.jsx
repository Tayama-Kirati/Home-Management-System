import { useState, useEffect, useMemo } from "react";
import { P, COLORS } from "../constants/palette";
import { inp, btn, sucBtn } from "../constants/styles";
import { today, fmt, mk, fmtMonth, genId } from "../utils/helpers";
import { Ico, Badge, Lead, Pills } from "../components/ui";
import { PieChart, Legend, ProgressBar, MiniBar } from "../components/charts";

/* ───────────── Widget catalogue ───────────── */
const WIDGETS = [
  { id:"overview",    e:"📊", title:"At a glance",       desc:"Key numbers from every corner of the home", size:3, page:null },
  { id:"tasks",       e:"✅", title:"Tasks",             desc:"Open tasks with quick add and tick-off",    size:1, page:"todo" },
  { id:"bills",       e:"💡", title:"Bills due",         desc:"Unpaid bills, soonest first",               size:1, page:"bills" },
  { id:"events",      e:"📅", title:"Upcoming events",   desc:"Next birthdays, appointments and events",   size:1, page:"calendar" },
  { id:"chores",      e:"🧹", title:"Today's chores",    desc:"Who's doing what today",                    size:1, page:"chores" },
  { id:"medicine",    e:"💊", title:"Medicine today",    desc:"Doses still to take, low-stock warnings",   size:1, page:"medicine" },
  { id:"utilities",   e:"⛽", title:"Gas & water",       desc:"Cylinder days left and tank level",         size:1, page:"gas" },
  { id:"spending",    e:"📈", title:"This month's spending", desc:"Grocery, bills, gas and EMI split",     size:2, page:"report" },
  { id:"savings",     e:"🎯", title:"Savings goals",     desc:"Progress towards each goal",                size:1, page:"savings" },
  { id:"maintenance", e:"🔧", title:"Maintenance",       desc:"Next jobs due around the house",            size:1, page:"maintenance" },
  { id:"loans",       e:"🏦", title:"Loans & EMI",       desc:"Monthly EMIs against income",               size:1, page:"budget" },
  { id:"activity",    e:"📰", title:"Family activity",   desc:"What everyone has been doing",              size:1, page:"family" },
  { id:"shortcuts",   e:"✨", title:"Quick shortcuts",   desc:"Jump straight to any section",              size:2, page:null },
];
const BY_ID = Object.fromEntries(WIDGETS.map(w => [w.id, w]));

const PRESETS = {
  everything: { label:"Everything",       order: WIDGETS.map(w=>w.id) },
  daily:      { label:"Daily essentials", order: ["overview","tasks","chores","medicine","events","utilities","shortcuts"] },
  money:      { label:"Money focus",      order: ["overview","spending","bills","savings","loans","shortcuts"] },
  minimal:    { label:"Minimal",          order: ["tasks","bills","events"] },
};
const ACCENTS = {
  navy:   ["#1a3a5c","#2563a8"], teal: ["#0f4c5c","#0e7490"],
  purple: ["#3b1f6e","#7c3aed"], green:["#14532d","#1a7a4a"], dusk:["#1a3a5c","#7c3aed"],
};

const defaultLayout = () => ({
  widgets: WIDGETS.map(w => ({ id:w.id, show:true, size:w.size })),
  cols: 3, compact: false, greeting: true, accent: "navy",
});
const applyPreset = (layout, key) => {
  const order = PRESETS[key].order;
  const rest = WIDGETS.map(w=>w.id).filter(id => !order.includes(id));
  return { ...layout, widgets: [...order, ...rest].map(id => {
    const cur = layout.widgets.find(w=>w.id===id);
    return { id, show: order.includes(id), size: cur?.size ?? BY_ID[id].size };
  }) };
};

// Per-user layout, kept in this browser.
function useLayout(userId) {
  const key = `kk-dashboard-${userId}`;
  const [layout, setLayout] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved?.widgets) {
        const known = saved.widgets.filter(w => BY_ID[w.id]);
        const missing = WIDGETS.filter(w => !known.some(k => k.id===w.id)).map(w => ({ id:w.id, show:true, size:w.size }));
        return { ...defaultLayout(), ...saved, widgets:[...known, ...missing] };
      }
    } catch { /* storage unavailable */ }
    return defaultLayout();
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(layout)); } catch { /* ignore */ } }, [key, layout]);
  return [layout, setLayout];
}

/* ───────────── Small building blocks ───────────── */
function Widget({ w, size, edit, onGo, onHide, onSize, drag, children, compact }) {
  const meta = BY_ID[w];
  return (
    <section className={`kk-w${edit?" edit":""}${compact?" compact":""}`} style={{ gridColumn:`span ${size}` }} {...drag}>
      <header className="kk-w-h">
        {edit && <span className="kk-w-grip" title="Drag to reorder" aria-hidden="true">⋮⋮</span>}
        <span className="kk-w-ico"><Ico e={meta.e} size={15}/></span>
        <h3 className="kk-w-t">{meta.title}</h3>
        <div className="kk-w-tools">
          {edit ? <>
            <div className="kk-seg" role="group" aria-label="Widget size">
              {[1,2,3].map(s => <button key={s} className={size===s?"on":""} onClick={()=>onSize(s)} title={["Small","Medium","Wide"][s-1]}>{"SML"[s-1]}</button>)}
            </div>
            <button className="kk-del" onClick={onHide} aria-label={`Hide ${meta.title}`} title="Hide widget"><Ico name="close" size={14}/></button>
          </> : meta.page && <button className="kk-w-more" onClick={()=>onGo(meta.page)}>Open <Ico name="arrowRight" size={13}/></button>}
        </div>
      </header>
      <div className="kk-w-b">{children}</div>
    </section>
  );
}
const Line = ({ lead, title, sub, right, muted }) => (
  <div className="kk-line" style={muted?{opacity:.6}:undefined}>
    {lead}
    <div style={{ flex:1, minWidth:0 }}>
      <div className="kk-line-t">{title}</div>
      {sub && <div className="kk-line-s">{sub}</div>}
    </div>
    {right}
  </div>
);
const Nothing = ({ children }) => <div className="kk-w-empty">{children}</div>;
const Switch = ({ on, onChange, label }) => (
  <button className={`kk-switch${on?" on":""}`} role="switch" aria-checked={on} aria-label={label} onClick={()=>onChange(!on)}><span/></button>
);

/* ───────────── Page ───────────── */
export default function DashboardPage({ user, users, sharedData, setSharedData, onGo }) {
  const [layout, setLayout] = useLayout(user.id);
  const [edit, setEdit] = useState(false);
  const [dragId, setDragId] = useState(null);
  const [quick, setQuick] = useState("");
  const d = sharedData;
  const t0 = today();
  const month = mk(t0);

  const addFeed = action => setSharedData(s => ({ ...s, feed:[...(s.feed||[]), { user:user.name, action, time:new Date().toLocaleTimeString() }] }));

  /* derived data */
  const tasks = d.tasks || [];
  const openTasks = tasks.filter(t => !t.done).sort((a,b) => (a.due||"9") > (b.due||"9") ? 1 : -1);
  const pendingBills = (d.bills||[]).filter(b => !b.paidDate).sort((a,b) => a.dueDate > b.dueDate ? 1 : -1);
  const overdueBills = pendingBills.filter(b => b.dueDate < t0);
  const events = (d.events||[]).filter(e => e.date >= t0).sort((a,b) => (a.date+a.time) > (b.date+b.time) ? 1 : -1);
  const todaysChores = (d.chores||[]).filter(c => c.date === t0);
  const meds = d.medicines || [];
  const takenToday = m => (m.taken||[]).some(x => x.date === t0);
  const medsDue = meds.filter(m => !takenToday(m) && m.frequency !== "As needed");

  const spend = useMemo(() => {
    const grocery = (d.groceryItems||[]).filter(i => mk(i.date)===month).reduce((s,i) => s + i.price*i.qty, 0);
    const bills = (d.bills||[]).filter(b => b.paidDate && mk(b.paidDate)===month).reduce((s,b) => s + b.amount, 0);
    const gas = (d.gasRecs||[]).filter(r => mk(r.start)===month).reduce((s,r) => s + r.cost, 0);
    const emi = (d.loans||[]).reduce((s,l) => s + (l.payments||[]).filter(p => mk(p.date)===month).reduce((a,p) => a + p.amount, 0), 0);
    return { grocery, bills, gas, emi, total: grocery+bills+gas+emi };
  }, [d, month]);

  const gas = useMemo(() => {
    const recs = d.gasRecs || [];
    const done = recs.filter(r => r.end);
    const avg = done.length ? Math.round(done.reduce((s,r) => s + (new Date(r.end)-new Date(r.start))/86400000, 0)/done.length) : 30;
    const active = recs.find(r => !r.end);
    if (!active) return { active:null, avg };
    const left = Math.ceil((new Date(active.start)-new Date(t0))/86400000) + avg;
    return { active, avg, left, pct: Math.min(100, Math.max(0, Math.round((1-left/avg)*100))) };
  }, [d.gasRecs, t0]);
  const lastWater = (d.waterLogs||[]).slice().sort((a,b) => a.date > b.date ? -1 : 1)[0];
  const waterPct = lastWater ? ({Full:100,75:75,Half:50,25:25,Low:10,Empty:0}[lastWater.level] ?? 50) : null;

  const goals = d.savings || [];
  const maint = (d.maintenance||[]).slice().sort((a,b) => a.nextDate > b.nextDate ? 1 : -1);
  const loans = d.loans || [];
  const totalEmi = loans.reduce((s,l) => s + (l.emi||0), 0);
  const income = Number(d.monthlyIncome) || 0;
  const feed = (d.feed||[]).slice(-6).reverse();
  const nameOf = id => (users||[]).find(u => u.id===id)?.name?.split(" ")[0] || "—";

  /* actions */
  const toggleTask = id => setSharedData(s => ({ ...s, tasks: s.tasks.map(x => x.id===id ? { ...x, done:!x.done } : x) }));
  const addTask = () => {
    if (!quick.trim()) return;
    setSharedData(s => ({ ...s, tasks:[...(s.tasks||[]), { id:genId(), text:quick.trim(), done:false, priority:"Medium", due:t0, assignedTo:user.id, createdBy:user.id, createdByName:user.name }] }));
    addFeed(`added task '${quick.trim()}'`); setQuick("");
  };
  const payBill = id => setSharedData(s => ({ ...s, bills: s.bills.map(x => x.id===id ? { ...x, paidDate:t0 } : x) }));
  const takeMed = id => setSharedData(s => ({ ...s, medicines: s.medicines.map(x => x.id===id ? { ...x, taken:[...(x.taken||[]), { date:t0, time:new Date().toLocaleTimeString(), by:user.name }], stock:Math.max(0,(x.stock||0)-1) } : x) }));
  const toggleChore = c => {
    setSharedData(s => ({ ...s, chores: s.chores.map(x => x.id===c.id ? { ...x, done:!x.done, doneBy:!x.done?user.name:null, doneAt:!x.done?new Date().toLocaleDateString():null } : x) }));
    if (!c.done) addFeed(`completed chore '${c.name}'`);
  };

  /* layout helpers */
  const setW = (id, patch) => setLayout(l => ({ ...l, widgets: l.widgets.map(w => w.id===id ? { ...w, ...patch } : w) }));
  const move = (id, dir) => setLayout(l => {
    const ws = [...l.widgets]; const i = ws.findIndex(w => w.id===id); const j = i + dir;
    if (j < 0 || j >= ws.length) return l;
    [ws[i], ws[j]] = [ws[j], ws[i]]; return { ...l, widgets: ws };
  });
  const dropOn = targetId => {
    if (!dragId || dragId === targetId) return;
    setLayout(l => {
      const ws = l.widgets.filter(w => w.id !== dragId);
      const idx = ws.findIndex(w => w.id === targetId);
      ws.splice(idx, 0, l.widgets.find(w => w.id === dragId));
      return { ...l, widgets: ws };
    });
    setDragId(null);
  };
  const dragProps = id => edit ? {
    draggable:true,
    onDragStart:e => { setDragId(id); e.dataTransfer.effectAllowed = "move"; },
    onDragOver:e => e.preventDefault(),
    onDrop:e => { e.preventDefault(); dropOn(id); },
    onDragEnd:() => setDragId(null),
    "data-dragging": dragId===id || undefined,
  } : {};

  const visible = layout.widgets.filter(w => w.show);
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const [a1, a2] = ACCENTS[layout.accent] || ACCENTS.navy;
  const clampSize = s => Math.min(s, layout.cols);

  /* widget bodies */
  const body = id => {
    switch (id) {
      case "overview": return (
        <div className="kk-ov">
          {[
            ["✅","Open tasks", openTasks.length, "blue", "todo"],
            ["💡","Bills due", pendingBills.length, overdueBills.length?"red":"amber", "bills", overdueBills.length?`${overdueBills.length} overdue`:pendingBills.length?`NPR ${pendingBills.reduce((s,b)=>s+b.amount,0).toLocaleString()}`:"all paid"],
            ["📈","Spent this month", `NPR ${spend.total.toLocaleString()}`, "purple", "report"],
            ["🎯","Saved", `NPR ${goals.reduce((s,g)=>s+g.saved,0).toLocaleString()}`, "green", "savings", goals.length?`of ${goals.reduce((s,g)=>s+g.target,0).toLocaleString()}`:null],
            ["💊","Doses left today", medsDue.length, medsDue.length?"amber":"green", "medicine"],
            ["📅","Events this week", events.filter(e => (new Date(e.date)-new Date(t0))/86400000 <= 7).length, "teal", "calendar"],
          ].map(([e,l,v,t,pg,hint]) => (
            <button key={l} className="kk-ov-i" onClick={()=>onGo(pg)}>
              <Lead e={e} t={t} size={34}/>
              <span style={{minWidth:0}}>
                <span className="kk-ov-v">{v}</span>
                <span className="kk-ov-l">{l}{hint?<em> · {hint}</em>:null}</span>
              </span>
            </button>
          ))}
        </div>
      );
      case "tasks": return <>
        <div className="kk-mini-add">
          <input style={{...inp,border:"none",background:"transparent",boxShadow:"none",padding:"8px 4px"}} placeholder="Quick add a task…" value={quick} onChange={e=>setQuick(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addTask()} aria-label="New task"/>
          <button className="kk-icon-solid" onClick={addTask} aria-label="Add task"><Ico name="plus" size={15}/></button>
        </div>
        {openTasks.length===0 ? <Nothing>All tasks done. Nice work!</Nothing> : openTasks.slice(0,5).map(t => (
          <Line key={t.id}
            lead={<input type="checkbox" className="kk-check" checked={false} onChange={()=>toggleTask(t.id)} aria-label={`Mark ${t.text} done`}/>}
            title={t.text} sub={`Due ${fmt(t.due)} · ${nameOf(t.assignedTo)}`}
            right={<Badge label={t.priority} color={{High:P.danger,Medium:P.amber,Low:P.success}[t.priority]||P.muted} bg={{High:"#fdecea",Medium:"#fef3e2",Low:"#e5f4ec"}[t.priority]||P.skyBg}/>}/>
        ))}
        {openTasks.length>5 && <div className="kk-w-foot">+{openTasks.length-5} more</div>}
      </>;
      case "bills": return pendingBills.length===0 ? <Nothing>No unpaid bills.</Nothing> : pendingBills.slice(0,4).map(b => {
        const ov = b.dueDate < t0;
        return <Line key={b.id} lead={<Lead e="💡" t={ov?"red":"amber"} size={32}/>}
          title={<>{b.type} <span style={{color:P.muted,fontWeight:500}}>· NPR {b.amount.toLocaleString()}</span></>}
          sub={<span style={{color:ov?P.danger:undefined}}>{ov?"Overdue · ":"Due "}{fmt(b.dueDate)}</span>}
          right={<button style={{...sucBtn,padding:"5px 10px",fontSize:12}} onClick={()=>payBill(b.id)}><Ico e="✓" size={13}/> Paid</button>}/>;
      });
      case "events": return events.length===0 ? <Nothing>Nothing on the calendar.</Nothing> : events.slice(0,4).map(e => {
        const dt = new Date(e.date+"T00:00");
        return <Line key={e.id}
          lead={<span className="kk-date-chip"><b>{dt.getDate()}</b>{dt.toLocaleDateString("en-US",{month:"short"})}</span>}
          title={e.title} sub={`${dt.toLocaleDateString("en-US",{weekday:"long"})} · ${e.time} · ${e.type}`}/>;
      });
      case "chores": return todaysChores.length===0
        ? <Nothing>No chores planned for today. <button className="kk-link" onClick={()=>onGo("chores")}>Plan the week</button></Nothing>
        : <>
          <ProgressBar pct={Math.round(todaysChores.filter(c=>c.done).length/todaysChores.length*100)} color={P.success} height={6}/>
          <div style={{height:8}}/>
          {todaysChores.slice(0,6).map(c => (
            <Line key={c.id} muted={c.done}
              lead={<input type="checkbox" className="kk-check" checked={!!c.done} onChange={()=>toggleChore(c)} aria-label={`Mark ${c.name} done`}/>}
              title={<span style={{textDecoration:c.done?"line-through":"none"}}>{c.name}</span>} sub={nameOf(c.assignedTo)}/>
          ))}
        </>;
      case "medicine": return meds.length===0 ? <Nothing>No medicines tracked.</Nothing> : meds.slice(0,5).map(m => {
        const tk = takenToday(m), low = (m.stock||0) <= 5;
        return <Line key={m.id} lead={<Lead e="💊" t={tk?"green":low?"red":"purple"} size={32}/>}
          title={m.name} sub={<>{m.dosage} · {nameOf(m.assignedTo)} · <span style={{color:low?P.danger:undefined}}>{m.stock||0} left</span></>}
          right={tk ? <Badge label="✓ Taken" color={P.success} bg="#e2f5eb"/> : <button style={{...sucBtn,padding:"5px 10px",fontSize:12}} onClick={()=>takeMed(m.id)}>Take</button>}/>;
      });
      case "utilities": return (
        <div style={{display:"grid",gap:14}}>
          <div>
            <div className="kk-util-h"><Ico e="⛽" size={14}/> Gas cylinder
              <b style={{color:gas.active&&gas.left<=5?P.danger:P.navy}}>{gas.active ? (gas.left>0?`~${gas.left} days left`:"Likely empty") : "Not in use"}</b></div>
            <ProgressBar pct={gas.active?gas.pct:0} color={gas.pct>80?P.danger:gas.pct>60?P.amber:P.blue} height={8}/>
          </div>
          <div>
            <div className="kk-util-h"><Ico e="💧" size={14}/> Water tank
              <b style={{color:waterPct!=null&&waterPct<=25?P.danger:P.navy}}>{waterPct==null?"No readings":`${waterPct}% full`}</b></div>
            <ProgressBar pct={waterPct||0} color={waterPct!=null&&waterPct<=25?P.danger:"#2b8fd6"} height={8}/>
            {lastWater && <div className="kk-line-s" style={{marginTop:5}}>Last logged {fmt(lastWater.date)} by {lastWater.loggedBy}</div>}
          </div>
        </div>
      );
      case "spending": {
        const data = [["Grocery",spend.grocery,P.success],["Bills",spend.bills,P.amber],["Gas",spend.gas,P.blue],["Loans & EMI",spend.emi,P.purple]]
          .filter(x=>x[1]>0).map(([label,value,color])=>({label,value,color}));
        return data.length===0 ? <Nothing>No spending recorded in {fmtMonth(month)}.</Nothing> : (
          <div className="kk-spend">
            <PieChart data={data} size={128}/>
            <div style={{flex:1,minWidth:180}}>
              <div style={{fontSize:12,color:P.muted}}>{fmtMonth(month)}</div>
              <div style={{fontSize:24,fontWeight:800,color:P.navy,marginBottom:8}}>NPR {spend.total.toLocaleString()}</div>
              <Legend data={data}/>
            </div>
          </div>
        );
      }
      case "savings": return goals.length===0 ? <Nothing>No savings goals yet.</Nothing> : goals.slice(0,4).map((g,i) => {
        const pct = Math.min(100, Math.round(g.saved/g.target*100));
        return <div key={g.id} style={{marginBottom:12}}>
          <div style={{display:"flex",justifyContent:"space-between",fontSize:13,marginBottom:5}}>
            <b style={{color:P.navy}}>{g.name}</b><span style={{color:P.muted,fontSize:12}}>{pct}% · NPR {g.saved.toLocaleString()}</span>
          </div>
          <ProgressBar pct={pct} color={pct>=100?P.success:COLORS[i%COLORS.length]} height={8}/>
        </div>;
      });
      case "maintenance": return maint.length===0 ? <Nothing>No maintenance scheduled.</Nothing> : maint.slice(0,4).map(m => {
        const days = Math.ceil((new Date(m.nextDate)-new Date(t0))/86400000);
        const t = days<0?"red":days<=14?"amber":"green";
        return <Line key={m.id} lead={<Lead e="🔧" t={t} size={32}/>} title={m.name}
          sub={days<0?`${Math.abs(days)} days overdue`:days===0?"Due today":`Due in ${days} days · ${fmt(m.nextDate)}`}/>;
      });
      case "loans": {
        const ratio = income ? Math.round(totalEmi/income*100) : null;
        return loans.length===0 ? <Nothing>No loans recorded.</Nothing> : <>
          <div style={{display:"flex",alignItems:"baseline",gap:8,marginBottom:4}}>
            <span style={{fontSize:22,fontWeight:800,color:P.navy}}>NPR {totalEmi.toLocaleString()}</span>
            <span style={{fontSize:12,color:P.muted}}>per month · {loans.length} loan{loans.length>1?"s":""}</span>
          </div>
          {ratio!=null && <>
            <ProgressBar pct={Math.min(100,ratio)} color={ratio>50?P.danger:ratio>40?P.amber:P.success} height={8}/>
            <div className="kk-line-s" style={{marginTop:5}}>{ratio}% of monthly income goes to EMIs</div>
          </>}
          <div style={{marginTop:10}}>{loans.slice(0,3).map(l => <MiniBar key={l.id} label={l.name} value={l.emi} max={Math.max(...loans.map(x=>x.emi||0))} color={P.purple}/>)}</div>
        </>;
      }
      case "activity": return feed.length===0 ? <Nothing>No activity yet.</Nothing> : (
        <div className="kk-timeline">{feed.map((f,i) => (
          <div key={i} className="kk-tl-item">
            <div style={{fontSize:12.5,color:P.navy,fontWeight:700}}>{f.user}</div>
            <div className="kk-line-s">{f.action} · {f.time}</div>
          </div>
        ))}</div>
      );
      case "shortcuts": return (
        <div className="kk-shortcuts">
          {[["✅","Todo","todo"],["📅","Calendar","calendar"],["🧹","Chores","chores"],["🛒","Grocery","grocery"],["💡","Bills","bills"],["📊","Budget","budget"],["💊","Medicine","medicine"],["💧","Water","water"],["⛽","Gas","gas"],["📞","Contacts","contacts"]].map(([e,l,pg]) => (
            <button key={pg} onClick={()=>onGo(pg)}><Ico e={e} size={18}/><span>{l}</span></button>
          ))}
        </div>
      );
      default: return null;
    }
  };

  return (
    <div>
      {/* Header / greeting */}
      {layout.greeting ? (
        <div className="kk-greet" style={{ background:`linear-gradient(135deg, ${a1}, ${a2})` }}>
          <div style={{flex:1,minWidth:220}}>
            <div className="kk-greet-d">{new Date().toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"})}</div>
            <h2 className="kk-greet-t">{greet}, {user.name.split(" ")[0]}</h2>
            <p className="kk-greet-s">
              {openTasks.length} open task{openTasks.length===1?"":"s"} · {pendingBills.length} bill{pendingBills.length===1?"":"s"} to pay
              {overdueBills.length>0 && <> · <b style={{color:"#ffd5cf"}}>{overdueBills.length} overdue</b></>}
              {medsDue.length>0 && <> · {medsDue.length} dose{medsDue.length===1?"":"s"} left today</>}
            </p>
          </div>
          <button className={`kk-cust-btn${edit?" on":""}`} onClick={()=>setEdit(v=>!v)}>
            <Ico e="⚙" size={15}/> {edit ? "Done" : "Customize"}
          </button>
        </div>
      ) : (
        <div className="kk-ph">
          <div className="kk-ph-ico"><Ico e="🏠" size={22}/></div>
          <div style={{flex:1}}><h2 className="kk-ph-title">Dashboard</h2><p className="kk-ph-sub">Your home at a glance.</p></div>
          <button style={edit?btn:{...btn,background:"#fff",color:P.navy,boxShadow:"none",border:`1px solid ${P.line}`}} onClick={()=>setEdit(v=>!v)}>
            <Ico e="⚙" size={14}/> {edit ? "Done" : "Customize"}
          </button>
        </div>
      )}

      {/* Customize panel */}
      {edit && (
        <div className="kk-cust">
          <div className="kk-cust-row">
            <div>
              <div className="kk-cust-l">Layout preset</div>
              <div className="kk-presets">
                {Object.entries(PRESETS).map(([k,p]) => <button key={k} onClick={()=>setLayout(l=>applyPreset(l,k))}>{p.label}</button>)}
              </div>
            </div>
            <div>
              <div className="kk-cust-l">Columns</div>
              <Pills value={String(layout.cols)} onChange={v=>setLayout(l=>({...l,cols:Number(v)}))} options={[["2","2 columns"],["3","3 columns"]]}/>
            </div>
            <div>
              <div className="kk-cust-l">Banner colour</div>
              <div className="kk-swatches">
                {Object.entries(ACCENTS).map(([k,[c1,c2]]) => (
                  <button key={k} aria-label={`${k} banner`} className={layout.accent===k?"on":""} style={{background:`linear-gradient(135deg,${c1},${c2})`}} onClick={()=>setLayout(l=>({...l,accent:k}))}/>
                ))}
              </div>
            </div>
            <div className="kk-cust-toggles">
              <label><Switch on={layout.greeting} onChange={v=>setLayout(l=>({...l,greeting:v}))} label="Greeting banner"/> Greeting banner</label>
              <label><Switch on={layout.compact} onChange={v=>setLayout(l=>({...l,compact:v}))} label="Compact cards"/> Compact cards</label>
            </div>
          </div>

          <div className="kk-cust-l" style={{marginTop:14}}>Widgets <span style={{fontWeight:500,textTransform:"none",letterSpacing:0}}>· switch on/off, reorder with the arrows or drag cards below</span></div>
          <div className="kk-wlist">
            {layout.widgets.map((w,i) => {
              const m = BY_ID[w.id];
              return (
                <div key={w.id} className={`kk-wl${w.show?"":" off"}`}>
                  <Switch on={w.show} onChange={v=>setW(w.id,{show:v})} label={`Show ${m.title}`}/>
                  <span className="kk-w-ico"><Ico e={m.e} size={14}/></span>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontWeight:700,fontSize:13,color:P.navy}}>{m.title}</div>
                    <div className="kk-line-s" style={{whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{m.desc}</div>
                  </div>
                  <div className="kk-seg" role="group" aria-label={`${m.title} size`}>
                    {[1,2,3].map(s => <button key={s} className={w.size===s?"on":""} onClick={()=>setW(w.id,{size:s})} title={["Small","Medium","Wide"][s-1]}>{"SML"[s-1]}</button>)}
                  </div>
                  <div className="kk-updown">
                    <button onClick={()=>move(w.id,-1)} disabled={i===0} aria-label="Move up">▲</button>
                    <button onClick={()=>move(w.id,1)} disabled={i===layout.widgets.length-1} aria-label="Move down">▼</button>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{display:"flex",gap:8,marginTop:14,flexWrap:"wrap"}}>
            <button style={btn} onClick={()=>setEdit(false)}><Ico e="✓" size={14}/> Done</button>
            <button className="kk-btn-quiet" onClick={()=>setLayout(defaultLayout())}>Reset to default</button>
          </div>
        </div>
      )}

      {/* Widget grid */}
      {visible.length===0 ? (
        <div className="kk-empty">
          <span className="kk-empty-ico"><Ico e="📊" size={24}/></span>
          <div className="kk-empty-t">Your dashboard is empty</div>
          <div className="kk-empty-x">Turn some widgets back on to see your home at a glance.</div>
          <button style={btn} onClick={()=>setEdit(true)}><Ico e="⚙" size={14}/> Customize</button>
        </div>
      ) : (
        <div className={`kk-dash cols-${layout.cols}`}>
          {visible.map(w => (
            <Widget key={w.id} w={w.id} size={clampSize(w.size)} edit={edit} compact={layout.compact} onGo={onGo}
              onHide={()=>setW(w.id,{show:false})} onSize={s=>setW(w.id,{size:s})} drag={dragProps(w.id)}>
              {body(w.id)}
            </Widget>
          ))}
        </div>
      )}
    </div>
  );
}
