import { useState } from "react";
import { P } from '../constants/palette';
import { inp } from '../constants/styles';
import { today, fmt, genId } from '../utils/helpers';
import { FL, Row, RMain, G2, Badge, PageHeader, Panel, GroupLabel, EmptyState, DelBtn, AddForm, Lead, Ico } from '../components/ui';
import PhotoStore from '../components/ui/PhotoStore';
import { PieChart } from '../components/charts';

export default function WaterPage({user,sharedData,setSharedData}) {
  const logs=sharedData.waterLogs||[];
  const setLogs=fn=>setSharedData(d=>({...d,waterLogs:typeof fn==="function"?fn(d.waterLogs||[]):fn}));
  const [form,setForm]=useState({date:today(),level:"Full",liters:"",notes:"",cost:""});
  const [tankSize,setTankSize]=useState(sharedData.tankSize||1000);

  const add=()=>{
    setLogs(l=>[...l,{id:genId(),...form,liters:parseFloat(form.liters)||0,cost:parseFloat(form.cost)||0,loggedBy:user.name}]);
    setSharedData(d=>({...d,tankSize}));
    setForm({date:today(),level:"Full",liters:"",notes:"",cost:""});
  };
  const remove=id=>setLogs(l=>l.filter(x=>x.id!==id));
  const last=logs.slice().sort((a,b)=>a.date>b.date?-1:1)[0];
  const avgDailyUse=logs.length>1?Math.round(logs.filter(l=>l.liters).reduce((s,l)=>s+l.liters,0)/logs.filter(l=>l.liters).length):0;
  const levelPct={Full:100,75:75,Half:50,25:25,Low:10,Empty:0};
  const lastPct=last?levelPct[last.level]??50:100;
  const daysLeft=avgDailyUse>0?Math.round(tankSize*lastPct/100/avgDailyUse):null;
  const pieData=[{label:"Used",value:100-lastPct,color:P.blue},{label:"Remaining",value:lastPct,color:P.lightBlue}].filter(d=>d.value>0);

  const [open,setOpen]=useState(logs.length===0);
  const levels=[["Full",100],["75",75],["Half",50],["25",25],["Low",10],["Empty",0]];

  return (
    <div>
      <PageHeader e="💧" title="Water Tracker" subtitle="Log the tank level and get warned before it runs dry."/>
      {last&&last.level==="Low"&&<div className="kk-alert red"><Ico e="⚠️" size={18}/> Tank level is LOW! Arrange water refill soon.</div>}
      <div className="kk-hero-card" style={{display:"flex",gap:22,alignItems:"center",flexWrap:"wrap"}}>
        <div className="kk-tank" aria-label={`Tank ${lastPct}% full`}>
          <div className="kk-tank-fill" style={{height:`${lastPct}%`,background:lastPct<=25?"linear-gradient(180deg,#f19a8f,#c0392b)":"linear-gradient(180deg,#7bc8f0,#2563a8)"}}/>
          <span>{lastPct}%</span>
        </div>
        <div style={{flex:1,minWidth:220}}>
          <div style={{fontWeight:800,color:P.navy,fontSize:16,marginBottom:2}}>{lastPct}% Full</div>
          <div style={{fontSize:12.5,color:P.muted,marginBottom:12}}>{last?`Last logged ${fmt(last.date)} by ${last.loggedBy}`:"No readings yet"}</div>
          <div style={{display:"flex",gap:18,flexWrap:"wrap"}}>
            <div>
              <FL>Tank Size</FL>
              <div style={{display:"flex",gap:6,alignItems:"center"}}>
                <input type="number" style={{...inp,width:100}} value={tankSize} onChange={e=>setTankSize(parseInt(e.target.value)||1000)}/>
                <span style={{fontSize:12,color:P.muted}}>liters</span>
              </div>
            </div>
            {daysLeft!==null&&<div><FL>Estimate</FL><div style={{fontSize:14,color:P.navy,paddingTop:8}}>Est. <b style={{color:daysLeft<3?P.danger:P.success}}>{daysLeft} days</b> of water left</div></div>}
            {avgDailyUse>0&&<div><FL>Avg daily use</FL><div style={{fontSize:14,color:P.navy,paddingTop:8,fontWeight:700}}>{avgDailyUse}L</div></div>}
          </div>
        </div>
        <div style={{width:130}}><PieChart data={pieData} size={120}/></div>
      </div>
      <AddForm title="Log Water Level" hint="Tap the level you see" open={open} onToggle={()=>setOpen(o=>!o)} onSubmit={add} submitLabel="Log">
        <FL>Tank Level</FL>
        <div className="kk-level-pick">
          {levels.map(([l,pct])=>(
            <button key={l} className={form.level===l?"on":""} onClick={()=>setForm(f=>({...f,level:l}))}>
              <span className="bar"><span style={{height:`${pct}%`}}/></span>{l==="75"||l==="25"?l+"%":l}
            </button>
          ))}
        </div>
        <G2>
          <div><FL>Date</FL><input type="date" style={inp} value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))}/></div>
          <div><FL>Liters Used (optional)</FL><input type="number" style={inp} value={form.liters} onChange={e=>setForm(f=>({...f,liters:e.target.value}))}/></div>
          <div><FL>Refill Cost (NPR)</FL><input type="number" style={inp} value={form.cost} onChange={e=>setForm(f=>({...f,cost:e.target.value}))}/></div>
          <div><FL>Notes</FL><input style={inp} placeholder="Notes…" value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))}/></div>
        </G2>
      </AddForm>
      <GroupLabel e="📋" count={logs.length}>Water Log History</GroupLabel>
      {logs.length===0 && <EmptyState e="💧" title="No water logs yet" text="Log the tank level whenever you check it."/>}
      {logs.slice().sort((a,b)=>a.date>b.date?-1:1).map(l=>(
        <Row key={l.id}>
          <Lead e="💧" t={l.level==="Low"||l.level==="Empty"?"red":"blue"}/>
          <RMain title={`${fmt(l.date)} — ${l.level} tank`} sub={`${l.liters?l.liters+"L used · ":""}${l.cost?"NPR "+l.cost+" refill · ":""}${l.loggedBy}${l.notes?" · "+l.notes:""}`}/>
          <Badge label={l.level} color={P.blue} bg={P.skyBg}/>
          <DelBtn onClick={()=>remove(l.id)} label="Delete log"/>
        </Row>
      ))}
      <Panel style={{marginTop:16}}>
        <PhotoStore photos={sharedData.waterPhotos||[]} onChange={photos=>setSharedData(d=>({...d,waterPhotos:photos}))} title="📷 Water Bills & Documents"/>
      </Panel>
    </div>
  );
}
