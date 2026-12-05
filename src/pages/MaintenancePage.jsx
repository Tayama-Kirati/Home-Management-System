import { useState } from "react";
import { P } from '../constants/palette';
import { inp, sucBtn } from '../constants/styles';
import { today, addDays, fmt, genId } from '../utils/helpers';
import { FL, G2, Badge, PageHeader, Stats, Stat, Panel, EmptyState, DelBtn, AddForm, Lead, Ico, T, tone } from '../components/ui';
import PhotoStore from '../components/ui/PhotoStore';
import { ProgressBar } from '../components/charts';

export default function MaintenancePage({user,sharedData,setSharedData}) {
  const maint=sharedData.maintenance||[];
  const setMaint=fn=>setSharedData(d=>({...d,maintenance:typeof fn==="function"?fn(d.maintenance||[]):fn}));
  const [form,setForm]=useState({name:"",category:"Appliance",intervalDays:90,lastDate:today(),notes:"",cost:""});

  const add=()=>{
    if(!form.name)return;
    setMaint(m=>[...m,{id:genId(),...form,intervalDays:parseInt(form.intervalDays)||90,cost:parseFloat(form.cost)||0,nextDate:addDays(form.lastDate,parseInt(form.intervalDays)||90),addedBy:user.name,history:[]}]);
    setForm({name:"",category:"Appliance",intervalDays:90,lastDate:today(),notes:"",cost:""});
  };
  const markDone=id=>{
    setMaint(m=>m.map(x=>x.id===id?{...x,lastDate:today(),nextDate:addDays(today(),x.intervalDays),history:[...(x.history||[]),{date:today(),by:user.name}]}:x));
  };
  const remove=id=>setMaint(m=>m.filter(x=>x.id!==id));

  const sorted=maint.slice().sort((a,b)=>a.nextDate>b.nextDate?1:-1);
  const overdue=maint.filter(m=>m.nextDate<today()).length;
  const soon=maint.filter(m=>m.nextDate>=today()&&m.nextDate<=addDays(today(),14)).length;

  const [open,setOpen]=useState(maint.length===0);
  const catTone={Appliance:"blue",Plumbing:"teal",Electrical:"amber",Pest:"green",HVAC:"purple",Other:"muted"};

  return (
    <div>
      <PageHeader e="🔧" title="Maintenance Scheduler" subtitle="Recurring home upkeep, so nothing gets forgotten."/>
      <Stats cols={3}>
        <Stat e="⚠️" label="Overdue" value={overdue} t="red"/>
        <Stat e="⏰" label="Due Soon" value={soon} t="amber" hint="within 14 days"/>
        <Stat e="🔧" label="Total" value={maint.length} t="blue"/>
      </Stats>
      <AddForm title="Add Task" hint="AC servicing, tank cleaning…" open={open} onToggle={()=>setOpen(o=>!o)} onSubmit={add} submitLabel="Add Task">
        <G2>
          <div><FL>Task Name</FL><input style={inp} placeholder="AC Servicing…" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></div>
          <div><FL>Category</FL><select style={inp} value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}><option>Appliance</option><option>Plumbing</option><option>Electrical</option><option>Pest</option><option>HVAC</option><option>Other</option></select></div>
          <div><FL>Interval (days)</FL><input type="number" style={inp} value={form.intervalDays} onChange={e=>setForm(f=>({...f,intervalDays:e.target.value}))}/></div>
          <div><FL>Last Done</FL><input type="date" style={inp} value={form.lastDate} onChange={e=>setForm(f=>({...f,lastDate:e.target.value}))}/></div>
          <div><FL>Est. Cost (NPR)</FL><input type="number" style={inp} value={form.cost} onChange={e=>setForm(f=>({...f,cost:e.target.value}))}/></div>
          <div><FL>Notes</FL><input style={inp} placeholder="Notes…" value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))}/></div>
        </G2>
      </AddForm>
      {maint.length===0 && <EmptyState e="🔧" title="No maintenance tasks yet" text="Add recurring jobs and we'll tell you when each one is due."/>}
      <div className="kk-card-grid">
      {sorted.map(m=>{
        const daysLeft=Math.ceil((new Date(m.nextDate)-new Date(today()))/86400000);
        const status=daysLeft<0?"overdue":daysLeft<=14?"soon":"ok";
        const statusColor={overdue:P.danger,soon:P.amber,ok:P.success};
        return <Panel key={m.id} style={{margin:0,borderColor:status==="overdue"?"#f3c9c4":status==="soon"?"#f3dfb8":P.line,background:status==="overdue"?"#fffafa":P.white}}>
          <div style={{display:"flex",alignItems:"flex-start",gap:12}}>
            <Lead e="🔧" t={catTone[m.category]||"muted"}/>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontWeight:800,color:P.navy,fontSize:14.5}}>{m.name}</div>
              <div style={{fontSize:12,color:P.muted,marginTop:2}}>{m.category} · Every {m.intervalDays} days{m.cost?` · NPR ${m.cost.toLocaleString()}`:""}</div>
            </div>
            <DelBtn onClick={()=>remove(m.id)} label="Delete task"/>
          </div>
          <div style={{fontSize:12.5,margin:"12px 0 6px",fontWeight:700,color:statusColor[status],display:"flex",alignItems:"center",gap:6}}>
            <T>{status==="overdue"?`⚠️ ${Math.abs(daysLeft)} days overdue`:status==="soon"?`⏰ Due in ${daysLeft} days`:`✅ Next: ${fmt(m.nextDate)}`}</T>
          </div>
          <ProgressBar pct={Math.min(100,Math.round((1-daysLeft/m.intervalDays)*100))} color={statusColor[status]} height={6}/>
          <div style={{fontSize:11.5,color:P.muted,marginTop:6}}>Last done: {fmt(m.lastDate)}</div>
          {m.notes&&<div style={{fontSize:12,color:P.muted,marginTop:4}}>{m.notes}</div>}
          <div style={{display:"flex",alignItems:"center",gap:8,marginTop:12}}>
            <Badge label={m.category} color={tone(catTone[m.category]||"muted")[0]} bg={P.skyBg}/>
            <button style={{...sucBtn,marginLeft:"auto"}} onClick={()=>markDone(m.id)}><Ico e="✓" size={14}/> Done</button>
          </div>
        </Panel>;
      })}
      </div>
      <Panel style={{marginTop:16}}>
        <PhotoStore photos={sharedData.maintenancePhotos||[]} onChange={photos=>setSharedData(d=>({...d,maintenancePhotos:photos}))} title="📷 Maintenance Receipts & Photos"/>
      </Panel>
    </div>
  );
}
