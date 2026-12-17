import { useEffect, useMemo, useState } from "react";
import { Check, X, Search, Download, ChevronLeft, ChevronRight, WalletCards, ClipboardCheck, Fingerprint, ShieldCheck, UserRound, Mail, CalendarDays } from "lucide-react";
import { companies, dateKey, downloadCSV, duration, statusLabel, time24, type Employee, type RecordRow, type Correction } from "./data";

type Notice = (message: string) => void;
type Cell = string | number;
type ListingRow = { id: string; values: React.ReactNode[]; csv: Cell[] };
type Decision = "Pending" | "Approved" | "Rejected";
const money = (n: number) => "₹"+n.toLocaleString("en-IN", {maximumFractionDigits:2});
function useLocal<T>(key: string, initial: T) {
  const [value,setValue] = useState<T>(()=>{try { const existing=localStorage.getItem(key);return existing?JSON.parse(existing):initial; }catch{return initial;}});
  useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{}},[key,value]);
  return [value,setValue] as const;
}
function LocalBadge({value}:{value:string}) {return <span className={"module-badge "+(value==="Approved"?"success":value==="Rejected"?"danger":value==="Pending"?"warning":"")}>{value}</span>}
function Listing({title, subtitle, headers, items, file, notify, controls, empty="No matching records", searchable=true}:{
  title:string;subtitle?:string;headers:string[];items:ListingRow[];file:string;notify:Notice;controls?:React.ReactNode;empty?:string;searchable?:boolean
}) {
  const [search,setSearch]=useState(""),[pg,setPg]=useState(1);
  const filtered=useMemo(()=>items.filter(r=>r.csv.join(" ").toLowerCase().includes(search.toLowerCase())),[items,search]);
  const max=Math.max(1,Math.ceil(filtered.length/9)),p=Math.min(pg,max);
  return <section className="panel module-listing">
    <div className="panel-head"><div><h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div><button className="btn" onClick={()=>{downloadCSV(file,[headers,...filtered.map(r=>r.csv)]);notify("Demo report exported")}}><Download size={15}/> Export</button></div>
    <div className="module-toolbar">
      {searchable&&<label className="search-field"><Search size={16}/><input aria-label={"Search "+title.toLowerCase()} placeholder="Search records" value={search} onChange={e=>{setSearch(e.target.value);setPg(1)}}/></label>}
      {controls}
    </div>
    {filtered.length?<>
      <div className="table-scroll module-table-scroll"><table className="data-table module-table"><thead><tr>{headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{filtered.slice((p-1)*9,p*9).map(r=><tr key={r.id}>{r.values.map((v,i)=><td key={i} data-label={headers[i]}><div className="module-cell-value">{v}</div></td>)}</tr>)}</tbody></table></div>
      <div className="table-foot"><span>Showing {(p-1)*9+1}–{Math.min(p*9,filtered.length)} of {filtered.length} records · Demo</span><div className="flex items-center gap-2"><button className="btn" disabled={p===1} onClick={()=>setPg(p-1)}><ChevronLeft size={15}/> Previous</button><b>{p}</b><button className="btn" disabled={p===max} onClick={()=>setPg(p+1)}>Next <ChevronRight size={15}/></button></div></div>
    </>:<div className="module-empty"><Search size={24}/><b>{empty}</b><span>Change the search or selected company to review other demo records.</span></div>}
  </section>;
}
const employeeCell=(r:Employee)=><span className="module-person"><strong>{r.name}</strong><small>{r.id} · {r.role}</small></span>;
export function ApprovalWorkspace({category,people,rows,date,corrections,notify}:{category:string;people:Employee[];rows:RecordRow[];date:Date;corrections:Correction[];notify:Notice}) {
  const [decisions,setDecisions]=useLocal<Record<string,Decision>>("kp-v4-demo-approval-decisions",{});
  const [filter,setFilter]=useState("All");
  const day=dateKey(date);
  const known = new Map(people.map(p=>[p.id,p]));
  let requests: {id:string;person:Employee;detail:string}[]=[];
  if(category==="Overtime Approval") requests=rows.filter(r=>r.ot>0).map(r=>({id:"OT-"+day+"-"+r.id,person:r,detail:duration(r.ot)+" extra time candidate"}));
  else if(category==="Attendance Approval") requests=rows.filter(r=>r.status==="Absent"||r.status==="Late").map(r=>({id:"AT-"+day+"-"+r.id,person:r,detail:r.status==="Absent"?"Missing punch review":duration(r.late)+" late arrival review"}));
  else if(category==="Time Correction Approval") requests=corrections.filter(c=>c.date===day&&known.has(c.employeeId)).map(c=>({id:c.id,person:known.get(c.employeeId)!,detail:c.reason+" · local demo correction"}));
  else {
    requests=companies.map((_,i)=>people.find(p=>p.company===i)).filter((p):p is Employee=>!!p).map(p=>({id:category+"-"+p.id,person:p,detail:category==="Face Registration Approval"?"Sample enrollment request · metadata only":"Sample short permission request · 60 minutes"}));
  }
  const state=(id:string)=>decisions[id]??"Pending";
  function decide(id:string,value:Decision){setDecisions(old=>({...old,[id]:value}));notify("Demo request "+value.toLowerCase()+"; no actual attendance or payroll change");}
  const result=requests.filter(r=>filter==="All"||state(r.id)===filter);
  return <div className="space-y-4">
    <div className="summary-grid">{(["Pending","Approved","Rejected"] as Decision[]).map(label=><div className="panel summary" key={label}><span className={"metric-icon "+(label==="Approved"?"green":label==="Rejected"?"rose":"amber")}><ClipboardCheck size={21}/></span><div><p>{label} requests</p><strong>{requests.filter(r=>state(r.id)===label).length}</strong></div></div>)}</div>
    <Listing title={category+" requests"} subtitle="Demonstration review queue — decisions stay in this browser, not in live HR records." headers={["Employee","Company","Request","Status","Action"]} items={result.map(r=>({id:r.id,values:[employeeCell(r.person),companies[r.person.company],r.detail,<LocalBadge value={state(r.id)}/>,state(r.id)==="Pending"?<div className="module-action"><button className="btn" onClick={()=>decide(r.id,"Rejected")}><X size={14}/> Reject</button><button className="btn btn-primary" onClick={()=>decide(r.id,"Approved")}><Check size={14}/> Approve</button></div>:"—"],csv:[r.person.name,companies[r.person.company],r.detail,state(r.id),"Demo only"]}))} file={category.toLowerCase().replace(/ /g,"-")+".csv"} notify={notify} controls={<label className="select-wrap"><select aria-label="Approval status" value={filter} onChange={e=>setFilter(e.target.value)}>{["All","Pending","Approved","Rejected"].map(x=><option key={x}>{x}</option>)}</select></label>} empty="No requests for this selection"/>
    {category==="Face Registration Approval"&&<div className="module-note"><Fingerprint size={17}/> No face images, templates or real biometric data are collected by this prototype.</div>}
  </div>;
}

export function SalaryWorkspace({stage,rows,date,notify}:{stage:string;rows:RecordRow[];date:Date;notify:Notice}) {
  const [amount,setAmount]=useState(30000),[days,setDays]=useState(30),[payable,setPayable]=useState(25);
  const [prepared,setPrepared]=useState(false);
  const period=date.toLocaleDateString("en-IN",{month:"long",year:"numeric"});
  const meta:Record<string,{desc:string;label:string;value:string}>={
    "Prorated Salary":{desc:"Illustrative prorating calculator and attendance inputs.",label:"Prorated amount",value:"Awaiting HR rules"},
    "Calculate Salary":{desc:"Review employee attendance before calculating payroll.",label:"Calculated salary",value:"Not calculated"},
    "Projected Salary":{desc:"Review attendance inputs for projected monthly payroll.",label:"Projected salary",value:"Not projected"},
    "Final Salary":{desc:"Review final payroll readiness. No payment actions are available.",label:"Final salary",value:"Not finalized"},
    "Salary Paid History":{desc:"View recorded payment history once the payroll backend is connected.",label:"Payment status",value:"No payments recorded"},
    "Final Settlement":{desc:"Review potential settlement records when employee exit and payroll data are available.",label:"Settlement status",value:"No settlements recorded"},
  };
  const config=meta[stage];
  const history=stage==="Salary Paid History"||stage==="Final Settlement";
  return <div className="space-y-4">
    <div className="section-banner"><div className="banner-icon"><WalletCards size={25}/></div><div><h2>{period} · {stage}</h2><p>{config.desc} Demo only; no statutory payroll rules or payment processing.</p></div><LocalBadge value={prepared?"Draft reviewed":"Preview"}/></div>
    {stage==="Prorated Salary"&&<section className="panel module-calc"><div className="panel-head"><div><h2>Illustrative salary calculation</h2><p>Example: monthly amount × payable days ÷ period days. Actual company policy is not configured.</p></div></div><div className="module-input-grid"><label>Monthly amount (₹)<input type="number" min={0} value={amount} onChange={e=>setAmount(Math.max(0,Number(e.target.value)))}/></label><label>Period days<input type="number" min={1} max={31} value={days} onChange={e=>{const n=Math.min(31,Math.max(1,Math.floor(Number(e.target.value))));setDays(n);setPayable(p=>Math.min(p,n))}}/></label><label>Payable days<input type="number" min={0} max={days} value={payable} onChange={e=>setPayable(Math.min(days,Math.max(0,Number(e.target.value))))}/></label><div className="module-calc-result"><span>Example amount</span><strong>{money(amount*payable/days)}</strong></div></div></section>}
    <div className="summary-grid"><div className="panel summary"><span className="metric-icon indigo"><UserRound size={20}/></span><div><p>Employees in scope</p><strong>{rows.length}</strong></div></div><div className="panel summary"><span className="metric-icon green"><CalendarDays size={20}/></span><div><p>Sample hours today</p><strong>{Math.round(rows.reduce((s,r)=>s+r.minutes,0)/60)}</strong></div></div><div className="panel summary"><span className="metric-icon amber"><WalletCards size={20}/></span><div><p>{config.label}</p><strong className="module-summary-text">{config.value}</strong></div></div></div>
    <Listing title={stage+" register"} subtitle={history?"No actual salary payments or settlements have been recorded in this UI.":"Attendance inputs for the selected date. Financial values require approved company payroll data."} headers={["Employee","Company","Period","Work hours today",config.label,"Status"]} items={history?[]:rows.map(r=>({id:r.id,values:[employeeCell(r),companies[r.company],period,duration(r.minutes),"—",<LocalBadge value={prepared?"Draft reviewed":config.value}/>],csv:[r.name,companies[r.company],period,duration(r.minutes),"—",prepared?"Draft reviewed":config.value]}))} file={"demo-"+stage.toLowerCase().replace(/ /g,"-")+".csv"} notify={notify} controls={!history?<button className="btn" onClick={()=>{setPrepared(v=>!v);notify(prepared?"Draft review cleared":"Attendance input review marked in this preview")}}>{prepared?"Clear draft review":"Review demo inputs"}</button>:undefined} empty={history?config.value:"No employees in scope"}/>
  </div>;
}

export function PenaltyWorkspace({rows,date,notify,select}:{rows:RecordRow[];date:Date;notify:Notice;select:(e:Employee)=>void}) {
  const exceptions=rows.filter(r=>r.late>0||r.status==="Absent");
  return <Listing title="Attendance exceptions" subtitle="Penalty policies are not configured. No deduction has been calculated or applied." headers={["Employee","Date","Attendance status","Late by","Penalty","Action"]} items={exceptions.map(r=>({id:r.id,values:[employeeCell(r),dateKey(date),statusLabel(r.status),r.late?duration(r.late):"—",<LocalBadge value="Not configured"/>,<button className="text-link" onClick={()=>select(r)}>View details</button>],csv:[r.name,dateKey(date),statusLabel(r.status),r.late,"Not configured","Review only"]}))} file={"penalty-review-"+dateKey(date)+".csv"} notify={notify}/>;
}
export function AttendanceLogs({rows,date,notify}:{rows:RecordRow[];date:Date;notify:Notice}) {
  const events=rows.flatMap(r=>[["In",time24(r.inTime)],["Out",time24(r.outTime)]].filter(x=>x[1]!=="—").map(([type,time])=>({r,type,time})));
  return <Listing title="Biometric event preview" subtitle="Derived from sample attendance; not an actual or immutable device log." headers={["Employee","Company","Attendance date","Punch","Time","Source"]} items={events.map(({r,type,time})=>({id:r.id+type,values:[employeeCell(r),companies[r.company],dateKey(date),type,time,<LocalBadge value={r.correction?"Corrected sample":"eSSL demo"}/>],csv:[r.name,companies[r.company],dateKey(date),type,time,r.correction?"Corrected sample":"eSSL demo"]}))} file={"sample-attendance-logs-"+dateKey(date)+".csv"} notify={notify}/>;
}
export function SmsLogs({people,date,notify}:{people:Employee[];date:Date;notify:Notice}) {
  const examples=companies.map((_,i)=>people.find(p=>p.company===i)).filter((p):p is Employee=>!!p);
  return <Listing title="SMS notification preview" subtitle="No SMS provider is connected. Messages below are illustrative and have not been sent." headers={["Employee","Company","Date","Message type","Delivery status"]} items={examples.map(p=>({id:p.id,values:[employeeCell(p),companies[p.company],dateKey(date),"OTP notification example",<LocalBadge value="Not sent"/>],csv:[p.name,companies[p.company],dateKey(date),"OTP notification example","Not sent"]}))} file="sms-preview.csv" notify={notify}/>;
}
export function AdminProfile({notify}:{notify:Notice}) {
  const [profile,setProfile]=useLocal("kp-v4-profile",{name:"Super Admin",email:"",phone:""});
  const [draft,setDraft]=useState(profile);
  return <section className="panel module-profile"><div className="panel-head"><div><h2>Administrator profile</h2><p>Local demo profile only. This is not an authenticated account.</p></div><span className="admin-avatar">SA</span></div>
    <form className="form-grid" onSubmit={e=>{e.preventDefault();setProfile({...draft,name:draft.name.trim()});notify("Local demo profile saved")}}>
      <label>Display name<input required value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})}/></label>
      <label>Email (optional)<input type="email" value={draft.email} onChange={e=>setDraft({...draft,email:e.target.value})}/></label>
      <label>Mobile (optional)<input type="tel" value={draft.phone} onChange={e=>setDraft({...draft,phone:e.target.value})}/></label>
      <label>Role<input value="Group administrator · demo" readOnly/></label>
      <div className="module-note"><ShieldCheck size={18}/> SMS authentication and real role permissions are not connected.</div>
      <div className="flex justify-end gap-2"><button className="btn" type="button" onClick={()=>setDraft(profile)}>Cancel</button><button className="btn btn-primary" type="submit"><Check size={16}/> Save profile</button></div>
    </form>
  </section>;
}
