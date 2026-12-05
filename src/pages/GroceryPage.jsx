import { useState } from "react";
import { P, COLORS } from '../constants/palette';
import { inp } from '../constants/styles';
import { today, fmt, mk, fmtMonth, genId } from '../utils/helpers';
import { FL, Row, RMain, G2, PageHeader, Stats, Stat, TwoCol, Panel, GroupLabel, EmptyState, DelBtn, AddForm, Lead } from '../components/ui';
import { PieChart, Legend, ChartRow } from '../components/charts';

export default function GroceryPage({user,sharedData,setSharedData}) {
  const items=sharedData.groceryItems||[];
  const setItems=fn=>setSharedData(d=>({...d,groceryItems:typeof fn==="function"?fn(d.groceryItems||[]):fn}));
  const [form,setForm]=useState({name:"",price:"",qty:"1",date:today(),category:"Staples"});

  const months=[...new Set(items.map(i=>mk(i.date)))].filter(Boolean).sort().reverse();
  const [selMonth,setSelMonth]=useState(months[0]||mk(today()));
  const monthItems=items.filter(i=>mk(i.date)===(selMonth||mk(today())));
  const total=monthItems.reduce((s,i)=>s+i.price*i.qty,0);
  const catTotals={};
  monthItems.forEach(i=>{catTotals[i.category]=(catTotals[i.category]||0)+i.price*i.qty;});
  const pieData=Object.entries(catTotals).map(([k,v],idx)=>({label:k,value:v,color:COLORS[idx%COLORS.length]}));

  const add=()=>{
    if(!form.name||!form.price)return;
    setItems(it=>[...it,{id:genId(),...form,price:parseFloat(form.price),qty:parseInt(form.qty)||1,addedBy:user.name}]);
    setForm({name:"",price:"",qty:"1",date:today(),category:"Staples"});
  };
  const remove=id=>setItems(it=>it.filter(x=>x.id!==id));

  const [open,setOpen]=useState(items.length===0);
  const catIcon={Staples:"🍳",Dairy:"🍽️",Vegetables:"🌿",Fruits:"🌿",Meat:"🍽️",Bakery:"🍳",Snacks:"🛍️",Other:"🛒"};

  return (
    <div>
      <PageHeader e="🛒" title="Grocery" subtitle="Log what you buy and see where the food budget goes each month.">
        <select style={{...inp,width:"auto"}} value={selMonth} onChange={e=>setSelMonth(e.target.value)} aria-label="Month">
          {(months.length?months:[mk(today())]).map(m=><option key={m} value={m}>{fmtMonth(m)}</option>)}
        </select>
      </PageHeader>
      <Stats cols={3}>
        <Stat e="💰" label="Total this month" value={`NPR ${total.toLocaleString()}`} t="blue"/>
        <Stat e="🛍️" label="Items" value={monthItems.length} t="green"/>
        <Stat e="📊" label="Categories" value={Object.keys(catTotals).length} t="purple"/>
      </Stats>
      <TwoCol
        main={<>
          <AddForm title="Add Item" hint="Name, price, quantity" open={open} onToggle={()=>setOpen(o=>!o)} onSubmit={add} submitLabel="Add">
            <G2>
              <div><FL>Item name</FL><input style={inp} placeholder="Item name…" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></div>
              <div><FL>Price (NPR)</FL><input style={inp} type="number" placeholder="Price (NPR)" value={form.price} onChange={e=>setForm(f=>({...f,price:e.target.value}))}/></div>
              <div><FL>Qty</FL><input style={inp} type="number" placeholder="Qty" value={form.qty} onChange={e=>setForm(f=>({...f,qty:e.target.value}))}/></div>
              <div><FL>Category</FL><select style={inp} value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}><option>Staples</option><option>Dairy</option><option>Vegetables</option><option>Fruits</option><option>Meat</option><option>Bakery</option><option>Snacks</option><option>Other</option></select></div>
              <div><FL>Date</FL><input type="date" style={inp} value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))}/></div>
            </G2>
          </AddForm>
          <GroupLabel e="🛒" count={monthItems.length}>{fmtMonth(selMonth||mk(today()))}</GroupLabel>
          {monthItems.length===0 && <EmptyState e="🛒" title="No items this month" text="Add groceries above to see your spending by category."/>}
          {monthItems.slice().reverse().map(i=>(
            <Row key={i.id}>
              <Lead e={catIcon[i.category]||"🛒"} t="green"/>
              <RMain title={i.name} sub={`${fmt(i.date)} · ${i.category} · Qty: ${i.qty} · ${i.addedBy||""}`}/>
              <div style={{fontWeight:800,color:P.blue,whiteSpace:"nowrap"}}>NPR {(i.price*i.qty).toLocaleString()}</div>
              <DelBtn onClick={()=>remove(i.id)} label="Delete item"/>
            </Row>
          ))}
        </>}
        side={pieData.length>0&&<Panel e="📊" title="By category"><ChartRow pie={<PieChart data={pieData} size={120}/>} legend={<Legend data={pieData}/>}/></Panel>}
      />
    </div>
  );
}
