import { useState } from "react";
import { P, COLORS } from '../constants/palette';
import { inp, btn } from '../constants/styles';
import { today, fmt, genId } from '../utils/helpers';
import { FL, G2, PageHeader, Stats, Stat, TwoCol, Panel, EmptyState, DelBtn, AddForm, Lead } from '../components/ui';
import { PieChart, Legend, ChartRow, ProgressBar } from '../components/charts';

export default function SavingsPage({user,sharedData,setSharedData}) {
  const goals=sharedData.savings||[];
  const setGoals=fn=>setSharedData(d=>({...d,savings:typeof fn==="function"?fn(d.savings||[]):fn}));
  const [form,setForm]=useState({name:"",target:"",saved:"",deadline:"",category:"Festival",notes:""});
  const [contrib,setContrib]=useState({goalId:"",amount:""});

  const add=()=>{
    if(!form.name||!form.target)return;
    setGoals(g=>[...g,{id:genId(),...form,target:parseFloat(form.target),saved:parseFloat(form.saved)||0,history:[{date:today(),amount:parseFloat(form.saved)||0,by:user.name}],addedBy:user.name}]);
    setForm({name:"",target:"",saved:"",deadline:"",category:"Festival",notes:""});
  };
  const addContrib=()=>{
    if(!contrib.goalId||!contrib.amount)return;
    setGoals(g=>g.map(x=>x.id===contrib.goalId?{...x,saved:x.saved+parseFloat(contrib.amount),history:[...(x.history||[]),{date:today(),amount:parseFloat(contrib.amount),by:user.name}]}:x));
    setContrib({goalId:"",amount:""});
  };
  const remove=id=>setGoals(g=>g.filter(x=>x.id!==id));
  const pieData=goals.map((g,i)=>({label:g.name,value:g.target,color:COLORS[i%COLORS.length]}));

  const [open,setOpen]=useState(goals.length===0);
  const totalSaved=goals.reduce((s,g)=>s+g.saved,0), totalTarget=goals.reduce((s,g)=>s+g.target,0);
  const reached=goals.filter(g=>g.saved>=g.target).length;

  return (
    <div>
      <PageHeader e="🎯" title="Savings Goals" subtitle="Save together for festivals, appliances, travel and more."/>
      <Stats cols={3}>
        <Stat e="💰" label="Saved so far" value={`NPR ${totalSaved.toLocaleString()}`} t="green"/>
        <Stat e="🎯" label="Total target" value={`NPR ${totalTarget.toLocaleString()}`} t="blue"/>
        <Stat e="🎉" label="Goals reached" value={`${reached} / ${goals.length}`} t="purple"/>
      </Stats>
      <TwoCol
        main={<>
          <AddForm title="New Goal" hint="Festival fund, new fridge…" open={open} onToggle={()=>setOpen(o=>!o)} onSubmit={add} submitLabel="Create Goal">
            <G2>
              <div><FL>Goal Name</FL><input style={inp} placeholder="Festival fund…" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></div>
              <div><FL>Category</FL><select style={inp} value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}><option>Festival</option><option>Appliance</option><option>Travel</option><option>Education</option><option>Emergency</option><option>Other</option></select></div>
              <div><FL>Target (NPR)</FL><input type="number" style={inp} placeholder="50000" value={form.target} onChange={e=>setForm(f=>({...f,target:e.target.value}))}/></div>
              <div><FL>Already Saved (NPR)</FL><input type="number" style={inp} placeholder="10000" value={form.saved} onChange={e=>setForm(f=>({...f,saved:e.target.value}))}/></div>
              <div><FL>Deadline (optional)</FL><input type="date" style={inp} value={form.deadline} onChange={e=>setForm(f=>({...f,deadline:e.target.value}))}/></div>
              <div><FL>Notes</FL><input style={inp} placeholder="Notes…" value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))}/></div>
            </G2>
          </AddForm>
          {goals.length===0 && <EmptyState e="🎯" title="No savings goals yet" text="Create a goal above and track every contribution."/>}
          <div className="kk-card-grid">
          {goals.map((g,i)=>{
            const pct=Math.min(100,Math.round(g.saved/g.target*100));
            const done=g.saved>=g.target;
            const daysLeft=g.deadline?Math.ceil((new Date(g.deadline)-new Date(today()))/86400000):null;
            return <Panel key={g.id} style={{margin:0,borderColor:done?"#9fd6b7":P.line}}>
              <div style={{display:"flex",alignItems:"flex-start",gap:12,marginBottom:12}}>
                <Lead e={done?"🎉":"🎯"} t={done?"green":"blue"}/>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontWeight:800,color:P.navy,fontSize:15}}>{g.name}</div>
                  <div style={{fontSize:12,color:P.muted}}>{g.category}{g.deadline?` · Deadline: ${fmt(g.deadline)}`:""}</div>
                  {g.notes&&<div style={{fontSize:12,color:P.muted}}>{g.notes}</div>}
                </div>
                <DelBtn onClick={()=>remove(g.id)} label="Delete goal"/>
              </div>
              <div style={{display:"flex",alignItems:"baseline",justifyContent:"space-between",marginBottom:6}}>
                <span style={{fontWeight:800,color:P.blue,fontSize:16}}>NPR {g.saved.toLocaleString()} <span style={{fontWeight:500,color:P.muted,fontSize:12.5}}>/ {g.target.toLocaleString()}</span></span>
                <span style={{fontSize:12,fontWeight:700,color:pct>=100?P.success:P.muted}}>{pct}% reached</span>
              </div>
              <ProgressBar pct={pct} color={done?P.success:COLORS[i%COLORS.length]} height={10}/>
              {daysLeft!==null&&<div style={{fontSize:11.5,color:daysLeft<0?P.danger:P.muted,marginTop:6}}>{daysLeft>0?`${daysLeft} days left`:daysLeft===0?"Due today!":"Deadline passed"}</div>}
              {!done&&<div style={{display:"flex",gap:6,marginTop:12}}>
                {[500,1000,5000].map(a=><button key={a} className="kk-btn-quiet" style={{padding:"6px 10px",fontSize:12}} onClick={()=>setGoals(gs=>gs.map(x=>x.id===g.id?{...x,saved:x.saved+a,history:[...(x.history||[]),{date:today(),amount:a,by:user.name}]}:x))}>+ {a.toLocaleString()}</button>)}
              </div>}
            </Panel>;
          })}
          </div>
        </>}
        side={<>
          {goals.length>0&&<Panel e="💰" title="Add Contribution">
            <div style={{marginBottom:10}}><FL>Goal</FL><select style={inp} value={contrib.goalId} onChange={e=>setContrib(c=>({...c,goalId:e.target.value}))}><option value="">Select…</option>{goals.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></div>
            <div style={{marginBottom:12}}><FL>Amount (NPR)</FL><input type="number" style={inp} placeholder="500" value={contrib.amount} onChange={e=>setContrib(c=>({...c,amount:e.target.value}))}/></div>
            <button style={{...btn,width:"100%"}} onClick={addContrib}>Add</button>
          </Panel>}
          {goals.length>0&&<Panel e="📊" title="Goals overview"><ChartRow pie={<PieChart data={pieData} size={120}/>} legend={<Legend data={pieData}/>}/></Panel>}
        </>}
      />
    </div>
  );
}
