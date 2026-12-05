import { useState } from "react";
import { P } from '../constants/palette';
import { inp } from '../constants/styles';
import { today, mk, fmtMonth } from '../utils/helpers';
import { PageHeader, Stats, Stat, Panel, Ico } from '../components/ui';
import { PieChart, Legend, ChartRow, MiniBar } from '../components/charts';

export default function ReportPage({sharedData}) {
  const [selMonth,setSelMonth]=useState(mk(today()));
  const months=[...new Set([...(sharedData.groceryItems||[]).map(i=>mk(i.date)),...(sharedData.bills||[]).map(b=>mk(b.paidDate)).filter(Boolean),...(sharedData.gasRecs||[]).map(r=>r.end?mk(r.end):"").filter(Boolean)])].filter(Boolean).sort().reverse();

  const grocery=(sharedData.groceryItems||[]).filter(i=>mk(i.date)===selMonth).reduce((s,i)=>s+i.price*i.qty,0);
  const bills=(sharedData.bills||[]).filter(b=>b.paidDate&&mk(b.paidDate)===selMonth).reduce((s,b)=>s+b.amount,0);
  const gas=(sharedData.gasRecs||[]).filter(r=>r.end&&mk(r.end)===selMonth).reduce((s,r)=>s+r.cost,0);
  const emi=(sharedData.loans||[]).flatMap(l=>l.payments||[]).filter(p=>mk(p.date)===selMonth).reduce((s,p)=>s+p.amount,0);
  const total=grocery+bills+gas+emi;
  const pieData=[{label:"Grocery",value:grocery,color:P.success},{label:"Bills",value:bills,color:P.amber},{label:"Gas",value:gas,color:P.blue},{label:"Loans & EMI",value:emi,color:P.purple}].filter(d=>d.value>0);
  const maxBar=Math.max(grocery,bills,gas,emi,1);

  return (
    <div>
      <PageHeader e="📈" title="Monthly Report" subtitle="Where the household money went this month.">
        <select style={{...inp,width:"auto"}} value={selMonth} onChange={e=>setSelMonth(e.target.value)} aria-label="Month">
          {(months.length?months:[mk(today())]).map(m=><option key={m} value={m}>{fmtMonth(m)}</option>)}
        </select>
      </PageHeader>

      <div className="kk-total">
        <div>
          <div style={{fontSize:13,color:"#cfe3f5"}}>Total Expenses — {fmtMonth(selMonth)}</div>
          <div style={{fontSize:34,fontWeight:800,margin:"4px 0",letterSpacing:"-.5px"}}>NPR {total.toLocaleString()}</div>
        </div>
        <span className="kk-total-ico"><Ico e="📈" size={26}/></span>
      </div>

      <Stats cols={4}>
        {[["🛒","Grocery",grocery,"green"],["💡","Bills",bills,"amber"],["⛽","Gas",gas,"blue"],["🏦","EMI",emi,"purple"]].map(([e,l,v,t])=>(
          <Stat key={l} e={e} label={l} value={`NPR ${v.toLocaleString()}`} t={t} hint={total?`${Math.round(v/total*100)}% of total`:null}/>
        ))}
      </Stats>

      <div className="kk-card-grid">
        <Panel e="📊" title="Spending breakdown" style={{margin:0}}>
          {pieData.length>0 ? <ChartRow pie={<PieChart data={pieData} size={140}/>} legend={<Legend data={pieData}/>}/>
            : <div style={{fontSize:13,color:P.muted}}>No spending recorded for this month yet.</div>}
        </Panel>
        <Panel e="📈" title="Category comparison" style={{margin:0}}>
          <MiniBar label="Grocery" value={grocery} max={maxBar} color={P.success}/>
          <MiniBar label="Bills" value={bills} max={maxBar} color={P.amber}/>
          <MiniBar label="Gas" value={gas} max={maxBar} color={P.blue}/>
          <MiniBar label="Loans & EMI" value={emi} max={maxBar} color={P.purple}/>
        </Panel>
      </div>
    </div>
  );
}
