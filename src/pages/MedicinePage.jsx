import { useState } from "react";
import { P } from '../constants/palette';
import { inp, btn } from '../constants/styles';
import { today, fmt, genId } from '../utils/helpers';
import { FL, G2, Badge, PageHeader, Stats, Stat, Panel, GroupLabel, EmptyState, DelBtn, AddForm, Lead, Ico, Pills } from '../components/ui';
import PhotoStore from '../components/ui/PhotoStore';

export default function MedicinePage({user,users,sharedData,setSharedData,connections}) {
  const meds = sharedData.medicines||[];
  const setMeds = fn => setSharedData(d=>({...d,medicines:typeof fn==="function"?fn(d.medicines||[]):fn}));
  const [form,setForm]=useState({name:"",dosage:"",frequency:"Daily",assignedTo:user.id,startDate:today(),endDate:"",notes:"",stock:""});

  const records = sharedData.medicalRecords||[];
  const setRecords = fn => setSharedData(d=>({...d,medicalRecords:typeof fn==="function"?fn(d.medicalRecords||[]):fn}));
  const recTypes = ["Checkup","Prescription","Lab Report","X-Ray / Scan","Vaccination","Other"];
  const [recForm,setRecForm]=useState({title:"",type:"Checkup",doctor:"",hospital:"",date:today(),notes:"",assignedTo:user.id,photos:[]});
  const [showRecForm,setShowRecForm]=useState(false);

  const addRecord=()=>{
    if(!recForm.title&&!recForm.doctor)return;
    setRecords(r=>[...r,{id:genId(),...recForm,addedBy:user.name}]);
    setRecForm({title:"",type:"Checkup",doctor:"",hospital:"",date:today(),notes:"",assignedTo:user.id,photos:[]});
    setShowRecForm(false);
  };
  const removeRecord=id=>setRecords(r=>r.filter(x=>x.id!==id));

  const myConns=connections.filter(c=>(c.from===user.id||c.to===user.id)&&c.status==="accepted");
  const familyIds=[user.id,...myConns.map(c=>c.from===user.id?c.to:c.from)];
  const familyUsers=familyIds.map(id=>users.find(u=>u.id===id)).filter(Boolean);

  const addMed=()=>{
    if(!form.name)return;
    setMeds(m=>[...m,{id:genId(),...form,stock:parseInt(form.stock)||0,taken:[],addedBy:user.name}]);
    setForm({name:"",dosage:"",frequency:"Daily",assignedTo:user.id,startDate:today(),endDate:"",notes:"",stock:""});
  };
  const markTaken=(id)=>{
    setMeds(m=>m.map(x=>x.id===id?{...x,taken:[...(x.taken||[]),{date:today(),time:new Date().toLocaleTimeString(),by:user.name}],stock:Math.max(0,(x.stock||0)-1)}:x));
  };
  const remove=id=>setMeds(m=>m.filter(x=>x.id!==id));
  const freqC={Daily:P.blue,Weekly:P.success,"Twice daily":P.amber,"As needed":P.muted};
  const takenToday=id=>meds.find(m=>m.id===id)?.taken?.some(t=>t.date===today())||false;

  const [open,setOpen]=useState(meds.length===0);
  const [who,setWho]=useState("all");
  const dueToday=meds.filter(m=>!takenToday(m.id)&&m.frequency!=="As needed");
  const lowCount=meds.filter(m=>(m.stock||0)<=5).length;
  const shownUsers=familyUsers.filter(u=>who==="all"||u.id===who);

  return (
    <div>
      <PageHeader e="💊" title="Medicine Tracker" subtitle="Daily doses, stock levels and medical records for every family member."/>
      <Stats cols={3}>
        <Stat e="⏰" label="Still to take today" value={dueToday.length} t={dueToday.length?"amber":"green"}/>
        <Stat e="✅" label="Taken today" value={meds.filter(m=>takenToday(m.id)).length} t="green"/>
        <Stat e="⚠️" label="Low stock" value={lowCount} t={lowCount?"red":"muted"} hint="5 or fewer left"/>
      </Stats>

      <AddForm title="Add Medicine" hint="Name, dose, who it's for" open={open} onToggle={()=>setOpen(o=>!o)} onSubmit={addMed} submitLabel="Add Medicine">
        <G2>
          <div><FL>Medicine Name</FL><input style={inp} placeholder="Paracetamol…" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></div>
          <div><FL>Dosage</FL><input style={inp} placeholder="500mg…" value={form.dosage} onChange={e=>setForm(f=>({...f,dosage:e.target.value}))}/></div>
          <div><FL>Frequency</FL><select style={inp} value={form.frequency} onChange={e=>setForm(f=>({...f,frequency:e.target.value}))}><option>Daily</option><option>Twice daily</option><option>Weekly</option><option>As needed</option></select></div>
          <div><FL>For</FL><select style={inp} value={form.assignedTo} onChange={e=>setForm(f=>({...f,assignedTo:e.target.value}))}>{familyUsers.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
          <div><FL>Start Date</FL><input type="date" style={inp} value={form.startDate} onChange={e=>setForm(f=>({...f,startDate:e.target.value}))}/></div>
          <div><FL>End Date (optional)</FL><input type="date" style={inp} value={form.endDate} onChange={e=>setForm(f=>({...f,endDate:e.target.value}))}/></div>
          <div><FL>Stock (tablets)</FL><input type="number" style={inp} placeholder="30" value={form.stock} onChange={e=>setForm(f=>({...f,stock:e.target.value}))}/></div>
          <div><FL>Notes</FL><input style={inp} placeholder="After food…" value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))}/></div>
        </G2>
      </AddForm>

      {familyUsers.length>1 && <div style={{marginBottom:6}}><Pills value={who} onChange={setWho} options={[["all","Everyone"],...familyUsers.map(u=>[u.id,u.name.split(" ")[0]])]}/></div>}
      {meds.length===0 && <EmptyState e="💊" title="No medicines yet" text="Add a medicine to get daily dose tracking and low-stock warnings."/>}

      {shownUsers.map(u=>{
        const uMeds=meds.filter(m=>m.assignedTo===u.id);
        if(!uMeds.length)return null;
        return <div key={u.id}>
          <GroupLabel e="👤" count={uMeds.length}>{u.name}</GroupLabel>
          <div className="kk-card-grid">
          {uMeds.map(m=>{
            const taken=takenToday(m.id);
            const lowStock=(m.stock||0)<=5;
            return <Panel key={m.id} style={{margin:0,borderColor:lowStock?"#f3c9c4":taken?"#bfe3cf":P.line,background:lowStock?"#fffafa":P.white}}>
              <div style={{display:"flex",alignItems:"flex-start",gap:12}}>
                <Lead e="💊" t={taken?"green":lowStock?"red":"purple"}/>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontWeight:800,color:P.navy,fontSize:15}}>{m.name}</div>
                  <div style={{fontSize:12,color:P.muted,marginTop:2}}>{m.dosage} · {m.frequency} · Stock: <b style={{color:lowStock?P.danger:P.success}}>{m.stock||0} left</b></div>
                  {m.notes&&<div style={{fontSize:12,color:P.muted}}>{m.notes}</div>}
                </div>
                <DelBtn onClick={()=>remove(m.id)} label="Delete medicine"/>
              </div>
              {lowStock&&<div className="kk-alert red" style={{margin:"10px 0 0",padding:"7px 10px",fontSize:12}}><Ico e="⚠️" size={14}/> Low stock! Refill soon.</div>}
              <div style={{display:"flex",alignItems:"center",gap:8,marginTop:12}}>
                <Badge label={m.frequency} color={freqC[m.frequency]||P.muted} bg={P.skyBg}/>
                <span style={{marginLeft:"auto"}}/>
                {taken?<Badge label="✓ Taken today" color={P.success} bg="#e2f5eb"/>
                :<button style={{...btn,padding:"8px 14px",fontSize:12.5,background:P.success,boxShadow:"0 4px 12px rgba(26,122,74,.25)"}} onClick={()=>markTaken(m.id)}><Ico e="✓" size={14}/> Mark Taken</button>}
              </div>
              {(m.taken||[]).length>0&&<div style={{marginTop:8,fontSize:11.5,color:P.muted}}>Last taken: {m.taken[m.taken.length-1].date} at {m.taken[m.taken.length-1].time}</div>}
            </Panel>;
          })}
          </div>
        </div>;
      })}

      {/* ── Medical Records ── */}
      <div style={{marginTop:26}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
          <Lead e="🏥" t="purple"/>
          <h3 style={{color:P.navy,fontFamily:"Georgia,serif",fontSize:19,margin:0,flex:1}}>Medical Records</h3>
          <button style={showRecForm?{...btn,background:"#fff",color:P.muted,boxShadow:"none",border:`1px solid ${P.line}`}:btn} onClick={()=>setShowRecForm(v=>!v)}>
            {showRecForm?"Cancel":"+ Add Record"}
          </button>
        </div>

        {showRecForm&&(
          <Panel e="📝" title="New Medical Record" style={{borderColor:"#bcd3ea"}}>
            <G2>
              <div><FL>Title / Visit Reason</FL><input style={inp} placeholder="Annual checkup…" value={recForm.title} onChange={e=>setRecForm(f=>({...f,title:e.target.value}))}/></div>
              <div><FL>Record Type</FL><select style={inp} value={recForm.type} onChange={e=>setRecForm(f=>({...f,type:e.target.value}))}>{recTypes.map(t=><option key={t}>{t}</option>)}</select></div>
              <div><FL>Doctor Name</FL><input style={inp} placeholder="Dr. Poudel…" value={recForm.doctor} onChange={e=>setRecForm(f=>({...f,doctor:e.target.value}))}/></div>
              <div><FL>Hospital / Clinic</FL><input style={inp} placeholder="Bir Hospital…" value={recForm.hospital} onChange={e=>setRecForm(f=>({...f,hospital:e.target.value}))}/></div>
              <div><FL>Date</FL><input type="date" style={inp} value={recForm.date} onChange={e=>setRecForm(f=>({...f,date:e.target.value}))}/></div>
              <div><FL>For</FL><select style={inp} value={recForm.assignedTo} onChange={e=>setRecForm(f=>({...f,assignedTo:e.target.value}))}>{familyUsers.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
            </G2>
            <div style={{marginBottom:10}}><FL>Notes</FL><input style={inp} placeholder="Diagnosis, prescriptions, follow-up…" value={recForm.notes} onChange={e=>setRecForm(f=>({...f,notes:e.target.value}))}/></div>
            <PhotoStore photos={recForm.photos} onChange={photos=>setRecForm(f=>({...f,photos}))} title="📋 Reports & Scans"/>
            <button style={{...btn,marginTop:14}} onClick={addRecord}>Save Record</button>
          </Panel>
        )}

        {records.length===0&&!showRecForm&&(
          <EmptyState e="🏥" title="No medical records yet" text='Click "+ Add Record" to store reports, prescriptions, or visit notes.'/>
        )}

        {records.slice().sort((a,b)=>a.date>b.date?-1:1).map(r=>{
          const forUser=users.find(u=>u.id===r.assignedTo);
          return <Panel key={r.id}>
            <div style={{display:"flex",alignItems:"flex-start",gap:12}}>
              <Lead e="📋" t="blue"/>
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
                  <span style={{fontWeight:800,color:P.navy,fontSize:14.5}}>{r.title||r.type}</span>
                  <Badge label={r.type} color={P.blue} bg={P.skyBg}/>
                </div>
                <div className="kk-meta">
                  {r.doctor&&<span><Ico e="👨‍⚕️" size={13}/>{r.doctor}</span>}
                  {r.hospital&&<span><Ico e="🏥" size={13}/>{r.hospital}</span>}
                  <span><Ico e="📅" size={13}/>{fmt(r.date)}</span>
                  {forUser&&<span><Ico e="👤" size={13}/>{forUser.name}</span>}
                </div>
                {r.notes&&<div style={{fontSize:12.5,color:P.muted,marginTop:6}}>{r.notes}</div>}
              </div>
              <DelBtn onClick={()=>removeRecord(r.id)} label="Delete record"/>
            </div>
            {r.photos&&r.photos.length>0&&(
              <div style={{marginTop:12}}>
                <PhotoStore photos={r.photos} onChange={photos=>setRecords(rs=>rs.map(x=>x.id===r.id?{...x,photos}:x))} title="📋 Attached Reports"/>
              </div>
            )}
          </Panel>;
        })}
      </div>
    </div>
  );
}
