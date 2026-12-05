import { useState } from "react";
import { P, COLORS } from '../constants/palette';
import { inp, sucBtn } from '../constants/styles';
import { today, fmt, genId } from '../utils/helpers';
import { FL, Row, RMain, G2, PageHeader, Stats, Stat, TwoCol, Panel, GroupLabel, EmptyState, DelBtn, AddForm, Lead, Ico } from '../components/ui';
import { PieChart, Legend, ChartRow } from '../components/charts';

export default function BillsPage({user,sharedData,setSharedData}) {
  const bills=sharedData.bills||[];
  const setBills=fn=>setSharedData(d=>({...d,bills:typeof fn==="function"?fn(d.bills||[]):fn}));
  const [form,setForm]=useState({type:"Electricity",amount:"",dueDate:today(),period:""});

  const pending=bills.filter(b=>!b.paidDate), paid=bills.filter(b=>b.paidDate);
  const typeTotals={};bills.forEach(b=>{typeTotals[b.type]=(typeTotals[b.type]||0)+b.amount;});
  const pieData=Object.entries(typeTotals).map(([k,v],i)=>({label:k,value:v,color:COLORS[i%COLORS.length]}));

  const add=()=>{
    if(!form.amount)return;
    setBills(b=>[...b,{id:genId(),...form,amount:parseFloat(form.amount),paidDate:null,addedBy:user.name}]);
    setForm({type:"Electricity",amount:"",dueDate:today(),period:""});
  };
  const markPaid=id=>setBills(b=>b.map(x=>x.id===id?{...x,paidDate:today()}:x));
  const remove=id=>setBills(b=>b.filter(x=>x.id!==id));

  const [open,setOpen]=useState(bills.length===0);
  const owed=pending.reduce((s,b)=>s+b.amount,0);
  const overdueCount=pending.filter(b=>b.dueDate<today()).length;
  const typeIcon={Electricity:"💡",Water:"💧",Internet:"📱","Waste Management":"🧹",Other:"📄"};

  return (
    <div>
      <PageHeader e="💡" title="Bills" subtitle="Track what's due, mark bills paid, and never miss a deadline."/>
      <Stats cols={3}>
        <Stat e="⏰" label="Pending" value={pending.length} t="red" hint={overdueCount?`${overdueCount} overdue`:null}/>
        <Stat e="✅" label="Paid" value={paid.length} t="green"/>
        <Stat e="💰" label="Owed" value={"NPR "+owed.toLocaleString()} t="amber"/>
      </Stats>
      {overdueCount>0 && <div className="kk-alert red"><Ico e="⚠️" size={18}/> {overdueCount} bill{overdueCount>1?"s are":" is"} overdue. Pay {overdueCount>1?"them":"it"} soon to avoid late fees.</div>}
      <TwoCol
        main={<>
          <AddForm title="Add Bill" hint="Electricity, water, internet…" open={open} onToggle={()=>setOpen(o=>!o)} onSubmit={add} submitLabel="Add Bill">
            <G2>
              <div><FL>Bill type</FL><select style={inp} value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}><option>Electricity</option><option>Waste Management</option><option>Internet</option><option>Water</option><option>Other</option></select></div>
              <div><FL>Amount (NPR)</FL><input style={inp} type="number" placeholder="Amount (NPR)" value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))}/></div>
              <div><FL>Due Date</FL><input type="date" style={inp} value={form.dueDate} onChange={e=>setForm(f=>({...f,dueDate:e.target.value}))}/></div>
              <div><FL>Period</FL><input style={inp} placeholder="Period (May 2026)" value={form.period} onChange={e=>setForm(f=>({...f,period:e.target.value}))}/></div>
            </G2>
          </AddForm>
          {bills.length===0 && <EmptyState e="💡" title="No bills yet" text="Add your first bill above to start tracking due dates."/>}
          {pending.length>0&&(
            <>
              <GroupLabel e="⚠️" t="red" count={pending.length}>Pending</GroupLabel>
              {pending.slice().sort((a,b)=>a.dueDate>b.dueDate?1:-1).map(b=>{
                const ov=b.dueDate<today();
                return <Row key={b.id} style={{background:ov?"#fffafa":P.white,borderColor:ov?"#f3c9c4":P.line}}>
                  <Lead e={typeIcon[b.type]||"📄"} t={ov?"red":"amber"}/>
                  <RMain title={`${b.type}${b.period?" — "+b.period:""}`} sub={`Due: ${fmt(b.dueDate)}${ov?" · OVERDUE":""}`} titleStyle={ov?{color:P.danger}:{}}/>
                  <div style={{fontWeight:800,color:P.navy,fontSize:14,whiteSpace:"nowrap"}}>NPR {b.amount.toLocaleString()}</div>
                  <div className="kk-row-actions">
                    <button style={sucBtn} onClick={()=>markPaid(b.id)}><Ico e="✓" size={14}/> Paid</button>
                    <DelBtn onClick={()=>remove(b.id)} label="Delete bill"/>
                  </div>
                </Row>;
              })}
            </>
          )}
          {paid.length>0&&(
            <>
              <GroupLabel e="✅" t="green" count={paid.length}>Paid</GroupLabel>
              {paid.slice().reverse().map(b=>(
                <Row key={b.id} style={{background:P.surface}}>
                  <Lead e={typeIcon[b.type]||"📄"} t="green"/>
                  <RMain title={`${b.type}${b.period?" — "+b.period:""}`} sub={`Paid: ${fmt(b.paidDate)}`}/>
                  <div style={{fontWeight:700,color:P.muted,whiteSpace:"nowrap"}}>NPR {b.amount.toLocaleString()}</div>
                  <DelBtn onClick={()=>remove(b.id)} label="Delete bill"/>
                </Row>
              ))}
            </>
          )}
        </>}
        side={pieData.length>0&&<Panel e="📊" title="Bills by type"><ChartRow pie={<PieChart data={pieData} size={120}/>} legend={<Legend data={pieData}/>}/></Panel>}
      />
    </div>
  );
}
