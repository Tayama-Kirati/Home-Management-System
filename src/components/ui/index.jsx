/* eslint-disable react-refresh/only-export-components */
import { useState } from "react";
import { P } from '../../constants/palette';
import { card, btn } from '../../constants/styles';
import { Ico, T } from './Icon';
export { Ico, T, plain } from './Icon';

export function Badge({label,color,bg}) {
  return <span style={{fontSize:10.5,fontWeight:700,background:bg,color,borderRadius:999,padding:"3px 10px",whiteSpace:"nowrap",border:`1px solid ${color}22`,letterSpacing:".2px"}}><T size="1em">{label}</T></span>;
}

export function Card({children,style}) {
  return <div style={{...card,...style}}>{children}</div>;
}

export function Sec({children}) {
  return <div style={{display:"flex",alignItems:"center",gap:8,fontWeight:700,color:P.navy,fontSize:11.5,marginBottom:14,letterSpacing:"1px",textTransform:"uppercase"}}>
    <span style={{width:6,height:6,borderRadius:2,background:P.blue,flexShrink:0}}/>
    <span style={{opacity:.8,display:"inline-flex",alignItems:"center",gap:6}}><T>{children}</T></span>
  </div>;
}

export function FL({children}) {
  return <div style={{fontSize:11.5,fontWeight:600,color:P.muted,marginBottom:5}}><T>{children}</T></div>;
}

export function Row({children,style}) {
  return <div style={{
    display:"flex",alignItems:"center",gap:14,
    padding:"13px 16px",
    background:"#fff",
    borderRadius:14,
    marginBottom:8,
    border:`1px solid ${P.line}`,
    boxShadow:"0 1px 2px rgba(16,42,72,.04)",
    transition:"box-shadow .15s, border-color .15s",
    ...style,
  }}>{children}</div>;
}

export function RMain({title,sub,titleStyle}) {
  return <div style={{flex:1,minWidth:0}}>
    <div style={{fontWeight:700,color:P.ink,fontSize:14,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",...titleStyle}}><T>{title}</T></div>
    {sub && <div style={{fontSize:12,color:P.muted,marginTop:3,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}><T>{sub}</T></div>}
  </div>;
}

export function G2({children,style}) {
  return <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:10,...style}}>{children}</div>;
}

export function G3({children}) {
  return <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:10}}>{children}</div>;
}

export function PasswordInput({ style, ...props }) {
  const [show, setShow] = useState(false);
  return (
    <div style={{position:"relative"}}>
      <input {...props} type={show?"text":"password"} style={{...style,paddingRight:40}}/>
      <button
        type="button"
        onClick={()=>setShow(v=>!v)}
        tabIndex={-1}
        style={{
          position:"absolute",right:11,top:"50%",transform:"translateY(-50%)",
          background:"none",border:"none",cursor:"pointer",
          color:P.muted,padding:4,display:"flex",alignItems:"center",lineHeight:1,
        }}
      >
        {show ? (
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
            <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
            <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/>
            <line x1="1" y1="1" x2="23" y2="23"/>
          </svg>
        ) : (
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
        )}
      </button>
    </div>
  );
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div role="tablist" style={{display:"flex",gap:4,flexWrap:"wrap",background:P.skyBg,padding:4,borderRadius:12,marginBottom:18,border:`1px solid ${P.line}`}}>
      {tabs.map(([id,label]) => (
        <button key={id} role="tab" aria-selected={value===id} onClick={()=>onChange(id)} style={{
          flex:"1 1 auto",background:value===id?"#fff":"transparent",
          color:value===id?P.navy:P.muted,border:"none",borderRadius:9,
          boxShadow:value===id?"0 1px 3px rgba(16,42,72,.12)":"none",
          padding:"8px 12px",fontSize:12.5,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap",display:"inline-flex",alignItems:"center",justifyContent:"center",gap:7,
        }}><T>{label}</T></button>
      ))}
    </div>
  );
}

/* ───────────── Page kit (redesign) ───────────── */
const TONES = {
  blue:["#2563a8","#e8f1fb"], green:["#1a7a4a","#e5f4ec"], red:["#c0392b","#fdecea"], amber:["#b26e0c","#fdf3e1"],
  purple:["#7c3aed","#f1eafe"], teal:["#0e7490","#e2f4f8"], navy:["#1a3a5c","#eef4fa"], muted:["#5f7b98","#eef2f7"],
};
export const tone = t => TONES[t] || TONES.blue;

