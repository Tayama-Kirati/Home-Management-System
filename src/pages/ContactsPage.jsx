import { useState } from "react";

import { inp } from '../constants/styles';
import { genId } from '../utils/helpers';
import { FL, Row, RMain, G2, PageHeader, GroupLabel, EmptyState, DelBtn, AddForm, Lead, Ico } from '../components/ui';

export default function ContactsPage({user,sharedData,setSharedData}) {
  const contacts = sharedData.contacts||[];
  const setContacts = fn => setSharedData(d=>({...d,contacts:typeof fn==="function"?fn(d.contacts||[]):fn}));
  const [form,setForm]=useState({name:"",phone:"",category:"Service",notes:""});
  const [search,setSearch]=useState("");

  const cats=["Service","Medical","Emergency","Landlord","Neighbor","Other"];

  const add=()=>{
    if(!form.name||!form.phone)return;
    setContacts(c=>[...c,{id:genId(),...form,addedBy:user.name}]);
    setForm({name:"",phone:"",category:"Service",notes:""});
  };
  const remove=id=>setContacts(c=>c.filter(x=>x.id!==id));

  const filtered=contacts.filter(c=>c.name.toLowerCase().includes(search.toLowerCase())||c.phone.includes(search)||c.category.toLowerCase().includes(search.toLowerCase()));

  const [open,setOpen]=useState(contacts.length===0);
  const tones={Service:"blue",Medical:"purple",Emergency:"red",Landlord:"amber",Neighbor:"green",Other:"muted"};
  const catIcon={Service:"🔧",Medical:"🏥",Emergency:"⚠️",Landlord:"🏠",Neighbor:"🤝",Other:"👤"};

  return (
    <div>
      <PageHeader e="📞" title="Emergency Contacts" subtitle="Important numbers for the whole household, one tap away."/>
      <div className="kk-search">
        <Ico e="🔍" size={16}/>
        <input style={{...inp,border:"none",background:"transparent",boxShadow:"none",padding:"12px 4px",fontSize:14}} placeholder="Search contacts…" value={search} onChange={e=>setSearch(e.target.value)} aria-label="Search contacts"/>
        {search && <button className="kk-del" onClick={()=>setSearch("")} aria-label="Clear search"><Ico name="close" size={14}/></button>}
      </div>
      <AddForm title="Add Contact" hint="Doctor, plumber, landlord…" open={open} onToggle={()=>setOpen(o=>!o)} onSubmit={add} submitLabel="Add Contact">
        <G2>
          <div><FL>Name</FL><input style={inp} placeholder="Dr. Sharma…" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></div>
          <div><FL>Phone</FL><input style={inp} placeholder="+977-…" value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))}/></div>
          <div><FL>Category</FL><select style={inp} value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}>{cats.map(c=><option key={c}>{c}</option>)}</select></div>
          <div><FL>Notes</FL><input style={inp} placeholder="Notes…" value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))}/></div>
        </G2>
      </AddForm>
      {filtered.length===0 && <EmptyState e="📞" title={contacts.length?"No matches":"No contacts yet"} text={contacts.length?`Nothing matches “${search}”.`:"Add the numbers your family might need in a hurry."}/>}
      {cats.map(cat=>{
        const catContacts=filtered.filter(c=>c.category===cat);
        if(!catContacts.length)return null;
        return <div key={cat}>
          <GroupLabel e={catIcon[cat]} t={tones[cat]} count={catContacts.length}>{cat}</GroupLabel>
          <div className="kk-card-grid">
            {catContacts.map(c=>(
              <Row key={c.id} style={{marginBottom:0}}>
                <Lead t={tones[c.category]||"muted"} size={42}>{c.name.slice(0,2).toUpperCase()}</Lead>
                <RMain title={c.name} sub={`${c.phone}${c.notes?" · "+c.notes:""}`}/>
                <a className="kk-call" href={`tel:${c.phone}`} aria-label={`Call ${c.name}`} title={`Call ${c.phone}`}><Ico e="📞" size={15}/></a>
                <DelBtn onClick={()=>remove(c.id)} label="Delete contact"/>
              </Row>
            ))}
          </div>
        </div>;
      })}
    </div>
  );
}
