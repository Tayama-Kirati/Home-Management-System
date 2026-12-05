import { useState } from "react";
import { P } from '../constants/palette';
import { inp, btn } from '../constants/styles';
import { today, addDays, fmt, genId } from '../utils/helpers';
import { FL, Row, RMain, G2, Badge, PageHeader, TwoCol, Panel, GroupLabel, EmptyState, DelBtn, AddForm, Lead, Ico } from '../components/ui';

export default function CalendarPage({user,sharedData,setSharedData}) {
  const events = sharedData.events||[];
  const setEvents = fn => setSharedData(d=>({...d,events:typeof fn==="function"?fn(d.events||[]):fn}));
  const [form,setForm]=useState({title:"",date:today(),time:"10:00",type:"Event",notes:"",assignedTo:""});
  const [selDate,setSelDate]=useState(today());

  const addEvent = () => {
    if(!form.title||!form.date) return;
    setEvents(e=>[...e,{id:genId(),...form,createdBy:user.id,createdByName:user.name}]);
    setForm({title:"",date:today(),time:"10:00",type:"Event",notes:"",assignedTo:""});
  };
  const remove = id => setEvents(e=>e.filter(x=>x.id!==id));

  const today7 = Array.from({length:7},(_,i)=>addDays(today(),i-1));
  const todayEvents = events.filter(e=>e.date===selDate).sort((a,b)=>a.time>b.time?1:-1);
  const upcomingBills = (sharedData.bills||[]).filter(b=>!b.paidDate&&b.dueDate>=today()).sort((a,b)=>a.dueDate>b.dueDate?1:-1).slice(0,3);
  const upcomingMaint = (sharedData.maintenance||[]).filter(m=>m.nextDate>=today()).sort((a,b)=>a.nextDate>b.nextDate?1:-1).slice(0,3);
  const typeColor={Event:P.blue,Chore:P.success,Birthday:"#c0392b",Bill:P.amber,Medical:P.purple,Other:P.muted};

  const [open,setOpen]=useState(false);
  const typeTone={Event:"blue",Chore:"green",Birthday:"red",Bill:"amber",Medical:"purple",Other:"muted"};
  const typeIcon={Event:"📅",Chore:"🧹",Birthday:"🎉",Bill:"💡",Medical:"🏥",Other:"📋"};
  const evRow = (e, full) => (
    <Row key={e.id} style={full?undefined:{marginBottom:6}}>
      <Lead e={typeIcon[e.type]||"📅"} t={typeTone[e.type]||"blue"}/>
      <RMain title={full?e.title:`${e.time} — ${e.title}`} sub={full?`${fmt(e.date)} ${e.time} · ${e.type} · ${e.createdByName}`:`${e.type} · ${e.createdByName}${e.notes?" · "+e.notes:""}`}/>
      <Badge label={e.type} color={typeColor[e.type]||P.blue} bg={P.skyBg}/>
      <DelBtn onClick={()=>remove(e.id)} label="Delete event"/>
    </Row>
  );
  const upcomingAll = events.filter(e=>e.date>=today()).sort((a,b)=>(a.date+a.time)>(b.date+b.time)?1:-1);
  const pastAll = events.filter(e=>e.date<today()).sort((a,b)=>a.date>b.date?-1:1);

  return (
    <div>
      <PageHeader e="📅" title="Household Calendar" subtitle="Events, birthdays and appointments for everyone.">
        <button style={btn} onClick={()=>{setForm(f=>({...f,date:selDate}));setOpen(true);}}><Ico name="plus" size={15}/> Add Event</button>
      </PageHeader>
      <TwoCol
        main={<>
          <Panel>
            <div className="kk-week">
              {today7.map(d=>{
                const n=events.filter(e=>e.date===d).length;
                const isToday=d===today();
                return <button key={d} onClick={()=>setSelDate(d)} className={`kk-day${selDate===d?" on":""}${isToday?" today":""}`} aria-pressed={selDate===d}>
                  <span className="wd">{isToday?"Today":new Date(d+"T00:00").toLocaleDateString("en-US",{weekday:"short"})}</span>
                  <span className="dn">{new Date(d+"T00:00").getDate()}</span>
                  <span className="dots">{Array.from({length:Math.min(n,3)}).map((_,i)=><i key={i}/>)}</span>
                </button>;
              })}
            </div>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",margin:"16px 0 10px"}}>
              <div style={{fontWeight:800,color:P.navy,fontSize:14}}>{fmt(selDate)}</div>
              <span className="kk-count">{todayEvents.length} event{todayEvents.length===1?"":"s"}</span>
            </div>
            {todayEvents.length===0 ? <div style={{fontSize:13,color:P.muted,padding:"10px 0"}}>No events. <button className="kk-link" onClick={()=>{setForm(f=>({...f,date:selDate}));setOpen(true);}}>Add one</button></div>
              : todayEvents.map(e=>evRow(e,false))}
          </Panel>

          {open && <AddForm title="Add Event" open={open} onToggle={()=>setOpen(false)} onSubmit={()=>{addEvent();setOpen(false);}} submitLabel="Add Event">
            <G2>
              <div><FL>Title</FL><input style={inp} placeholder="Event name…" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} autoFocus/></div>
              <div><FL>Type</FL><select style={inp} value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}><option>Event</option><option>Chore</option><option>Birthday</option><option>Bill</option><option>Medical</option><option>Other</option></select></div>
              <div><FL>Date</FL><input type="date" style={inp} value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))}/></div>
              <div><FL>Time</FL><input type="time" style={inp} value={form.time} onChange={e=>setForm(f=>({...f,time:e.target.value}))}/></div>
            </G2>
            <div style={{marginBottom:10}}><FL>Notes</FL><input style={inp} placeholder="Notes (optional)…" value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))}/></div>
          </AddForm>}

          <GroupLabel e="📅" count={upcomingAll.length}>Upcoming events</GroupLabel>
          {upcomingAll.length===0 && <EmptyState e="📅" title="Nothing coming up" text="Add birthdays, appointments and family events."/>}
          {upcomingAll.map(e=>evRow(e,true))}
          {pastAll.length>0 && <>
            <GroupLabel e="🕒" t="muted" count={pastAll.length}>Past events</GroupLabel>
            <div style={{opacity:.75}}>{pastAll.map(e=>evRow(e,true))}</div>
          </>}
        </>}
        side={(upcomingBills.length>0||upcomingMaint.length>0)&&(
          <Panel e="⚠️" title="Upcoming Reminders" t="amber" style={{background:"#fffcf5",borderColor:"#f3dfb8"}}>
            {upcomingBills.map(b=><Row key={b.id} style={{marginBottom:6}}><Lead e="💡" t="amber" size={32}/><RMain title={`${b.type} Bill Due`} sub={fmt(b.dueDate)}/><div style={{fontWeight:700,color:P.amber,fontSize:12.5,whiteSpace:"nowrap"}}>NPR {b.amount?.toLocaleString()}</div></Row>)}
            {upcomingMaint.map(m=><Row key={m.id} style={{marginBottom:6}}><Lead e="🔧" t="blue" size={32}/><RMain title={m.name} sub={`Due: ${fmt(m.nextDate)}`}/></Row>)}
          </Panel>
        )}
      />
    </div>
  );
}
