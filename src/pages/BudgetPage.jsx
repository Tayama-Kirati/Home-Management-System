import { useState } from "react";
import { P } from '../constants/palette';
import { inp, btn } from '../constants/styles';
import { today, mk, fmtMonth, genId } from '../utils/helpers';
import { FL, Tabs, PageHeader, Stats, Stat, TwoCol, Panel, Lead, T } from '../components/ui';
import { ProgressBar } from '../components/charts';
import LoansSection from '../components/finance/LoansSection';

const CATS = ["Grocery","Bills","Gas","Loans & EMI","Other"];

export default function BudgetPage({user,users,sharedData,setSharedData}) {
  const [tab,setTab]=useState("budget");
  const budgets = sharedData.budgets||[];
  const setBudgets = fn => setSharedData(d=>({...d,budgets:typeof fn==="function"?fn(d.budgets||[]):fn}));
  const [form,setForm]=useState({category:"Grocery",limit:"",month:mk(today())});

  const grocerySpend = (sharedData.groceryItems||[]).filter(i=>mk(i.date)===form.month).reduce((s,i)=>s+i.price*i.qty,0);
  const billSpend = (sharedData.bills||[]).filter(b=>b.paidDate&&mk(b.paidDate)===form.month).reduce((s,b)=>s+b.amount,0);
  const gasSpend = (sharedData.gasRecs||[]).filter(r=>r.end&&mk(r.end)===form.month).reduce((s,r)=>s+r.cost,0);
  const emiSpend = (sharedData.loans||[]).flatMap(l=>l.payments||[]).filter(p=>mk(p.date)===form.month).reduce((s,p)=>s+p.amount,0);
  const spendMap={Grocery:grocerySpend,Bills:billSpend,Gas:gasSpend,"Loans & EMI":emiSpend};
  const months=[...new Set([...(sharedData.groceryItems||[]).map(i=>mk(i.date)),...(sharedData.bills||[]).map(b=>mk(b.paidDate)).filter(Boolean)])].filter(Boolean).sort().reverse();
  const selMonth=form.month;

  const add=()=>{
    if(!form.category||!form.limit)return;
    setBudgets(b=>{const existing=b.find(x=>x.category===form.category&&x.month===form.month);
      if(existing)return b.map(x=>x.category===form.category&&x.month===form.month?{...x,limit:parseFloat(form.limit)}:x);
      return[...b,{id:genId(),...form,limit:parseFloat(form.limit)}];
    });
    setForm(f=>({...f,limit:""}));
  };
  const monthBudgets=budgets.filter(b=>b.month===selMonth);

  const catIcon={Grocery:"🛒",Bills:"💡",Gas:"⛽","Loans & EMI":"🏦",Other:"💰"};
  const totalLimit=monthBudgets.reduce((s,b)=>s+b.limit,0);
  const totalSpent=CATS.reduce((s,c)=>s+(spendMap[c]||0),0);
  const overCount=CATS.filter(c=>{const b=monthBudgets.find(x=>x.category===c);return b&&(spendMap[c]||0)>b.limit;}).length;

  return (
    <div>
      <PageHeader e="📊" title="Budget Planner" subtitle="Set monthly limits and watch spending against them.">
        {tab==="budget" && <select style={{...inp,width:"auto"}} value={selMonth} onChange={e=>setForm(f=>({...f,month:e.target.value}))} aria-label="Month">
          {(months.length?months:[mk(today())]).map(m=><option key={m} value={m}>{fmtMonth(m)}</option>)}
        </select>}
      </PageHeader>
      <Tabs tabs={[["budget","📊 Monthly Budget"],["loans","🏦 Loans & EMI"]]} value={tab} onChange={setTab}/>
      {tab==="loans" ? <LoansSection user={user} users={users} sharedData={sharedData} setSharedData={setSharedData}/> : <>
      <Stats cols={3}>
        <Stat e="💰" label={`Spent · ${fmtMonth(selMonth)||"Budget"}`} value={`NPR ${totalSpent.toLocaleString()}`} t="blue"/>
        <Stat e="🎯" label="Total limits set" value={`NPR ${totalLimit.toLocaleString()}`} t="green"/>
        <Stat e="⚠️" label="Over budget" value={overCount} t={overCount?"red":"muted"}/>
      </Stats>
      <TwoCol
        main={<div className="kk-card-grid">
          {CATS.map(cat=>{
            const b=monthBudgets.find(x=>x.category===cat);
            const spent=spendMap[cat]||0;
            const pct=b?Math.min(100,Math.round(spent/b.limit*100)):0;
            const over=b&&spent>b.limit;
            return <Panel key={cat} style={{margin:0,borderColor:over?"#f3c9c4":P.line,background:over?"#fffafa":P.white}}>
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
                <Lead e={catIcon[cat]} t={over?"red":b?"green":"muted"}/>
                <div style={{flex:1,fontWeight:800,color:P.navy,fontSize:14}}>{cat}</div>
                {b&&<span style={{fontSize:12,fontWeight:800,color:over?P.danger:pct>80?P.amber:P.success}}>{pct}%</span>}
              </div>
              {b?<>
                <div style={{fontSize:13,color:over?P.danger:P.navy,fontWeight:700,marginBottom:8,display:"flex",alignItems:"center",gap:6,flexWrap:"wrap"}}>
                  NPR {spent.toLocaleString()} <span style={{color:P.muted,fontWeight:500}}>/ {b.limit.toLocaleString()}</span>
                  {over&&<T>{" ⚠️ Over budget!"}</T>}
                </div>
                <ProgressBar pct={pct} color={over?"#c0392b":pct>80?"#c47d10":P.success} height={8}/>
                <div style={{fontSize:11.5,color:P.muted,marginTop:6}}>{pct}% used{!over?` · NPR ${(b.limit-spent).toLocaleString()} left`:""}</div>
              </>:<>
                <div style={{fontSize:11.5,color:P.muted,marginBottom:4}}>No budget set</div>
                <div style={{fontSize:12.5,color:P.muted,marginBottom:10}}>Set a monthly limit for {cat} to track spending.</div>
                <button className="kk-link" onClick={()=>setForm(f=>({...f,category:cat}))}>Set limit →</button>
              </>}
            </Panel>;
          })}
        </div>}
        side={<Panel e="🎯" title="Set Budget Limit">
          <div style={{marginBottom:10}}><FL>Category</FL><select style={inp} value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}>{CATS.map(c=><option key={c}>{c}</option>)}</select></div>
          <div style={{marginBottom:12}}><FL>Monthly Limit (NPR)</FL><input style={inp} type="number" placeholder="5000" value={form.limit} onChange={e=>setForm(f=>({...f,limit:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&add()}/></div>
          <button style={{...btn,width:"100%"}} onClick={add}>Set</button>
          <div style={{fontSize:11.5,color:P.muted,marginTop:10,lineHeight:1.5}}>Applies to {fmtMonth(selMonth)}. Setting it again updates the limit.</div>
        </Panel>}
      />
      </>}
    </div>
  );
}
