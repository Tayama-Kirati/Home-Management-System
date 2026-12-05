import { Ico } from "../ui/Icon";

// Brand panel shown beside the login / signup forms on wide screens.
export default function AuthArt({ title, text }) {
  return (
    <aside className="kk-auth-art">
      <div style={{ display:"flex", alignItems:"center", gap:10, color:"#7bc8f0", fontFamily:"Georgia,serif", fontWeight:900, fontSize:20 }}>
        <span className="kk-brand-mark"><Ico e="🏠" size={18}/></span> KiratiKhim
      </div>
      <div>
        <h2 style={{ fontFamily:"Georgia,serif", fontSize:"clamp(30px,3.4vw,42px)", lineHeight:1.15, marginBottom:16, fontWeight:700 }}>{title}</h2>
        <p style={{ color:"#d6e7f7", fontSize:15, lineHeight:1.7, maxWidth:420 }}>{text}</p>
        <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginTop:26, maxWidth:440 }}>
          {[["✅","Todo"],["🧹","Chores"],["💡","Bills"],["🛒","Grocery"],["💊","Medicine"],["⛽","Gas"],["💧","Water"],["🎯","Savings"]].map(([e,c])=>(
            <span key={c} style={{display:"inline-flex",alignItems:"center",gap:6, fontSize:12, background:"rgba(255,255,255,.1)", border:"1px solid rgba(255,255,255,.18)", borderRadius:999, padding:"5px 12px" }}><Ico e={e} size={13}/>{c}</span>
          ))}
        </div>
      </div>
      <div style={{ fontSize:12, color:"#b8d4f0" }}>Your family home, managed together.</div>
    </aside>
  );
}
