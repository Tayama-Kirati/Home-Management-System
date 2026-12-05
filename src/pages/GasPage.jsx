import { useState } from "react";
import { P, COLORS } from '../constants/palette';
import { inp, sucBtn } from '../constants/styles';
import { today, addDays, fmt, mk, genId } from '../utils/helpers';
import { FL, Row, RMain, G2, PageHeader, Stats, Stat, TwoCol, Panel, GroupLabel, EmptyState, DelBtn, AddForm, Lead, Ico } from '../components/ui';
import PhotoStore from '../components/ui/PhotoStore';
import { MiniBar, ProgressBar } from '../components/charts';

export default function GasPage({user,sharedData,setSharedData}) {
  const gasRecs=sharedData.gasRecs||[];
  const setGas=fn=>setSharedData(d=>({...d,gasRecs:typeof fn==="function"?fn(d.gasRecs||[]):fn}));
  const [form,setForm]=useState({start:today(),end:"",kg:"14.2",cost:"2200"});

  const completed=gasRecs.filter(r=>r.end);
  const avgDays=completed.length?Math.round(completed.reduce((s,r)=>(s+(new Date(r.end)-new Date(r.start))/86400000),0)/completed.length):30;
  const active=gasRecs.find(r=>!r.end);

  const add=()=>{
    if(!form.start)return;
    setGas(g=>[...g,{id:genId(),start:form.start,end:form.end||null,kg:parseFloat(form.kg)||14.2,cost:parseFloat(form.cost)||0,addedBy:user.name}]);
    setForm({start:today(),end:"",kg:"14.2",cost:"2200"});
  };
  const markDone=id=>setGas(g=>g.map(x=>x.id===id?{...x,end:today()}:x));
  const remove=id=>setGas(g=>g.filter(x=>x.id!==id));

  const monthMap={};
  gasRecs.filter(r=>r.end).forEach(r=>{const m=mk(r.end);monthMap[m]=(monthMap[m]||0)+r.cost;});
  const mKeys=Object.keys(monthMap).sort();

  const [open,setOpen]=useState(gasRecs.length===0);
  const estEmpty=active?addDays(active.start,avgDays):null;
  const daysToEmpty=active?Math.ceil((new Date(estEmpty)-new Date(today()))/86400000):null;
  const usedPct=active?Math.min(100,Math.max(0,Math.round((1-daysToEmpty/avgDays)*100))):0;
  const totalSpent=gasRecs.reduce((s,r)=>s+r.cost,0);

  return (
    <div>
      <PageHeader e="⛽" title="Gas Tracker" subtitle="Know when the cylinder will run out before it does."/>
      {active ? (
        <div className="kk-hero-card">
          <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:14}}>
            <Lead e="🔵" t="blue" size={42}/>
            <div style={{flex:1}}>
              <div style={{fontWeight:800,color:P.navy,fontSize:15}}>Cylinder Active</div>
              <div style={{fontSize:12.5,color:P.muted}}>Started: {fmt(active.start)} · Est. empty: <b style={{color:P.danger}}>{fmt(estEmpty)}</b> (~{avgDays}d avg)</div>
            </div>
            <button style={sucBtn} onClick={()=>markDone(active.id)}>Mark Empty</button>
          </div>
          <ProgressBar pct={usedPct} color={usedPct>80?P.danger:usedPct>60?P.amber:P.blue} height={10}/>
          <div style={{display:"flex",justifyContent:"space-between",fontSize:11.5,color:P.muted,marginTop:6}}>
            <span>{usedPct}% used (estimated)</span>
            <span style={{fontWeight:700,color:daysToEmpty<=5?P.danger:P.navy}}>{daysToEmpty>0?`~${daysToEmpty} days left`:"Likely empty now"}</span>
          </div>
        </div>
      ) : (
        <div className="kk-alert blue"><Ico e="ℹ" size={17}/> No cylinder in use. Add a record with no end date to start tracking one.</div>
      )}
      <Stats cols={3}>
        <Stat e="🕒" label="Avg. cylinder lasts" value={`${avgDays} days`} t="blue"/>
        <Stat e="✅" label="Cylinders used" value={completed.length} t="green"/>
        <Stat e="💰" label="Total spent" value={`NPR ${totalSpent.toLocaleString()}`} t="amber"/>
      </Stats>
      <TwoCol
        main={<>
          <AddForm title="Add Record" hint="New cylinder or past refill" open={open} onToggle={()=>setOpen(o=>!o)} onSubmit={add} submitLabel="Add">
            <G2>
              <div><FL>Start Date</FL><input type="date" style={inp} value={form.start} onChange={e=>setForm(f=>({...f,start:e.target.value}))}/></div>
              <div><FL>End Date (leave empty if in use)</FL><input type="date" style={inp} value={form.end} onChange={e=>setForm(f=>({...f,end:e.target.value}))}/></div>
              <div><FL>kg</FL><input type="number" style={inp} value={form.kg} onChange={e=>setForm(f=>({...f,kg:e.target.value}))}/></div>
              <div><FL>Cost (NPR)</FL><input type="number" style={inp} value={form.cost} onChange={e=>setForm(f=>({...f,cost:e.target.value}))}/></div>
            </G2>
          </AddForm>
          <GroupLabel e="📋" count={gasRecs.length}>History</GroupLabel>
          {gasRecs.length===0 && <EmptyState e="⛽" title="No gas records yet" text="Log your cylinders to learn how long one lasts in your home."/>}
          {gasRecs.slice().reverse().map(r=>(
            <Row key={r.id}>
              <Lead e={r.end?"✅":"🔵"} t={r.end?"green":"blue"}/>
              <RMain title={`${r.kg}kg — NPR ${r.cost.toLocaleString()}`} sub={`${fmt(r.start)} ${r.end?"→ "+fmt(r.end):"→ In use"} · ${r.addedBy||""}`}/>
              {!r.end&&<button style={sucBtn} onClick={()=>markDone(r.id)}>Done</button>}
              <DelBtn onClick={()=>remove(r.id)} label="Delete record"/>
            </Row>
          ))}
          <Panel style={{marginTop:16}}>
            <PhotoStore photos={sharedData.gasPhotos||[]} onChange={photos=>setSharedData(d=>({...d,gasPhotos:photos}))} title="📷 Gas Bills & Documents"/>
          </Panel>
        </>}
        side={mKeys.length>0&&<Panel e="📊" title="Monthly Gas Cost">
          {mKeys.map((m,i)=><MiniBar key={m} label={new Date(m+"-01").toLocaleDateString("en-US",{month:"short",year:"2-digit"})} value={monthMap[m]} max={Math.max(...mKeys.map(k=>monthMap[k]))} color={COLORS[i%COLORS.length]}/>)}
        </Panel>}
      />
    </div>
  );
}
