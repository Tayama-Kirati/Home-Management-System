import { useState, useEffect, useRef } from "react";
import { P } from './constants/palette';
import { NAV_GROUPS } from './constants/navConfig';
import { SEED_USERS, SEED_CONNECTIONS, INITIAL_SHARED_DATA } from './utils/seedData';
import { loadState, saveState } from './utils/persist';
import { PasswordInput, Ico } from './components/ui';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import TodoPage from './pages/TodoPage';
import DashboardPage from './pages/DashboardPage';
import CalendarPage from './pages/CalendarPage';
import ChoresPage from './pages/ChoresPage';
import ContactsPage from './pages/ContactsPage';
import GroceryPage from './pages/GroceryPage';
import BillsPage from './pages/BillsPage';
import BudgetPage from './pages/BudgetPage';
import ReportPage from './pages/ReportPage';
import SavingsPage from './pages/SavingsPage';
import GasPage from './pages/GasPage';
import WaterPage from './pages/WaterPage';
import MaintenancePage from './pages/MaintenancePage';
import MedicinePage from './pages/MedicinePage';
import HospitalDocsPage from './pages/HospitalDocsPage';
import FamilyPage from './pages/FamilyPage';

const inputSt = {
  border:"1px solid #d9e4ef",borderRadius:10,padding:"10px 13px",fontSize:13,
  background:"#fbfdff",color:P.navy,outline:"none",width:"100%",boxSizing:"border-box",
};