export function PageHeader({ e, title, subtitle, children }) {
  return (
    <div className="kk-ph">
      <div className="kk-ph-ico"><Ico e={e} size={22}/></div>
      <div style={{flex:1,minWidth:0}}>
        <h2 className="kk-ph-title">{title}</h2>
        {subtitle && <p className="kk-ph-sub">{subtitle}</p>}
      </div>
      {children && <div className="kk-ph-actions">{children}</div>}
    </div>
  );
}

export function Stats({ children, cols }) {
  return <div className="kk-stats-row" style={cols?{gridTemplateColumns:`repeat(${cols},minmax(0,1fr))`}:undefined}>{children}</div>;
}
export function Stat({ e, label, value, t="blue", hint, active, onClick }) {
  const [fg,bg] = tone(t);
  const Tag = onClick ? "button" : "div";
  return (
    <Tag className={`kk-stat${active?" active":""}${onClick?" clickable":""}`} onClick={onClick} style={active?{borderColor:fg,boxShadow:`0 0 0 3px ${bg}`}:undefined}>
      <span className="kk-stat-ico" style={{color:fg,background:bg}}><Ico e={e} size={17}/></span>
      <span style={{minWidth:0}}>
        <span className="kk-stat-val" style={{color:fg}}>{value}</span>
        <span className="kk-stat-lbl">{label}</span>
        {hint && <span className="kk-stat-hint">{hint}</span>}
      </span>
    </Tag>
  );
}

export function Panel({ e, title, right, children, style, t }) {
  const [fg] = tone(t||"navy");
  return (
    <div style={{...card,...style}}>
      {(title||right) && (
        <div className="kk-panel-h">
          {e && <Ico e={e} size={16} style={{color:fg}}/>}
          <span className="kk-panel-t" style={{color:fg}}><T>{title}</T></span>
          {right && <div style={{marginLeft:"auto",display:"flex",gap:8,alignItems:"center"}}>{right}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

// Collapsible "add" form: a clear primary button that expands into the form.
export function AddForm({ title, open, onToggle, onSubmit, submitLabel="Add", children, hint }) {
  return (
    <div className={`kk-add${open?" open":""}`}>
      <button className="kk-add-h" onClick={onToggle} aria-expanded={open}>
        <span className="kk-add-plus"><Ico name={open?"close":"plus"} size={16}/></span>
        <span style={{flex:1,textAlign:"left"}}>{open ? "Close" : title}</span>
        {!open && hint && <span className="kk-add-hint">{hint}</span>}
      </button>
      {open && (
        <div className="kk-add-body" onKeyDown={e=>{ if(e.key==="Enter" && e.target.tagName==="INPUT" && onSubmit) onSubmit(); }}>
          {children}
          {onSubmit && (
            <div style={{display:"flex",gap:8,marginTop:6}}>
              <button style={btn} onClick={onSubmit}>{submitLabel}</button>
              <button className="kk-btn-quiet" onClick={onToggle}>Cancel</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function DelBtn({ onClick, label="Delete" }) {
  return <button className="kk-del" onClick={onClick} aria-label={label} title={label}><Ico name="trash" size={15}/></button>;
}

export function Lead({ e, t="blue", children, size=36 }) {
  const [fg,bg] = tone(t);
  return <span className="kk-lead" style={{color:fg,background:bg,width:size,height:size}}>{children || <Ico e={e} size={size*0.47}/>}</span>;
}

export function EmptyState({ e="📋", title, text, children }) {
  return (
    <div className="kk-empty">
      <span className="kk-empty-ico"><Ico e={e} size={24}/></span>
      <div className="kk-empty-t">{title}</div>
      {text && <div className="kk-empty-x">{text}</div>}
      {children}
    </div>
  );
}

export function GroupLabel({ e, children, count, t="navy" }) {
  const [fg] = tone(t);
  return (
    <div className="kk-glabel" style={{color:fg}}>
      {e && <Ico e={e} size={15}/>}<span><T>{children}</T></span>
      {count!=null && <span className="kk-count">{count}</span>}
    </div>
  );
}

export function TwoCol({ main, side }) {
  return <div className="kk-two"><div style={{minWidth:0}}>{main}</div><aside style={{minWidth:0}}>{side}</aside></div>;
}

export function Pills({ options, value, onChange }) {
  return (
    <div className="kk-pills" role="tablist">
      {options.map(([id,l]) => <button key={id} role="tab" aria-selected={value===id} className={value===id?"on":""} onClick={()=>onChange(id)}><T>{l}</T></button>)}
    </div>
  );
}
