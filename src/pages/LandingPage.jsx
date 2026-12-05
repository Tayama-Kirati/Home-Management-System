import { useRef } from "react";
import { P } from '../constants/palette';
import { Ico } from '../components/ui/Icon';

const features = [
  { icon:"✅", title:"To-Do & Chores", desc:"Assign tasks and chores to family members, set priorities, and track completion together." },
  { icon:"📅", title:"Family Calendar", desc:"Keep everyone in sync with shared events, birthdays, medical appointments, and reminders." },
  { icon:"💡", title:"Bills & Budget", desc:"Track monthly bills, set budget limits per category, and get alerts before things go overdue." },
  { icon:"🛒", title:"Grocery Tracker", desc:"Log grocery spending by category and month. See where your food budget actually goes." },
  { icon:"⛽", title:"Gas & Utilities", desc:"Monitor gas cylinders, water tank levels, and estimate when you'll need a refill." },
  { icon:"💊", title:"Medicine Tracker", desc:"Track medications for each family member, stock levels, and daily dose reminders." },
  { icon:"🔧", title:"Maintenance", desc:"Schedule recurring home maintenance tasks and get warned when something is overdue." },
  { icon:"🎯", title:"Savings Goals", desc:"Set family savings goals, track contributions, and celebrate when you hit your target." },
  { icon:"👨‍👩‍👧", title:"Family Sharing", desc:"Connect with family members. Everyone sees the same data — no more missed bills or forgotten chores." },
];

const preview = [
  { icon:"💡", t:"Electricity bill", s:"Due in 4 days · NPR 1,850", pill:["Pending","#c47d10","#fef3e2"] },
  { icon:"🧹", t:"Sweep the courtyard", s:"Assigned to Riya", pill:["Today","#2563a8","#e6f0fa"] },
  { icon:"💊", t:"Ama's evening dose", s:"8:00 PM · 12 left", pill:["Reminder","#7c3aed","#f1eafe"] },
  { icon:"⛽", t:"Gas cylinder", s:"~9 days remaining", pill:["OK","#1a7a4a","#e2f5eb"] },
];

