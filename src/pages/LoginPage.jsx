import { useState } from "react";
import { P } from '../constants/palette';
import { inp, btn } from '../constants/styles';
import { FL, PasswordInput } from '../components/ui';
import AuthArt from '../components/auth/AuthArt';
import { Ico } from '../components/ui/Icon';

export default function LoginPage({users, onLogin, onGo}) {
  const [email,setEmail] = useState("");
  const [pass,setPass]   = useState("");
  const [err,setErr]     = useState("");

  const submit = () => {
    if (!email || !pass) { setErr("Enter your email and password."); return; }
    const u = users.find(u=>u.email===email.trim()&&u.password===pass);
    if (u) onLogin(u);
    else setErr("Invalid email or password.");
  };

  const fillDemo = e => { setEmail(e); setPass("1234"); setErr(""); };

  return (
    <div className="kk-auth">
      <AuthArt title="Welcome home." text="Bills, chores, groceries and medicines — everyone in the family sees the same shared data."/>
      <div className="kk-auth-form">
        <div className="kk-auth-card">
          <button className="kk-back" onClick={()=>onGo("landing")}><Ico name="arrowLeft" size={14} style={{marginRight:4}}/>Back to Home</button>
          <h1 style={{color:P.navy,fontFamily:"Georgia,serif",fontSize:30,marginBottom:6}}>Welcome Back</h1>
          <p style={{color:P.muted,fontSize:14,marginBottom:26}}>Sign in to your KiratiKhim account</p>
          {err&&<div className="kk-error" role="alert"><Ico e="⚠️" size={15}/> {err}</div>}
          <div style={{marginBottom:14}}>
            <FL>Email Address</FL>
            <input style={{...inp,padding:"12px 14px",fontSize:14}} type="email" placeholder="you@example.com" value={email} autoComplete="email"
              onChange={e=>{setEmail(e.target.value);setErr("");}}
              onKeyDown={e=>e.key==="Enter"&&submit()}/>
          </div>
          <div style={{marginBottom:20}}>
            <FL>Password</FL>
            <PasswordInput style={{...inp,padding:"12px 14px",fontSize:14}} placeholder="••••••••" value={pass} autoComplete="current-password"
              onChange={e=>{setPass(e.target.value);setErr("");}}
              onKeyDown={e=>e.key==="Enter"&&submit()}/>
          </div>
          <button style={{...btn,width:"100%",padding:"13px",fontSize:14.5}} onClick={submit}>Log In</button>
          <div style={{textAlign:"center",marginTop:18,fontSize:13,color:P.muted}}>
            Don't have an account?{" "}
            <button className="kk-link" onClick={()=>onGo("signup")}>Sign Up</button>
          </div>
          <div style={{marginTop:26,padding:"14px 16px",background:P.white,border:`1px solid ${P.line}`,borderRadius:12,fontSize:12,color:P.muted}}>
            <b style={{color:P.navy}}>Demo:</b> aarav@family.com / priya@family.com / riya@family.com — password: <b>1234</b>
            <div className="kk-demo">
              {["aarav@family.com","priya@family.com","riya@family.com"].map(d=>(
                <button key={d} onClick={()=>fillDemo(d)} title="Fill in this demo account">Use {d.split("@")[0]}</button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
