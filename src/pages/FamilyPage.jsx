import { useState } from "react";
import { P, COLORS } from '../constants/palette';
import { Row, RMain, Badge, PageHeader, TwoCol, Panel, Ico } from '../components/ui';

export default function FamilyPage({ user, users, sharedData }) {
  const [copied, setCopied] = useState(false);

  const inviteCode = user.inviteCode || "—";
  const members    = users || [];

  const copyCode = () => {
    navigator.clipboard.writeText(inviteCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const avatarStyle = (color="#2563a8") => ({
    width:42,height:42,borderRadius:"50%",background:color,color:"#fff",
    display:"flex",alignItems:"center",justifyContent:"center",
    fontWeight:700,fontSize:14,flexShrink:0,
  });

  return (
    <div>
      <PageHeader e="👨‍👩‍👧" title="Family" subtitle="Everyone in your household and what they've been up to."/>

      <div className="kk-invite">
        <div style={{flex:1,minWidth:240}}>
          <div style={{display:"flex",alignItems:"center",gap:8,fontWeight:800,fontSize:14,marginBottom:6}}><Ico e="🔑" size={17}/> Household Invite Code</div>
          <p style={{fontSize:12.5,color:"#cfe3f5",lineHeight:1.6,maxWidth:460}}>
            Share this code with family members when they sign up. They'll enter it during onboarding to join your household and see all shared data.
          </p>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div className="kk-code">{inviteCode}</div>
          <button onClick={copyCode} className="kk-btn-white" style={{padding:"12px 18px",fontSize:13,display:"inline-flex",alignItems:"center",gap:6}}>
            {copied ? <><Ico e="✓" size={15}/> Copied!</> : "Copy"}
          </button>
        </div>
      </div>

      <TwoCol
        main={<Panel e="👪" title={`Members (${members.length})`}>
          {members.length === 0 && (
            <div style={{fontSize:13,color:P.muted}}>No members yet. Share your invite code above.</div>
          )}
          <div className="kk-card-grid" style={{gap:10}}>
            {members.map((m,i) => (
              <Row key={m.id} style={{marginBottom:0,background:m.id===user.id?P.surface:P.white}}>
                <div style={avatarStyle(COLORS[i % COLORS.length])}>{m.avatar}</div>
                <RMain title={m.name} sub={m.role}/>
                {m.id === user.id && <Badge label="You" color={P.blue} bg="#e8f0fd"/>}
              </Row>
            ))}
          </div>
        </Panel>}
        side={<Panel e="📰" title="Family Activity">
          {sharedData?.feed?.length > 0 ? <div className="kk-timeline">{sharedData.feed.slice(-8).reverse().map((item,i) => (
            <div key={i} className="kk-tl-item">
              <div style={{fontSize:12.5,color:P.navy,fontWeight:700}}>{item.user}</div>
              <div style={{fontSize:12,color:P.muted}}>{item.action} · {item.time}</div>
            </div>
          ))}</div> : <div style={{fontSize:13,color:P.muted}}>No family activity yet.</div>}
        </Panel>}
      />
    </div>
  );
}