export default function LandingPage({ onGo }) {
  const aboutRef = useRef(null);
  const featuresRef = useRef(null);

  const scrollTo = (ref) => ref.current?.scrollIntoView({ behavior: "smooth" });
  const toTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <div style={{ fontFamily: "'Segoe UI',system-ui,sans-serif", background: P.white, minHeight: "100vh" }}>

      {/* ── Navbar ── */}
      <nav className="kk-pub-nav">
        <div style={{ color: "#7bc8f0", fontWeight: 900, fontSize: 20, fontFamily: "Georgia,serif", marginRight: "auto", cursor: "pointer", display:"flex", alignItems:"center", gap:10 }}
          onClick={toTop}>
          <span className="kk-brand-mark" style={{width:34,height:34}}><Ico e="🏠" size={17}/></span> KiratiKhim
        </div>
        <div className="kk-pub-links">
          <button className="kk-pub-link" onClick={toTop}>Home</button>
          <button className="kk-pub-link" onClick={() => scrollTo(featuresRef)}>Features</button>
          <button className="kk-pub-link" onClick={() => scrollTo(aboutRef)}>About</button>
          <button className="kk-btn-outline" style={{ marginLeft: 8 }} onClick={() => onGo("login")}>Log In</button>
          <button className="kk-btn-solid" style={{ marginLeft: 6 }} onClick={() => onGo("signup")}>Sign Up</button>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="kk-hero">
        <div className="kk-hero-grid">
          <div>
            <div className="kk-eyebrow"><Ico e="🏠" size={13}/> KiratiKhim · Family Home Manager</div>
            <h1>Your Family, <em>Organised.</em></h1>
            <p className="lead">
              KiratiKhim brings every corner of your household under one roof — bills, chores, groceries, medicines, savings, and more. Built for Nepali families.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <button className="kk-btn-white" style={{display:"inline-flex",alignItems:"center",justifyContent:"center",gap:8}} onClick={() => onGo("signup")}>Get Started Free <Ico name="arrowRight" size={16}/></button>
              <button className="kk-btn-glass" onClick={() => scrollTo(featuresRef)}>See Features</button>
            </div>
            <div className="kk-stats">
              {[["15+","Features"],["Free","To Use"],[<Ico key="m" name="mountain" size={26}/>,"Made for Nepal"]].map(([n,l])=>(
                <div key={l}><div className="n">{n}</div><div className="l">{l}</div></div>
              ))}
            </div>
          </div>

          <div className="kk-preview" aria-hidden="true">
            <div className="kk-preview-bar"><i/><i/><i/></div>
            <div style={{ display:"flex", alignItems:"baseline", justifyContent:"space-between", marginBottom:12 }}>
              <div style={{ fontFamily:"Georgia,serif", fontSize:20, color:P.navy, fontWeight:700 }}>Today at home</div>
              <div style={{ fontSize:11, color:P.muted }}>Shared with 3 members</div>
            </div>
            {preview.map(r=>(
              <div key={r.t} className="kk-prev-row">
                <span className="ico"><Ico e={r.icon} size={16}/></span>
                <div><div className="t">{r.t}</div><div className="s">{r.s}</div></div>
                <span className="kk-pill" style={{ color:r.pill[1], background:r.pill[2] }}>{r.pill[0]}</span>
              </div>
            ))}
            <div style={{ display:"flex", gap:8, marginTop:12 }}>
              {[["AS","#2563a8"],["PS","#7c3aed"],["RS","#1a7a4a"]].map(([a,c])=>(
                <div key={a} style={{ width:30, height:30, borderRadius:"50%", background:c, color:"#fff", fontSize:11, fontWeight:700, display:"grid", placeItems:"center", border:"2px solid #fff", marginLeft:a==="AS"?0:-12 }}>{a}</div>
              ))}
              <div style={{ marginLeft:"auto", alignSelf:"center", fontSize:11.5, color:P.muted }}>All amounts in <b style={{ color:P.navy }}>NPR</b></div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section ref={featuresRef} className="kk-section" style={{ background: "#f3f6fa" }}>
        <div className="kk-wrap">
          <div style={{ maxWidth: 620 }}>
            <div className="kk-kicker">Features</div>
            <h2 className="kk-h2">Everything your household needs</h2>
            <p className="kk-sub">One app instead of a dozen spreadsheets, reminders, and sticky notes.</p>
          </div>
          <div className="kk-features">
            {features.map(f => (
              <div key={f.title} className="kk-feature">
                <div className="ico"><Ico e={f.icon} size={22}/></div>
                <div className="t">{f.title}</div>
                <div className="d">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── About ── */}
      <section ref={aboutRef} className="kk-section" style={{ background: P.white }}>
        <div className="kk-wrap kk-about">
          <div>
            <div className="kk-kicker">About</div>
            <h2 className="kk-h2" style={{ marginBottom: 22 }}>About KiratiKhim</h2>
            <p>
              KiratiKhim was built for families who want to stay organised without juggling multiple apps. Managing a household means tracking dozens of things at once — when is the electricity bill due? Who hasn't taken their medicine today? Is the gas cylinder about to run out?
            </p>
            <p>
              With KiratiKhim, every family member can log in and see the same shared data. Parents can assign chores to children, track the monthly budget, and keep medical records in one place. Children can mark tasks done and see upcoming events.
            </p>
            <p>
              Amounts are shown in <strong style={{ color: P.navy }}>Nepali Rupees (NPR)</strong>, dates follow local conventions, and the app works fully offline in your browser. No subscription needed — just create an account and start managing your home smarter.
            </p>
          </div>

          <div className="kk-cta">
            <h3>Ready to get organised?</h3>
            <p>
              Try the demo accounts — aarav@family.com / priya@family.com / riya@family.com — all with password <strong>1234</strong>.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <button className="kk-btn-white" style={{ width: "100%", padding: "12px" , fontSize: 14 }} onClick={() => onGo("signup")}>Create Account</button>
              <button className="kk-btn-glass" style={{ width: "100%", padding: "12px", fontSize: 14 }} onClick={() => onGo("login")}>Log In</button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="kk-footer">
        <div style={{ color: "#7bc8f0", fontFamily: "Georgia,serif", fontWeight: 700, fontSize: 18, marginBottom: 6, display:"inline-flex", alignItems:"center", gap:8 }}><Ico e="🏠" size={18}/> KiratiKhim</div>
        <div style={{ color: "#6b8aa8", fontSize: 12.5 }}>Your family home, managed together.</div>
      </footer>

    </div>
  );
}
