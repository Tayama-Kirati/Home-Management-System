import { useState } from "react";
import { P } from '../constants/palette';
import { inp, btn } from '../constants/styles';
import { today, fmt, genId } from '../utils/helpers';
import { Row, RMain, Badge, PageHeader, Stats, Stat, TwoCol, Panel, GroupLabel, EmptyState, DelBtn } from '../components/ui';
import { Donut, PieChart, Legend, ChartRow } from '../components/charts';

export default function TodoPage({user,sharedData,setSharedData}) {
  const tasks = sharedData.tasks||[];
  const setTasks = fn => setSharedData(d=>({...d,tasks:typeof fn==="function"?fn(d.tasks||[]):fn}));
  const [text,setText]=useState("");
  const [priority,setPriority]=useState("Medium");
  const [due,setDue]=useState(today());
  const [filter,setFilter]=useState("All");

  const addFeed = (action,name) => setSharedData(d=>({...d,feed:[...(d.feed||[]),{user:name,action,time:new Date().toLocaleTimeString()}]}));

  const addTask = () => {
    if(!text.trim()) return;
    setTasks(t=>[...t,{id:genId(),text:text.trim(),done:false,priority,due,assignedTo:user.id,createdBy:user.id,createdByName:user.name}]);
    addFeed(`added task "${text.trim()}"`,user.name);
    setText("");
  };
  const toggle = id => setTasks(t=>t.map(x=>x.id===id?{...x,done:!x.done}:x));
  const remove = id => setTasks(t=>t.filter(x=>x.id!==id));

  const shown = tasks.filter(t=>filter==="All"?true:filter==="Mine"?t.assignedTo===user.id:filter==="Pending"?!t.done:t.done);
  const done = tasks.filter(t=>t.done).length;
  const pc={High:["#c0392b","#fde8e6"],Medium:["#c47d10","#fef3e2"],Low:["#1a7a4a","#e2f5eb"]};
  const pieData=Object.entries({High:tasks.filter(t=>t.priority==="High").length,Medium:tasks.filter(t=>t.priority==="Medium").length,Low:tasks.filter(t=>t.priority==="Low").length}).filter(([,v])=>v>0).map(([k,v])=>({label:k,value:v,color:{"High":"#c0392b","Medium":"#c47d10","Low":"#1a7a4a"}[k]}));

  const counts={All:tasks.length,Mine:tasks.filter(t=>t.assignedTo===user.id).length,Pending:tasks.filter(t=>!t.done).length,Done:done};
  const statIcon={All:"📋",Mine:"👤",Pending:"⏰",Done:"✅"};
  const statTone={All:"blue",Mine:"purple",Pending:"amber",Done:"green"};

  return (
    <div>
      <PageHeader e="✅" title="To-Do List" subtitle="Shared tasks for the whole family. Tap a number to filter."/>
      <Stats cols={4}>
        {["All","Mine","Pending","Done"].map(f=>(
          <Stat key={f} e={statIcon[f]} label={f} value={counts[f]} t={statTone[f]} active={filter===f} onClick={()=>setFilter(f)}/>
        ))}
      </Stats>
      <TwoCol
        main={<>
          <div className="kk-quickadd">
            <input style={{...inp,border:"none",background:"transparent",boxShadow:"none",fontSize:14}} placeholder="Add a task… (press Enter)" value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addTask()} aria-label="Task"/>
            <select style={{...inp,width:"auto"}} value={priority} onChange={e=>setPriority(e.target.value)} aria-label="Priority"><option>High</option><option>Medium</option><option>Low</option></select>
            <input type="date" style={{...inp,width:"auto"}} value={due} onChange={e=>setDue(e.target.value)} aria-label="Due date"/>
            <button style={btn} onClick={addTask}>Add</button>
          </div>
          <GroupLabel e={statIcon[filter]} count={shown.length}>{filter==="All"?"All tasks":filter==="Mine"?"My tasks":filter}</GroupLabel>
          {shown.length===0 && <EmptyState e="✅" title={tasks.length?"Nothing here":"No tasks yet"} text={tasks.length?"No tasks match this filter.":"Add your first task above. Everyone in the family will see it."}/>}
          {shown.map(t=>{
            const[tc,bg]=pc[t.priority]||["#888","#eee"];
            return <Row key={t.id} style={{background:t.done?P.surface:P.white,borderLeft:`3px solid ${t.done?P.lightBlue:tc}`}}>
              <input type="checkbox" checked={t.done} onChange={()=>toggle(t.id)} aria-label={`Mark ${t.text} done`} className="kk-check"/>
              <RMain title={t.text} sub={`Due: ${fmt(t.due)} · by ${t.createdByName||"?"}`} titleStyle={t.done?{textDecoration:"line-through",color:P.muted}:{}}/>
              <Badge label={t.priority} color={tc} bg={bg}/>
              <DelBtn onClick={()=>remove(t.id)} label="Delete task"/>
            </Row>;
          })}
        </>}
        side={<>
          <Panel e="🎯" title="Progress">
            <div style={{display:"flex",alignItems:"center",gap:14}}>
              <Donut done={done} total={tasks.length}/>
              <div style={{fontSize:13,color:P.muted,lineHeight:1.6}}><b style={{color:P.navy,fontSize:15}}>{done} of {tasks.length}</b><br/>tasks completed</div>
            </div>
          </Panel>
          {tasks.length>0 && (
            <Panel e="📊" title="Priority breakdown">
              <ChartRow pie={<PieChart data={pieData} size={120}/>} legend={<Legend data={pieData}/>}/>
            </Panel>
          )}
        </>}
      />
    </div>
  );
}