export default function App() {
  const [authPage,setAuthPage]     = useState("landing");
  const [users,setUsers]           = useState(SEED_USERS);
  const [connections,setConnections] = useState(SEED_CONNECTIONS);
  const [currentUser,setCurrentUser] = useState(null);
  const [activePage,setActivePage] = useState("dashboard");
  const [openGroups,setOpenGroups] = useState({Home:true,Finance:true,Utilities:true,Health:true,Family:true});
  const [showAbout,setShowAbout]   = useState(false);
  const [showLogoutModal,setShowLogoutModal] = useState(false);
  const [showAccountModal,setShowAccountModal] = useState(false);
  const [accountForm,setAccountForm] = useState(null);
  const [accountErr,setAccountErr] = useState("");
  const [sharedData,setSharedData] = useState(INITIAL_SHARED_DATA);
  const [rail,setRail]             = useState(false);
  const [drawerOpen,setDrawerOpen] = useState(false);
  const [showCmd,setShowCmd]       = useState(false);
  const [hydrated,setHydrated]     = useState(false);

  useEffect(() => {
    const onKey = e => {
      if ((e.metaKey||e.ctrlKey) && e.key.toLowerCase()==="k") { e.preventDefault(); setShowCmd(v=>!v); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // ── Load any saved state from the browser (IndexedDB) on first mount ──
  useEffect(() => {
    let alive = true;
    loadState().then(s => {
      if (!alive) return;
      if (s) {
        if (s.users)        setUsers(s.users);
        if (s.connections)  setConnections(s.connections);
        if (s.sharedData)   setSharedData(s.sharedData);
        if (s.currentUser)  setCurrentUser(s.currentUser);
      }
      setHydrated(true);
    });
    return () => { alive = false; };
  }, []);

  // ── Auto-save to the browser whenever data changes (debounced) ──
  useEffect(() => {
    if (!hydrated) return;
    const t = setTimeout(() => {
      saveState({ users, connections, sharedData, currentUser });
    }, 400);
    return () => clearTimeout(t);
  }, [hydrated, users, connections, sharedData, currentUser]);

  const appTitle = sharedData?.appTitle || "KiratiKhim";

  const handleLogin  = u => setCurrentUser(u);
  const handleSignup = u => { setUsers(us=>[...us,u]); setCurrentUser(u); };

  const logout = () => setShowLogoutModal(true);
  const confirmLogout = () => {
    setCurrentUser(null); setAuthPage("landing"); setActivePage("dashboard");
    setShowLogoutModal(false);
  };

  const openAccount = () => {
    setAccountErr("");
    setAccountForm({ name:currentUser.name, avatar:currentUser.avatar, role:currentUser.role, appTitle, password:"", confirm:"" });
    setShowAccountModal(true);
  };

  const saveAccount = () => {
    if (!accountForm.name.trim()) { setAccountErr("Name is required."); return; }
    if (accountForm.password && accountForm.password !== accountForm.confirm) { setAccountErr("Passwords do not match."); return; }
    const av = accountForm.avatar.trim() || accountForm.name.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();
    const updated = {
      ...currentUser,
      name: accountForm.name.trim(),
      avatar: av,
      role: accountForm.role,
      ...(accountForm.password ? { password: accountForm.password } : {}),
    };
    setUsers(us => us.map(u => u.id===currentUser.id ? updated : u));
    setCurrentUser(updated);
    setSharedData(d => ({ ...d, appTitle: accountForm.appTitle?.trim() || "KiratiKhim" }));
    setShowAccountModal(false);
  };

  if (!hydrated) return <div style={{minHeight:"100vh",background:"#f5f8fc"}}/>;

  if (!currentUser) {
    if (authPage==="landing") return <LandingPage onGo={setAuthPage}/>;
    if (authPage==="login")   return <LoginPage users={users} onLogin={handleLogin} onGo={setAuthPage}/>;
    return <SignupPage onSignup={handleSignup} onGo={setAuthPage}/>;
  }

  const toggleGroup = label => setOpenGroups(g => ({ ...g, [label]:!g[label] }));
  const pageProps = { user:currentUser, users, sharedData, setSharedData, connections, setConnections };

  const renderPage = () => {
    const p = activePage;
    if (p==="dashboard")   return <DashboardPage {...pageProps} onGo={id=>setActivePage(id)}/>;
    if (p==="todo")        return <TodoPage {...pageProps}/>;
    if (p==="calendar")    return <CalendarPage {...pageProps}/>;
    if (p==="chores")      return <ChoresPage {...pageProps}/>;
    if (p==="contacts")    return <ContactsPage {...pageProps}/>;
    if (p==="grocery")     return <GroceryPage {...pageProps}/>;
    if (p==="bills")       return <BillsPage {...pageProps}/>;
    if (p==="budget")      return <BudgetPage {...pageProps}/>;
    if (p==="report")      return <ReportPage sharedData={sharedData}/>;
    if (p==="savings")     return <SavingsPage {...pageProps}/>;
    if (p==="gas")         return <GasPage {...pageProps}/>;
    if (p==="water")       return <WaterPage {...pageProps}/>;
    if (p==="maintenance") return <MaintenancePage {...pageProps}/>;
    if (p==="medicine")    return <MedicinePage {...pageProps}/>;
    if (p==="hospital")    return <HospitalDocsPage {...pageProps}/>;
    if (p==="family")      return <FamilyPage {...pageProps}/>;
    return <div>Page not found</div>;
  };

  const findItem = id => {
    for (const g of NAV_GROUPS) { const it = g.items.find(i=>i.id===id); if (it) return { group:g.label, ...it }; }
    return null;
  };
  const current = findItem(activePage);
  const go = id => { setActivePage(id); setDrawerOpen(false); };
  const todayLabel = new Date().toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric",year:"numeric"});

  return (
    <div className="kk-shell">

      {/* ── Sidebar ── */}
      <aside className={`kk-side${rail?" is-rail":""}${drawerOpen?" open":""}`} aria-label="Main navigation">
        <div className="kk-brand" onClick={()=>go("dashboard")} title={appTitle}>
          <span className="kk-brand-mark"><Ico e="🏠" size={18}/></span>
          {!rail && <span style={{overflow:"hidden",textOverflow:"ellipsis"}}>{appTitle}</span>}
        </div>

        <button className="kk-jump" onClick={()=>setShowCmd(true)} title="Jump to a page (Ctrl/⌘ + K)">
          <Ico e="🔍" size={15}/> <span>Jump to…</span><kbd>⌘K</kbd>
        </button>

        <nav className="kk-nav">
          {NAV_GROUPS.map(group=>(
            <div key={group.label}>
              <button className={`kk-group-h${openGroups[group.label]||rail?"":" closed"}`} onClick={()=>toggleGroup(group.label)} aria-expanded={!!openGroups[group.label]}>
                <span>{group.label}</span>
                <span className="chev"><Ico name="chevron" size={13}/></span>
              </button>
              {(openGroups[group.label]||rail) && group.items.map(item=>(
                <button key={item.id} className={`kk-item${activePage===item.id?" active":""}`} onClick={()=>go(item.id)} title={rail?item.label:undefined} aria-current={activePage===item.id?"page":undefined}>
                  <span className="ico"><Ico e={item.icon} size={16}/></span>
                  <span className="lbl">{item.label}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>

        <button className="kk-rail-toggle" onClick={()=>setRail(r=>!r)} title={rail?"Expand sidebar":"Collapse sidebar"}>
          {rail ? <Ico name="railOpen" size={16}/> : <><Ico name="railClose" size={15}/> Collapse</>}
        </button>

        <div className="kk-user">
          <div className="kk-avatar" onClick={openAccount} title="Account settings">{currentUser.avatar}</div>
          <div className="kk-user-meta">
            <div className="kk-user-name">{currentUser.name}</div>
            <div className="kk-user-role">{currentUser.role}</div>
          </div>
          <button className="kk-icon-btn" onClick={openAccount} title="Account settings" aria-label="Account settings"><Ico e="⚙" size={14}/></button>
          <button className="kk-icon-btn" onClick={logout} title="Logout" aria-label="Logout"><Ico name="logout" size={14}/></button>
        </div>
      </aside>
      {drawerOpen && <div className="kk-overlay" onClick={()=>setDrawerOpen(false)}/>}

      {/* ── Main column ── */}
      <div className="kk-main">
        <header className="kk-top">
          <button className="kk-burger" onClick={()=>setDrawerOpen(true)} aria-label="Open menu"><Ico e="☰" size={18}/></button>
          <div className="kk-crumbs">
            <span className="kk-hide-sm">{current?.group}</span>
            <span className="sep kk-hide-sm">›</span>
            <b style={{display:"inline-flex",alignItems:"center",gap:6}}><Ico e={current?.icon} size={15}/> {current?.label}</b>
          </div>
          <div className="kk-top-actions">
            <span className="kk-date"><Ico e="📆" size={13}/> {todayLabel}</span>
            <button className="kk-ghost kk-hide-sm" onClick={()=>go("dashboard")}>Home</button>
            <button className="kk-ghost" onClick={()=>setShowAbout(true)}>About</button>
            <button className="kk-ghost" onClick={()=>setShowCmd(true)} aria-label="Jump to page" title="Jump to (Ctrl/⌘ + K)"><Ico e="🔍" size={16}/></button>
          </div>
        </header>

        <div className="kk-scroll">
          <main className="kk-page" key={activePage}>
            {renderPage()}
          </main>
        </div>
      </div>

      {showCmd && <CommandPalette onClose={()=>setShowCmd(false)} onPick={id=>{go(id);setShowCmd(false);}}/>}

      {/* ── About Modal ── */}
      {showAbout&&(
        <Modal onClose={()=>setShowAbout(false)}>
          <div style={{display:"flex",justifyContent:"center",marginBottom:12}}><span className="kk-ph-ico"><Ico e="🏠" size={22}/></span></div>
          <h2 style={{fontFamily:"Georgia,serif",color:P.navy,fontSize:22,textAlign:"center",marginBottom:16}}>About {appTitle}</h2>
          <p style={{fontSize:13.5,color:P.muted,lineHeight:1.8,marginBottom:12}}>
            {appTitle} is a family home management app built for Nepali households. It brings all household tasks under one roof — bills, chores, groceries, medicines, savings, and more.
          </p>
          <p style={{fontSize:13.5,color:P.muted,lineHeight:1.8,marginBottom:20}}>
            Every family member has their own account and sees the same shared data. All amounts are in <strong style={{color:P.navy}}>NPR</strong>. The app works offline in your browser — no subscription needed.
          </p>
          <button onClick={()=>setShowAbout(false)} style={{background:P.blue,color:"#fff",border:"none",borderRadius:10,padding:"11px 28px",fontWeight:700,fontSize:13,cursor:"pointer",width:"100%"}}>
            Close
          </button>
        </Modal>
      )}

      {/* ── Logout Confirmation ── */}
      {showLogoutModal&&(
        <Modal onClose={()=>setShowLogoutModal(false)} maxWidth={360}>
          <div style={{textAlign:"center"}}>
            <div style={{display:"flex",justifyContent:"center",marginBottom:14}}><span className="kk-empty-ico" style={{margin:0,color:P.danger,background:"#fdecea"}}><Ico name="logout" size={24}/></span></div>
            <h2 style={{fontFamily:"Georgia,serif",color:P.navy,fontSize:20,marginBottom:10}}>Log Out?</h2>
            <p style={{fontSize:13.5,color:P.muted,marginBottom:26,lineHeight:1.6}}>
              Are you sure you want to log out of <strong style={{color:P.navy}}>{appTitle}</strong>?
            </p>
            <div style={{display:"flex",gap:12}}>
              <button onClick={()=>setShowLogoutModal(false)} style={{flex:1,background:P.skyBg,color:P.navy,border:`1px solid ${P.lightBlue}`,borderRadius:9,padding:"11px",fontWeight:600,fontSize:13,cursor:"pointer"}}>
                Stay
              </button>
              <button onClick={confirmLogout} style={{flex:1,background:"#c0392b",color:"#fff",border:"none",borderRadius:9,padding:"11px",fontWeight:700,fontSize:13,cursor:"pointer"}}>
                Yes, Log Out
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* ── Account Modal ── */}
      {showAccountModal&&accountForm&&(
        <Modal onClose={()=>setShowAccountModal(false)} maxWidth={460}>
          <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:22}}>
            <div style={{
              width:54,height:54,borderRadius:"50%",flexShrink:0,
              background:"linear-gradient(135deg,#2563a8,#7c3aed)",
              color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",
              fontWeight:700,fontSize:18,border:"3px solid #b8d4f0",
            }}>
              {accountForm.avatar||currentUser.avatar}
            </div>
            <div>
              <h2 style={{fontFamily:"Georgia,serif",color:P.navy,fontSize:20,margin:0}}>My Account</h2>
              <div style={{fontSize:12,color:P.muted,marginTop:2}}>{currentUser.email}</div>
            </div>
          </div>

          <FieldLabel>App Name</FieldLabel>
          <input style={{...inputSt,marginBottom:4}} placeholder="KiratiKhim" value={accountForm.appTitle||""} onChange={e=>setAccountForm(f=>({...f,appTitle:e.target.value}))}/>
          <div style={{fontSize:10,color:P.muted,marginBottom:14}}>Changes the title shown in the navbar.</div>

          <div style={{borderTop:`1px solid ${P.lightBlue}`,marginBottom:14}}/>

          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
            <div>
              <FieldLabel>Full Name</FieldLabel>
              <input style={inputSt} value={accountForm.name}
                onChange={e=>{
                  const n=e.target.value;
                  setAccountForm(f=>({...f,name:n,avatar:n.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase()||f.avatar}));
                }}/>
            </div>
            <div>
              <FieldLabel>Avatar (2 letters)</FieldLabel>
              <input style={inputSt} maxLength={2} value={accountForm.avatar}
                onChange={e=>setAccountForm(f=>({...f,avatar:e.target.value.toUpperCase()}))}/>
            </div>
          </div>

          <div style={{marginBottom:14}}>
            <FieldLabel>Role</FieldLabel>
            <select style={inputSt} value={accountForm.role} onChange={e=>setAccountForm(f=>({...f,role:e.target.value}))}>
              <option>Parent</option><option>Child</option><option>Other</option>
            </select>
          </div>

          <div style={{borderTop:`1px solid ${P.lightBlue}`,marginBottom:14}}/>
          <div style={{fontSize:12,color:P.muted,marginBottom:10,fontWeight:600}}>Change Password (leave blank to keep current)</div>

          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:6}}>
            <div>
              <FieldLabel>New Password</FieldLabel>
              <PasswordInput style={inputSt} placeholder="New password" value={accountForm.password} onChange={e=>setAccountForm(f=>({...f,password:e.target.value}))}/>
            </div>
            <div>
              <FieldLabel>Confirm Password</FieldLabel>
              <PasswordInput style={inputSt} placeholder="Repeat" value={accountForm.confirm} onChange={e=>setAccountForm(f=>({...f,confirm:e.target.value}))}/>
            </div>
          </div>

          {accountErr&&<div style={{fontSize:11,color:P.danger,marginBottom:10}}>{accountErr}</div>}

          <div style={{display:"flex",gap:10,marginTop:14}}>
            <button onClick={()=>setShowAccountModal(false)} style={{flex:1,background:P.skyBg,color:P.navy,border:`1px solid ${P.lightBlue}`,borderRadius:9,padding:"10px",fontWeight:600,fontSize:13,cursor:"pointer"}}>
              Cancel
            </button>
            <button onClick={saveAccount} style={{flex:1,background:"linear-gradient(90deg,#2563a8,#7c3aed)",color:"#fff",border:"none",borderRadius:9,padding:"10px",fontWeight:700,fontSize:13,cursor:"pointer"}}>
              Save Changes
            </button>
          </div>

          <div style={{borderTop:`1px solid ${P.lightBlue}`,marginTop:16,paddingTop:14}}>
            <button onClick={()=>{setShowAccountModal(false);logout();}} style={{width:"100%",background:"#fff5f5",color:P.danger,border:`1px solid #f0a0a0`,borderRadius:9,padding:"10px",fontWeight:700,fontSize:13,cursor:"pointer"}}>
              Log Out
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Modal({children, onClose, maxWidth=500}) {
  useEffect(() => {
    const onKey = e => { if (e.key==="Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="kk-modal-back" onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
      <div className="kk-modal" role="dialog" aria-modal="true" style={{maxWidth}}>
        <button className="kk-modal-x" onClick={onClose} aria-label="Close"><Ico name="close" size={16}/></button>
        {children}
      </div>
    </div>
  );
}

function CommandPalette({onClose, onPick}) {
  const [q,setQ] = useState("");
  const [sel,setSel] = useState(0);
  const inputRef = useRef(null);
  useEffect(() => { inputRef.current?.focus(); }, []);
  const all = NAV_GROUPS.flatMap(g => g.items.map(i => ({...i, group:g.label})));
  const list = all.filter(i => (i.label+" "+i.group+" "+i.id).toLowerCase().includes(q.trim().toLowerCase()));
  const onKey = e => {
    if (e.key==="Escape") onClose();
    else if (e.key==="ArrowDown") { e.preventDefault(); setSel(s=>Math.min(s+1,list.length-1)); }
    else if (e.key==="ArrowUp") { e.preventDefault(); setSel(s=>Math.max(s-1,0)); }
    else if (e.key==="Enter" && list[sel]) onPick(list[sel].id);
  };
  return (
    <div className="kk-cmd-back" onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
      <div className="kk-cmd" role="dialog" aria-modal="true" aria-label="Jump to page">
        <input ref={inputRef} placeholder="Jump to… (bills, chores, medicine)" value={q}
          onChange={e=>{setQ(e.target.value);setSel(0);}} onKeyDown={onKey}/>
        <div className="kk-cmd-list">
          {list.length===0 && <div className="kk-cmd-empty">No page matches “{q}”.</div>}
          {list.map((i,idx)=>(
            <button key={i.id} className={`kk-cmd-item${idx===sel?" sel":""}`} onMouseEnter={()=>setSel(idx)} onClick={()=>onPick(i.id)}>
              <span className="ico"><Ico e={i.icon} size={16}/></span>{i.label}<small>{i.group}</small>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function FieldLabel({children}) {
  return <label style={{fontSize:11.5,fontWeight:600,color:P.muted,display:"block",marginBottom:5,letterSpacing:"0.2px"}}>{children}</label>;
}
