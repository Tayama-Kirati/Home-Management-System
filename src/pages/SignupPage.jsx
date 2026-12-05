import { useState } from "react";
import { P } from '../constants/palette';
import { inp, btn } from '../constants/styles';
import { genId } from '../utils/helpers';
import { FL, G2, PasswordInput } from '../components/ui';
import AuthArt from '../components/auth/AuthArt';
import { Ico } from '../components/ui/Icon';

export default function SignupPage({onSignup, onGo}) {
  const [form,setForm]=useState({name:"",email:"",password:"",confirm:"",role:"Parent"});
  const [err,setErr]=useState("");

  const submit = () => {
    if(!form.name||!form.email||!form.password){setErr("All fields are required.");return;}
    if(form.password.length<4){setErr("Password must be at least 4 characters.");return;}
    if(form.password!==form.confirm){setErr("Passwords do not match.");return;}
    onSignup({
      id:genId(),name:form.name,email:form.email,password:form.password,
      avatar:form.name.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase(),
      role:form.role,
    });
  };
  const f = k => v => setForm(p=>({...p,[k]:v}));

  const big = {...inp,padding:"12px 14px",fontSize:14};

  return (
    <div className="kk-auth">
      <AuthArt title="One home. One shared place." text="Create your account, connect your family, and start managing your home together."/>
      <div className="kk-auth-form">
        <div className="kk-auth-card" style={{maxWidth:460}}>
          <button className="kk-back" onClick={()=>onGo("landing")}><Ico name="arrowLeft" size={14} style={{marginRight:4}}/>Back to Home</button>
          <h1 style={{color:P.navy,fontFamily:"Georgia,serif",fontSize:30,marginBottom:6}}>Create Account</h1>
          <p style={{color:P.muted,fontSize:14,marginBottom:24}}>Join KiratiKhim and manage your home together</p>
          {err&&<div className="kk-error" role="alert"><Ico e="⚠️" size={15}/> {err}</div>}
          <G2 style={{gap:12,marginBottom:14}}>
            <div><FL>Full Name</FL><input style={big} placeholder="Aarav Sharma" value={form.name} autoComplete="name" onChange={e=>f("name")(e.target.value)}/></div>
            <div><FL>Role</FL><select style={big} value={form.role} onChange={e=>f("role")(e.target.value)}><option>Parent</option><option>Child</option><option>Other</option></select></div>
          </G2>
          <div style={{marginBottom:14}}><FL>Email Address</FL><input style={big} type="email" placeholder="you@example.com" value={form.email} autoComplete="email" onChange={e=>f("email")(e.target.value)}/></div>
          <G2 style={{gap:12,marginBottom:14}}>
            <div><FL>Password</FL><PasswordInput style={big} placeholder="Min. 4 characters" value={form.password} autoComplete="new-password" onChange={e=>f("password")(e.target.value)}/></div>
            <div><FL>Confirm Password</FL><PasswordInput style={big} placeholder="Repeat password" value={form.confirm} autoComplete="new-password" onChange={e=>f("confirm")(e.target.value)} onKeyDown={e=>e.key==="Enter"&&submit()}/></div>
          </G2>
          {form.password && (
            <div style={{fontSize:11.5,marginTop:-4,marginBottom:12,color:form.password.length<4?P.danger:form.confirm&&form.confirm!==form.password?P.amber:P.success}}>
              {form.password.length<4?"Password needs at least 4 characters":form.confirm&&form.confirm!==form.password?"Passwords do not match yet":"Password looks good"}
            </div>
          )}
          <button style={{...btn,width:"100%",padding:"13px",fontSize:14.5,marginTop:6}} onClick={submit}>Create Account</button>
          <div style={{textAlign:"center",marginTop:18,fontSize:13,color:P.muted}}>
            Already have an account?{" "}
            <button className="kk-link" onClick={()=>onGo("login")}>Log In</button>
          </div>
        </div>
      </div>
    </div>
  );
}
