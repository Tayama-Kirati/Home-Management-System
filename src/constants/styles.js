import { P } from './palette';

export const inp = {
  border:`1px solid #d9e4ef`,borderRadius:10,padding:"10px 13px",fontSize:13,
  background:"#fbfdff",color:P.navy,outline:"none",width:"100%",boxSizing:"border-box",
  transition:"border-color .15s, box-shadow .15s",
};
export const btn = {
  background:P.blue,color:"#fff",border:"none",borderRadius:10,
  padding:"10px 20px",fontWeight:700,fontSize:13,cursor:"pointer",
  boxShadow:"0 4px 12px rgba(37,99,168,.22)",
};
// Softer, tinted secondary actions so destructive/confirm buttons don't shout on every row.
export const danBtn = { ...btn, background:"#fdecea", color:P.danger, padding:"6px 12px", borderRadius:9, boxShadow:"none", border:"1px solid #f6d3cf" };
export const sucBtn = { ...btn, background:"#e5f4ec", color:P.success, padding:"6px 12px", borderRadius:9, boxShadow:"none", border:"1px solid #c9e8d6" };
export const card = {
  background:"#fff",borderRadius:16,padding:"20px 22px",marginBottom:14,
  border:`1px solid ${P.line}`,boxShadow:"0 1px 2px rgba(16,42,72,.04), 0 6px 20px rgba(16,42,72,.05)",
};
