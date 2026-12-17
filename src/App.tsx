import { useState, useMemo, useEffect, useRef, type ReactNode } from "react";
import {
  Activity,
  ArrowDown,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Building2,
  CalendarDays,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  ClipboardCheck,
  Clock3,
  Download,
  Ellipsis,
  FileBarChart2,
  Filter,
  Fingerprint,
  LayoutDashboard,
  Menu,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  Users,
  WalletCards,
  X,
  UserRoundPlus,
  SlidersHorizontal,
  Wifi,
  WifiOff,
  CalendarCheck,
  FileSpreadsheet,
  BriefcaseBusiness,
  LogIn,
  LogOut,
  MoreHorizontal,
  MapPin,
  AlertCircle,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronUp,
  Info,
  CheckCheck,
  Send,
  Command,
  MonitorSmartphone,
  CalendarRange,
  Trash2,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import {
  companies,
  departments,
  seedEmployees,
  statuses,
  defaultShifts,
  attendance,
  totals,
  addDays,
  dateKey,
  fmtDate,
  sampleDate,
  downloadCSV,
  duration,
  type Employee,
  type RecordRow,
  type Shift,
  type Status,
  type Correction,
  isWorking,
  statusLabel,
  time24,
  shiftMinutes,
} from "./data";

const navGroups = [
  {
    label: "WORKSPACE",
    items: [
      ["Overview", LayoutDashboard],
      ["Attendance", Fingerprint],
      ["Employees", Users],
      ["Shifts & roster", CalendarClock],
      ["Leave & approvals", ClipboardCheck],
    ],
  },
  {
    label: "MANAGEMENT",
    items: [
      ["Payroll", WalletCards],
      ["Reports", FileBarChart2],
      ["Companies", Building2],
      ["Device sync", MonitorSmartphone],
    ],
  },
  { label: "PREFERENCES", items: [["Settings", Settings2]] },
] as const;
const pages = navGroups.flatMap((g) => g.items.map((x) => x[0]));
type Page = (typeof pages)[number];
const colors: Record<Status, string> = {
  "On time": "#2b9b79",
  Late: "#d99324",
  Absent: "#df6575",
  "On leave": "#8b75da",
  "Half day": "#d99128",
  "Week off": "#8996a9",
  Holiday: "#1593a6",
};
const avatarColors = [
  "#e8eafb",
  "#e3f1ec",
  "#fbe7d8",
  "#e9e4f4",
  "#dceaf8",
  "#f2e3e9",
  "#e7eddf",
];
const titles = [
  "Production",
  "Operations",
  "Maintenance",
  "Transport",
  "Engineering",
  "Human Resources",
  "Finance",
  "Administration",
];
function useStored<T>(key: string, def: T) {
  const [v, setV] = useState<T>(() => {
    try {
      const s = localStorage.getItem(key);
      return s ? JSON.parse(s) : def;
    } catch {
      return def;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch {}
  }, [key, v]);
  return [v, setV] as const;
}
function currentPage(): Page {
  const val = decodeURIComponent(location.hash.slice(1));
  return pages.includes(val as Page) ? (val as Page) : "Overview";
}
function Avatar({
  person,
  size = 36,
}: {
  person: { name: string; avatar: number };
  size?: number;
}) {
  return (
    <span
      className="avatar shrink-0"
      style={{
        width: size,
        height: size,
        background: avatarColors[person.avatar % 7],
        fontSize: size * 0.32,
      }}
    >
      {person.name
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s[0])
        .join("")
        .toUpperCase()}
    </span>
  );
}
function Badge({ status }: { status: Status | string }) {
  return (
    <span
      className={"status status-" + status.toLowerCase().replace(/\s+/g, "-")}
    >
      <i />
      {status}
    </span>
  );
}
function Btn({
  children,
  onClick,
  primary = false,
  className = "",
  type = "button",
  disabled = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  primary?: boolean;
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`btn ${primary ? "btn-primary" : ""} ${className}`}
    >
      {children}
    </button>
  );
}
function IconBtn({
  label,
  children,
  onClick,
  className = "",
}: {
  label: string;
  children: ReactNode;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      aria-label={label}
      title={label}
      className={"icon-btn " + className}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
function Panel({
  title,
  sub,
  action,
  children,
  className = "",
}: {
  title: string;
  sub?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={"panel " + className}>
      <div className="panel-head">
        <div className="min-w-0">
          <h2>{title}</h2>
          {sub && <p>{sub}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
function Empty({ label = "No matching records" }: { label?: string }) {
  return (
    <div className="empty">
      <Search size={24} />
      <h3>{label}</h3>
      <p>Try changing your search or filters.</p>
    </div>
  );
}
function Modal({
  title,
  sub,
  children,
  close,
  wide = false,
}: {
  title: string;
  sub?: string;
  children: ReactNode;
  close: () => void;
  wide?: boolean;
}) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [close]);
  return (
    <div className="overlay" onClick={close}>
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={"dialog " + (wide ? "max-w-3xl" : "max-w-lg")}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-5">
          <div>
            <h2 className="text-xl font-bold tracking-tight">{title}</h2>
            {sub && <p className="muted mt-1">{sub}</p>}
          </div>
          <IconBtn label="Close dialog" onClick={close}>
            <X size={19} />
          </IconBtn>
        </div>
        {children}
      </section>
    </div>
  );
}
function Metric({
  label,
  value,
  delta,
  icon: Icon,
  tone,
  active,
  onClick,
  detail,
}: {
  label: string;
  value: number;
  delta: number;
  icon: typeof Users;
  tone: string;
  active?: boolean;
  onClick: () => void;
  detail?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`metric ${active ? "metric-selected" : ""}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={"metric-icon " + tone}>
          <Icon size={19} strokeWidth={1.8} />
        </span>
        <ArrowUpRight className="metric-arrow" size={16} />
      </div>
      <p className="metric-label">{label}</p>
      <div className="flex items-end justify-between gap-1">
        <strong>{value.toLocaleString("en-IN")}</strong>
        {detail && <span className="metric-detail">{detail}</span>}
      </div>
      <p className="metric-foot">
        <span
          className={
            delta === 0 || tone === "purple"
              ? "neutral"
              : tone === "amber" || tone === "rose"
                ? delta > 0
                  ? "down"
                  : "up"
                : delta > 0
                  ? "up"
                  : "down"
          }
        >
          {delta > 0 ? (
            <ArrowUpRight size={12} />
          ) : delta < 0 ? (
            <ArrowDownRight size={12} />
          ) : null}
          {delta > 0 ? "+" : ""}
          {delta}
        </span>
        <span>vs. previous day</span>
      </p>
    </button>
  );
}
type Leave = {
  id: string;
  employee: string;
  company: number;
  type: string;
  start: string;
  days: number;
  status: "Pending" | "Approved" | "Rejected";
};
const seedLeave: Leave[] = [
  {
    id: "LV-101",
    employee: seedEmployees[3].id,
    company: 0,
    type: "Casual leave",
    start: "2026-12-18",
    days: 1,
    status: "Pending",
  },
  {
    id: "LV-102",
    employee: seedEmployees[80].id,
    company: 1,
    type: "Sick leave",
    start: "2026-12-19",
    days: 2,
    status: "Pending",
  },
  {
    id: "LV-103",
    employee: seedEmployees[125].id,
    company: 2,
    type: "Paid leave",
    start: "2026-12-21",
    days: 2,
    status: "Pending",
  },
  {
    id: "LV-104",
    employee: seedEmployees[198].id,
    company: 3,
    type: "Casual leave",
    start: "2026-12-17",
    days: 1,
    status: "Approved",
  },
  {
    id: "LV-105",
    employee: seedEmployees[275].id,
    company: 4,
    type: "Paid leave",
    start: "2026-12-22",
    days: 1,
    status: "Pending",
  },
];
export default function App() {
  const [page, setPage] = useState<Page>(currentPage),
    [navOpen, setNavOpen] = useState(false),
    [compact, setCompact] = useStored("kp-compact", false);
  const [people, setPeople] = useStored("kp-v2-people", seedEmployees),
    [shifts, setShifts] = useStored("kp-v2-shifts", defaultShifts),
    [leaves, setLeaves] = useStored("kp-v2-leave", seedLeave),
    [grace, setGrace] = useStored("kp-v2-grace", 10),
    [offline, setOffline] = useStored("kp-v2-offline", false);
  const [corrections,setCorrections] = useStored<Correction[]>("kp-v3-corrections", []);
  const [correctionDraft,setCorrectionDraft] = useState<Correction | null>(null);
  const [company, setCompany] = useState(-1),
    [date, setDate] = useState(sampleDate),
    [query, setQuery] = useState(""),
    [status, setStatus] = useState("All"),
    [dept, setDept] = useState("All"),
    [filterOpen, setFilterOpen] = useState(false),
    [period, setPeriod] = useState("Week"),
    [attendanceView, setAttendanceView] = useState("Daily"),
    [activityTab, setActivityTab] = useState("All"),
    [selected, setSelected] = useState<Employee | null>(null),
    [add, setAdd] = useState(false),
    [shiftEdit, setShiftEdit] = useState<Shift | null>(null),
    [toast, setToast] = useState(""),
    [alerts, setAlerts] = useState(false),
    [searchOpen, setSearchOpen] = useState(false),
    [searchTerm, setSearchTerm] = useState(""),
    [pg, setPg] = useState(1),
    [leaveFilter, setLeaveFilter] = useState("All");
  const [newName, setNewName] = useState(""),
    [newRole, setNewRole] = useState(""),
    [newCompany, setNewCompany] = useState(0),
    [newDept, setNewDept] = useState(departments[0]),
    [newShift, setNewShift] = useState("General");
  const timer = useRef<number | undefined>(undefined);
  const notify = (message: string) => {
    window.clearTimeout(timer.current);
    setToast(message);
    timer.current = window.setTimeout(() => setToast(""), 4000);
  };
  const go = (p: Page) => {
    setPage(p);
    history.pushState(null, "", "#" + encodeURIComponent(p));
    setNavOpen(false);
    setFilterOpen(false);
    setAlerts(false);
    setQuery("");
    setStatus("All");
    setDept("All");
    setPg(1);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  useEffect(() => {
    const handle = () => {
      setPage(currentPage());
      setFilterOpen(false);
      setAlerts(false);
      setQuery("");
      setStatus("All");
      setDept("All");
      setPg(1);
    };
    window.addEventListener("hashchange", handle);
    window.addEventListener("popstate", handle);
    return () => {
      window.removeEventListener("hashchange", handle);
      window.removeEventListener("popstate", handle);
    };
  }, []);
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setFilterOpen(false);
        setAlerts(false);
        setNavOpen(false);
      }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, []);
  useEffect(() => {
    setPg(1);
  }, [company, query, status, dept, date, attendanceView]);
  const scoped = useMemo(
    () => people.filter((e) => company === -1 || e.company === company),
    [people, company],
  );
  const rows = useMemo(
    () => scoped.map((e) => attendance(e, date, shifts, grace, corrections)),
    [scoped, date, shifts, grace, corrections],
  );
  const t = totals(rows),
    prev = totals(
      scoped.map((e) => attendance(e, addDays(date, -1), shifts, grace, corrections)),
    );
  const present = t.onTime + t.late,
    rate = t.total - t.weekOff - t.holiday ? Math.round(((present + t.half) / (t.total - t.weekOff - t.holiday)) * 1000) / 10 : 0;
  const filtered = useMemo(
    () =>
      rows.filter(
        (r) =>
          (status === "All" ||
            (status === "Present"
              ? ["On time", "Late"].includes(r.status)
              : r.status === status)) &&
          (dept === "All" || r.department === dept) &&
          [r.id, r.name, r.role, r.department]
            .join(" ")
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [rows, status, query, dept],
  );
  const selectedRow = selected
    ? attendance(selected, date, shifts, grace, corrections)
    : null;
  const pending = leaves.filter(
    (l) => l.status === "Pending" && (company === -1 || company === l.company),
  ).length;
  const showAttendance = (s = "All") => {
    go("Attendance");
    setStatus(s);
  };
  // Hash routing supports direct links and browser history.
  const exportRows = (data: RecordRow[] = filtered) => {
    downloadCSV("attendance-" + dateKey(date) + ".csv", [
      [
        "ID",
        "Employee",
        "Company",
        "Department",
        "Shift",
        "Check in",
        "Check out",
        "Break minutes",
        "Working minutes",
        "Late minutes",
        "OT candidate minutes",
        "Status",
        "Correction reason",
      ],
      ...data.map((r) => [
        r.id,
        r.name,
        companies[r.company],
        r.department,
        r.shift,
        r.inTime,
        r.outTime,
        r.breakMinutes,
        r.minutes,
        r.late,
        r.ot,
        r.status,
        r.correction ?? "",
      ]),
    ]);
    notify("Attendance CSV exported");
  };
  const exportMuster=()=>{
    const days=monthDays(date);
    downloadCSV("monthly-muster-"+dateKey(date).slice(0,7)+".csv",[["Employee ID","Name",...days.map(dateKey)],...filtered.map(e=>[e.id,e.name,...days.map(d=>attendance(e,d,shifts,grace,corrections).status)])]);
    notify("Monthly muster exported");
  };
  const trend = useMemo(
    () =>
      Array.from({ length: period === "Week" ? 7 : 15 }, (_, i) => {
        const day = addDays(date, i - (period === "Week" ? 6 : 14));
        const x = totals(scoped.map((e) => attendance(e, day, shifts, grace, corrections)));
        return {
          day: day.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
          }),
          onTime: x.onTime,
          late: x.late,
          half: x.half,
          absent: x.absent,
          leave: x.leave,
        };
      }),
    [date, scoped, period, shifts, grace, corrections],
  );
  const composition = [
    { name: "On time", value: t.onTime, color: colors["On time"] },
    { name: "Late", value: t.late, color: colors.Late },
    { name: "Half day", value: t.half, color: colors["Half day"] },
    { name: "Absent", value: t.absent, color: colors.Absent },
    { name: "On leave", value: t.leave, color: colors["On leave"] },
    { name: "Week off", value: t.weekOff, color: colors["Week off"] },
    { name: "Holiday", value: t.holiday, color: colors.Holiday },
  ];
  const trendsLegend = (
    <div className="legend">
      {composition
        .filter((x) => ["On time", "Late", "Absent"].includes(x.name))
        .map((x) => (
          <span key={x.name}>
            <i style={{ background: x.color }} />
            {x.name}
          </span>
        ))}
    </div>
  );
  const startAdd = () => {
    setNewCompany(company < 0 ? 0 : company);
    setNewName("");
    setNewRole("");
    setAdd(true);
  };
  const saveEmployee = () => {
    if (!newName.trim() || !newRole.trim()) return;
    setPeople((old) => [
      {
        id: "EMP-" + Date.now().toString().slice(-8),
        name: newName.trim(),
        company: newCompany,
        department: newDept,
        role: newRole.trim(),
        shift: newShift,
        avatar: old.length % 7,
      },
      ...old,
    ]);
    setAdd(false);
    notify("Employee added to local demo workspace");
  };
  const pageDesc: Record<Page, string> = {
    Overview: "Daily attendance register",
    Attendance: "Manage daily biometric logs and monthly attendance registers.",
    Employees: "Manage employee profiles across your group companies.",
    "Shifts & roster":
      "Configure working hours, rest periods and shift assignments.",
    "Leave & approvals": "Review employee requests and manage approvals.",
    Payroll: "Review attendance inputs before payroll processing.",
    Reports: "Explore insights and export attendance records.",
    Companies: "Manage the six companies in your group workspace.",
    "Device sync": "Track biometric gateways and offline synchronization.",
    Settings: "Configure attendance policies for this demo workspace.",
  };
  const dateControl = (
    <div className="date-control">
      <IconBtn
        label="Previous day"
        onClick={() => setDate((d) => addDays(d, -1))}
      >
        <ChevronLeft size={16} />
      </IconBtn>
      <label className="date-field">
        <CalendarDays size={15} />
        <span>{fmtDate(date)}</span>
        <input
          type="date"
          aria-label="Choose attendance date"
          value={dateKey(date)}
          onChange={(e) => {
            if (e.target.value) {
              const [y, m, d] = e.target.value.split("-").map(Number);
              setDate(new Date(y, m - 1, d));
            }
          }}
        />
      </label>
      <IconBtn label="Next day" onClick={() => setDate((d) => addDays(d, 1))}>
        <ChevronRight size={16} />
      </IconBtn>
    </div>
  );
  const statusCards = [
    {label:"All employees", value:t.total, key:"All", color:"#2463d6"},
    {label:"Present", value:present, key:"Present", color:"#18864c"},
    {label:"Not in", value:t.absent, key:"Absent", color:"#c84040"},
    {label:"Half day", value:t.half, key:"Half day", color:"#d58b16"},
    {label:"Leave", value:t.leave, key:"On leave", color:"#7952cb"},
    {label:"Week off", value:t.weekOff, key:"Week off", color:"#7c8799"},
    {label:"Holiday", value:t.holiday, key:"Holiday", color:"#168da5"},
  ];
  const summaryCards = <div className="attendance-summary" aria-label="Attendance status filters">
    {statusCards.map(card=><button key={card.key} className={"attendance-card "+(status===card.key?"chosen":"")} aria-pressed={status===card.key} onClick={()=>{setStatus(card.key);setAttendanceView("Daily")}}>
      <span className="attendance-card-label"><i style={{background:card.color}}/>{card.label}</span>
      <strong>{card.value.toLocaleString("en-IN")}</strong>

    </button>)}
  </div>;
  const beginCorrection = (p?: Employee) => {
    const employee = p || scoped[0];
    if (!employee) {notify("No employees in selected company");return;}
    const r = attendance(employee,date,shifts,grace,corrections);
    setCorrectionDraft({id:"COR-"+Date.now(),employeeId:employee.id,date:dateKey(date),status:r.status,inTime:time24(r.inTime)==="—"?"09:30":time24(r.inTime),outTime:time24(r.outTime)==="—"?"18:00":time24(r.outTime),breakMinutes:r.breakMinutes,reason:"",createdAt:new Date().toISOString()});
  };
  const saveCorrection = () => {
    if (!correctionDraft || !correctionDraft.reason.trim()) return;
    const d=correctionDraft;
    if(isWorking(d.status)){
      const a=shiftMinutes(d.inTime), b=shiftMinutes(d.outTime), elapsed=b<a?b+1440-a:b-a;
      if(!Number.isFinite(elapsed)||elapsed<=0||d.breakMinutes<0||d.breakMinutes>=elapsed){notify("Enter valid punch times and break duration");return;}
    }
    setCorrections(old=>[...old,{...d,reason:d.reason.trim()}]);
    setCorrectionDraft(null);
    notify("Demo attendance correction saved");
  };
  function Table({data}:{data:RecordRow[]}) {
    const pageSize = 9;
    const list = data.slice((pg-1)*pageSize, pg*pageSize);
    return <>
      <div className="table-scroll register-scroll">
        <table className="data-table attendance-table">
          <thead><tr><th>Employee</th><th>In</th><th>Out</th><th>Break</th><th>Work hrs</th><th>Status</th><th>Sub status</th><th>OT</th><th>Penalty</th><th className="table-log-heading">Logs</th></tr></thead>
          <tbody>{list.map(r=><tr key={r.id}>
            <td><button className="employee-link" onClick={()=>setSelected(r)}>
              <Avatar person={r} size={35}/><span><b>{r.name}</b><small>{r.role} <span className="employee-code">· {r.id}</span></small></span>
            </button></td>
            <td className={"punch-time "+(r.status==="Late"?"late-time":"")}>{time24(r.inTime)}</td>
            <td className="punch-time">{time24(r.outTime)}</td>
            <td className="punch-time">{duration(r.breakMinutes)}</td>
            <td className="worked-time">{duration(r.minutes)}</td>
            <td><button className={"register-status register-status-"+r.status.toLowerCase().replace(/ /g,"-")} aria-label={"Correct status for "+r.name} onClick={()=>beginCorrection(r)}><i/>{statusLabel(r.status)}<ChevronDown size={12}/></button></td>
            <td>{r.correction?<span className="record-note corrected">Corrected</span>:r.status==="Late"?<span className="record-note late-note">{r.late}m late</span>:<span className="empty-value">—</span>}</td>
            <td>{r.ot>0?<span className="ot-tag" title="Extra time candidate — pending policy approval">{duration(r.ot)}</span>:<span className="empty-value">—</span>}</td>
            <td><span className="empty-value" title="No penalty policy applied in the demo">—</span></td>
            <td><button className="log-link" onClick={()=>setSelected(r)}>{isWorking(r.status)?"View logs":"View details"}<ChevronRight size={13}/></button></td>
          </tr>)}</tbody>
        </table>
      </div>
      <div className="mobile-rows register-mobile-rows">{list.map(r=><button key={r.id} className="mobile-record" onClick={()=>setSelected(r)}>
        <div className="flex items-center gap-3"><Avatar person={r}/><span className="flex-1 text-left min-w-0"><b className="block truncate">{r.name}</b><small>{r.role} · {r.id}</small></span><span className={"register-status register-status-"+r.status.toLowerCase().replace(/ /g,"-")}><i/>{statusLabel(r.status)}</span></div>
        <div className="mobile-time"><span>In<b>{time24(r.inTime)}</b></span><span>Out<b>{time24(r.outTime)}</b></span><span>Break<b>{duration(r.breakMinutes)}</b></span><span>Work hrs<b>{duration(r.minutes)}</b></span></div>
        <div className="mobile-record-foot"><span>{r.correction?"Corrected":r.status==="Late"?r.late+"m late":r.shift+" shift"}</span><span>{isWorking(r.status)?"View logs":"View details"} <ChevronRight size={13}/></span></div>
      </button>)}</div>
      {!list.length&&<Empty/>}
      {data.length>0&&<div className="table-foot"><span>Showing {(pg-1)*pageSize+1}–{Math.min(pg*pageSize,data.length)} of {data.length} employees <span className="foot-separator">·</span> Demo records</span>
        <div className="flex gap-2 items-center"><Btn disabled={pg===1} onClick={()=>setPg(p=>p-1)}><ChevronLeft size={15}/>Previous</Btn><b className="page-num">{pg}</b><Btn disabled={pg*pageSize>=data.length} onClick={()=>setPg(p=>p+1)}>Next<ChevronRight size={15}/></Btn></div>
      </div>}
    </>;
  }
  const searchField = (
    <label className="search-field">
        <Search size={17} />
        <input
          placeholder="Search name or employee ID"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button aria-label="Clear search" onClick={() => setQuery("")}>
            <X size={14} />
          </button>
        )}
      </label>
  );
  const filterFields = (
    <>
      <label className="select-wrap">
        <SlidersHorizontal size={15} />
        <select
          aria-label="Filter status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {["All", "Present", ...statuses].map((s) => (
            <option key={s} value={s}>
              {s === "All" ? "All statuses" : s === "On time" ? "On time" : s === "Late" ? "Late arrival" : statusLabel(s)}
            </option>
          ))}
        </select>
        <ChevronDown size={14} />
      </label>
      <label className="select-wrap">
        <BriefcaseBusiness size={15} />
        <select
          aria-label="Filter department"
          value={dept}
          onChange={(e) => setDept(e.target.value)}
        >
          {["All", ...departments].map((s) => (
            <option key={s} value={s}>
              {s === "All" ? "All departments" : s}
            </option>
          ))}
        </select>
        <ChevronDown size={14} />
      </label>
    </>
  );
  const activeFilterCount = Number(status !== "All") + Number(dept !== "All");
  const filterBar = (
    <div className="filter-bar">{searchField}{filterFields}</div>
  );
  const registerToolbar = (
    <>
      <div className="register-toolbar">
        {searchField}
        <button type="button" className={"btn filter-toggle " + (filterOpen ? "is-open" : "")}
          aria-expanded={filterOpen} aria-controls="register-filters" onClick={()=>setFilterOpen(v=>!v)}>
          <Filter size={16}/> Filter {activeFilterCount>0 && <span className="filter-count">{activeFilterCount}</span>}
        </button>
        <div className="register-toolbar-end">
          <Btn onClick={()=>{setAttendanceView(attendanceView==="Daily"?"Monthly muster":"Daily");setStatus("All");setFilterOpen(false)}}>
            {attendanceView==="Daily"?<><CalendarRange size={16}/> Monthly muster <ArrowRight size={15}/></>:<><CalendarCheck size={16}/> Daily <ArrowRight size={15}/></>}
          </Btn>
        </div>
      </div>
      {filterOpen && <div className="register-filter-fields" id="register-filters">
        {filterFields}
        {activeFilterCount>0 && <button type="button" className="filter-reset" onClick={()=>{setStatus("All");setDept("All")}}>Clear filters</button>}
        <button type="button" className="filter-done" onClick={()=>setFilterOpen(false)}>Done <Check size={14}/></button>
      </div>}
      {attendanceView==="Monthly muster"&&<div className="muster-period"><CalendarRange size={16}/><strong>{date.toLocaleDateString("en-IN",{month:"long",year:"numeric"})}</strong><span>{filtered.length} employees</span></div>}
    </>
  );
  const mainChart = (
    <Panel
      title="Attendance trend"
      sub={
        fmtDate(addDays(date, period === "Week" ? -6 : -14)) +
        " – " +
        fmtDate(date)
      }
      action={
        <div className="segmented">
          {["Week", "15 days"].map((p) => (
            <button
              className={period === p ? "selected" : ""}
              key={p}
              onClick={() => setPeriod(p)}
            >
              {p}
            </button>
          ))}
        </div>
      }
      className="trend-panel"
    >
      <div className="chart-header">
        <div>
          <div className="flex items-baseline gap-2">
            <strong>{rate}%</strong>
            <span>attendance today</span>
          </div>
          <p className="muted">
            Included: on time, late and half-day employees
          </p>
        </div>
        {trendsLegend}
      </div>
      <div className="chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={trend}
            margin={{ left: -23, right: 4, top: 8, bottom: 2 }}
            barCategoryGap="25%"
            barGap={4}
          >
            <CartesianGrid
              vertical={false}
              stroke="#e9edf3"
              strokeDasharray="4 4"
            />
            <XAxis
              dataKey="day"
              tick={{ fill: "#7c8a9f", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickMargin={11}
            />
            <YAxis
              tick={{ fill: "#7c8a9f", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip
              cursor={{ fill: "#f3f5fb" }}
              contentStyle={{
                background: "#fff",
                border: "1px solid #e4e9f2",
                borderRadius: 10,
                boxShadow: "0 4px 20px #18283b18",
                fontSize: 12,
              }}
            />
            <Bar
              dataKey="onTime"
              name="On time"
              fill="#2b9b79"
              radius={[4, 4, 0, 0]}
              maxBarSize={24}
              isAnimationActive={false}
            />
            <Bar
              dataKey="late"
              name="Late"
              fill="#e5aa49"
              radius={[4, 4, 0, 0]}
              maxBarSize={24}
              isAnimationActive={false}
            />
            <Bar
              dataKey="absent"
              name="Absent"
              fill="#df6575"
              radius={[4, 4, 0, 0]}
              maxBarSize={24}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
  const distribution = (
    <Panel
      title="Attendance breakdown"
      sub="For selected date"
      className="distribution-panel"
    >
      <div className="donut-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={composition}
              dataKey="value"
              nameKey="name"
              innerRadius="72%"
              outerRadius="92%"
              paddingAngle={2}
              stroke="none"
              startAngle={90}
              endAngle={-270}
              isAnimationActive={false}
            >
              {composition.map((x) => (
                <Cell key={x.name} fill={x.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                borderRadius: 10,
                borderColor: "#e4e9f2",
                fontSize: 12,
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="donut-center">
          <strong>{rate}%</strong>
          <small>Attendance</small>
        </div>
      </div>
      <div className="composition">
        {composition.map((x) => (
          <button key={x.name} onClick={() => showAttendance(x.name)}>
            <span>
              <i style={{ background: x.color }} />
              {x.name}
            </span>
            <b>{x.value}</b>
            <small>
              {t.total ? ((x.value / t.total) * 100).toFixed(1) : 0}%
            </small>
            <ChevronRight size={13} />
          </button>
        ))}
      </div>
    </Panel>
  );
  const recent = rows
    .filter(
      (r) =>
        r.inTime !== "—" && (activityTab === "All" || r.status === activityTab),
    )
    .slice(0, 5);
  const activityPanel = (
    <Panel
      title="Recent activity"
      sub="Sample biometric events"
      action={
        <button className="text-link" onClick={() => go("Attendance")}>
          View all <ArrowRight size={13} />
        </button>
      }
      className="activity-panel"
    >
      <div className="activity-tabs">
        {["All", "On time", "Late"].map((s) => (
          <button
            key={s}
            className={activityTab === s ? "active" : ""}
            onClick={() => setActivityTab(s)}
          >
            {s === "All" ? "All events" : s}
          </button>
        ))}
      </div>
      <div className="activity-list">
        {recent.map((r) => (
          <button key={r.id} onClick={() => setSelected(r)}>
            <Avatar person={r} size={36} />
            <span className="flex-1 min-w-0">
              <b>{r.name}</b>
              <small>{r.department} · Check in</small>
            </span>
            <span className="activity-right">
              <b>{r.inTime}</b>
              <small style={{ color: colors[r.status] }}>
                <i style={{ background: colors[r.status] }} />
                {r.status}
              </small>
            </span>
          </button>
        ))}
        {!recent.length && <Empty label="No events" />}
      </div>
    </Panel>
  );
  const departmentPanel = (
    <Panel
      title="Department performance"
      sub="Attendance rate by department"
      action={
        <button className="text-link" onClick={() => go("Reports")}>
          View report <ArrowRight size={13} />
        </button>
      }
      className="department-panel"
    >
      <div className="department-grid">
        {titles.map((d) => {
          const x = totals(rows.filter((r) => r.department === d));
          const num = x.onTime + x.late + x.half;
          const pc = x.total ? Math.round((num / x.total) * 100) : 0;
          return (
            <button
              key={d}
              className="dept-cell"
              onClick={() => {
                go("Attendance");
                setDept(d);
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="dept-name">{d}</span>
                <ArrowUpRight size={14} className="text-slate-400" />
              </div>
              <div className="flex items-baseline gap-2 mt-2">
                <strong>
                  {num}
                  <small>/{x.total}</small>
                </strong>
                <span>{pc}%</span>
              </div>
              <div className="progress-track">
                <i style={{ width: pc + "%" }} />
              </div>
            </button>
          );
        })}
      </div>
    </Panel>
  );
  const isRegister = page === "Overview" || page === "Attendance";
  const title = page === "Overview" ? (dateKey(date) === dateKey(new Date()) ? "Today’s attendance" : "Daily attendance") : page === "Attendance" ? "Attendance register" : page;
  const notificationMenu = (
    <div className="notification-pop">
                  <div className="flex justify-between gap-2">
                    <b>Notifications</b>
                    <button
                      onClick={() => setAlerts(false)}
                      aria-label="Close notifications"
                    >
                      <X size={17} />
                    </button>
                  </div>
                  <button
                    className="notice"
                    onClick={() => {
                      setAlerts(false);
                      go("Leave & approvals");
                    }}
                  >
                    <ClipboardCheck size={20} />
                    <span>
                      <b>{pending} pending leave requests</b>
                      <small>Review demo approvals</small>
                    </span>
                    <ChevronRight size={14} />
                  </button>
                  <button
                    className="notice"
                    onClick={() => {
                      setAlerts(false);
                      go("Device sync");
                    }}
                  >
                    <Fingerprint size={20} />
                    <span>
                      <b>Device integration</b>
                      <small>Prototype — not connected</small>
                    </span>
                    <ChevronRight size={14} />
                  </button>
                </div>
  );
  return (
    <div className={`app ${compact ? "compact" : ""} ${isRegister ? "register-layout" : ""}`}>
      <div
        className={"sidebar-overlay " + (navOpen ? "visible" : "")}
        onClick={() => setNavOpen(false)}
      />
      <aside className={"sidebar " + (navOpen ? "open" : "")}>
        <div className="brand">
          <span className="brand-mark">
            <span />
            <span />
            <span />
            <span />
          </span>
          <span className="brand-copy">
            <strong>
              KANNAN<span> people</span>
            </strong>
            <small>GROUP WORKSPACE</small>
          </span>
          <button
            className="mobile-close"
            aria-label="Close menu"
            onClick={() => setNavOpen(false)}
          >
            <X size={20} />
          </button>
        </div>
        <button
          className="workspace"
          onClick={() => go("Companies")}
          title="Group companies"
        >
          <span className="workspace-icon">
            <Building2 size={19} />
          </span>
          <span className="workspace-copy">
            <b>Kannan Group</b>
            <small>6 companies</small>
          </span>
          <ChevronsUpDown size={15} className="workspace-chevron" />
        </button>
        <nav className="nav" aria-label="Main navigation">
          {navGroups.map((group) => (
            <div className="nav-group" key={group.label}>
              <p>{group.label}</p>
              {group.items.map(([name, Icon]) => (
                <button
                  title={name}
                  onClick={() => go(name)}
                  key={name}
                  className={page === name ? "active" : ""}
                >
                  <Icon size={19} strokeWidth={1.8} />
                  <span>{name === "Overview" ? "Dashboard" : name}</span>
                  {name === "Leave & approvals" && pending > 0 && (
                    <i>{pending}</i>
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          {isRegister&&<div className="register-utilities">
            <button type="button" title="Find an employee (Ctrl+K)" aria-label="Find an employee" onClick={()=>{setSearchTerm("");setSearchOpen(true);setAlerts(false)}}><Search size={18}/><span>Search</span></button>
            <button type="button" title="Notifications" aria-label="Notifications" aria-expanded={alerts} onClick={()=>setAlerts(v=>!v)}><Bell size={18}/><span>Alerts</span>{pending>0&&<i/>}</button>
          </div>}

          <button className="sync-card" onClick={() => go("Device sync")}>
            <span className={"sync-indicator " + (offline ? "offline" : "")}>
              <span />
            </span>
            <span className="sync-copy">
              <b>{offline ? "Offline demo mode" : "Gateway preview"}</b>
              <small>
                {offline ? "Events queued locally" : "eSSL LAN · simulated"}
              </small>
            </span>
            <ChevronRight size={14} />
          </button>
          <div className="side-profile">
            <span className="admin-avatar">SA</span>
            <span className="profile-copy">
              <b>Super Admin</b>
              <small>Group administrator</small>
            </span>
            <IconBtn
              label={compact ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setCompact(!compact)}
            >
              {compact ? (
                <PanelLeftOpen size={17} />
              ) : (
                <PanelLeftClose size={17} />
              )}
            </IconBtn>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="flex items-center gap-3 min-w-0">
            <button
              aria-label="Open menu"
              className="hamburger"
              onClick={() => setNavOpen(true)}
            >
              <Menu size={23} />
            </button>
            <div className="breadcrumbs">
              <span>Workspace</span>
              <ChevronRight size={14} />
              <b>{page === "Overview" ? "Dashboard" : page}</b>
            </div>
          </div>
          <div className="top-right">
            <button
              className="global-search"
              aria-label="Find an employee"
              onClick={() => {
                setSearchTerm("");
                setSearchOpen(true);
              }}
            >
              <Search size={17} />
              <span>Find an employee...</span>
              <kbd>Ctrl K</kbd>
            </button>
            <div className="divider-v" />
            <div className="relative">
              <IconBtn
                label="Notifications"
                onClick={() => setAlerts((v) => !v)}
                className="notification-button"
              >
                <Bell size={20} />
                {pending > 0 && <i />}
              </IconBtn>
              {alerts && (
                notificationMenu
              )}
            </div>
            <button
              className="top-profile"
              onClick={() => go("Settings")}
              aria-label="Admin settings"
            >
              <span className="admin-avatar">SA</span>
              <span>
                <b>Super Admin</b>
                <small>Administrator</small>
              </span>
              <ChevronDown size={15} />
            </button>
          </div>
        </header>
        {isRegister&&alerts&&<div className="register-alerts">{notificationMenu}</div>}
        <main className="content" key={page}>
          <div className={"page-head "+(isRegister?"attendance-page-head":"")}>
            <div className="min-w-0">
              <h1>{title}</h1>
              <p>{isRegister ? new Intl.DateTimeFormat("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(date) : pageDesc[page]}</p>
            </div>
            <div className="page-actions">
              <label className="select-wrap company-select">
                <Building2 size={17} />
                <select
                  aria-label="Select company"
                  value={company}
                  onChange={(e) => setCompany(+e.target.value)}
                >
                  <option value={-1}>All companies</option>
                  {companies.map((c, i) => (
                    <option key={c} value={i}>
                      {c}
                    </option>
                  ))}
                </select>
                <ChevronDown size={15} />
              </label>
              {(page === "Overview" ||
                page === "Attendance" ||
                page === "Reports" ||
                page === "Payroll") &&
                dateControl}
              {page === "Employees" ? <Btn primary onClick={startAdd}><Plus size={16}/> Add employee</Btn> : isRegister ? <>
                <Btn onClick={()=>attendanceView==="Monthly muster"?exportMuster():exportRows(filtered)}><Download size={16}/> Download</Btn>
                <Btn primary onClick={()=>beginCorrection()}><ClipboardCheck size={16}/> Add correction</Btn>
              </> : page === "Reports" ? <Btn primary onClick={()=>exportRows(filtered)}><Download size={16}/> Export</Btn> : null}
            </div>
          </div>
          {isRegister && (
            <div className="attendance-desk animate-enter">
              {summaryCards}
              <section className="panel corporate-register">
                {registerToolbar}
                {attendanceView==="Daily"?<Table data={filtered}/>:<Muster rows={filtered} date={date} shifts={shifts} grace={grace} corrections={corrections} select={setSelected}/>}
              </section>
              <div className="register-note"><span><Info size={14}/> Demo data · Biometric attendance preview · OT requires approval</span><button onClick={()=>go("Reports")}>Attendance analytics <ArrowRight size={14}/></button></div>
            </div>
          )}
          {page === "Employees" && (
            <Panel
              title="Employee directory"
              sub={scoped.length + " employees in selected workspace"}
              action={
                <Btn
                  onClick={() => {
                    downloadCSV("employees.csv", [
                      ["ID", "Name", "Company", "Department", "Role", "Shift"],
                      ...filtered.map((e) => [
                        e.id,
                        e.name,
                        companies[e.company],
                        e.department,
                        e.role,
                        e.shift,
                      ]),
                    ]);
                    notify("Directory exported");
                  }}
                >
                  <Download size={15} /> Export directory
                </Btn>
              }
            >
              {filterBar}
              <div className="employee-grid">
                {filtered.slice((pg - 1) * 12, pg * 12).map((e) => (
                  <button
                    className="employee-card"
                    key={e.id}
                    onClick={() => setSelected(e)}
                  >
                    <div className="flex justify-between items-start">
                      <Avatar person={e} size={53} />
                      <Badge status={e.status} />
                    </div>
                    <h3>{e.name}</h3>
                    <p>{e.role}</p>
                    <div className="employee-card-info">
                      <span>
                        <Building2 size={14} />
                        {companies[e.company]}
                      </span>
                      <span>
                        <BriefcaseBusiness size={14} />
                        {e.department}
                      </span>
                      <span>
                        <Clock3 size={14} />
                        {e.shift} shift
                      </span>
                    </div>
                    <div className="employee-card-footer">
                      <span>{e.id}</span>
                      <ArrowRight size={16} />
                    </div>
                  </button>
                ))}
              </div>
              {!filtered.length && <Empty />}
              <div className="table-foot">
                <span>{filtered.length} matching employees</span>
                <div className="flex items-center gap-2">
                  <Btn disabled={pg === 1} onClick={() => setPg((p) => p - 1)}>
                    <ChevronLeft size={14} /> Prev
                  </Btn>
                  <b>{pg}</b>
                  <Btn
                    disabled={pg * 12 >= filtered.length}
                    onClick={() => setPg((p) => p + 1)}
                  >
                    Next <ChevronRight size={14} />
                  </Btn>
                </div>
              </div>
            </Panel>
          )}
          {page === "Shifts & roster" && (
            <div className="space-y-5">
              <div className="section-banner">
                <div className="banner-icon">
                  <CalendarClock size={25} />
                </div>
                <div>
                  <h2>Shift policies</h2>
                  <p>
                    General office hours: 9:30 AM – 6:00 PM · {grace}-minute
                    grace period. Configurable demo rules.
                  </p>
                </div>
                <Btn
                  primary
                  onClick={() =>
                    setShiftEdit({
                      name: "",
                      start: "09:30",
                      end: "18:00",
                      breakMinutes: 60,
                      type: "Fixed",
                    })
                  }
                >
                  <Plus size={16} /> Add shift
                </Btn>
              </div>
              <div className="simple-grid">
                {shifts.map((s, i) => (
                  <div className="panel shift-card" key={s.name}>
                    <div className="flex justify-between">
                      <span
                        className={
                          "metric-icon " +
                          ["indigo", "green", "amber", "purple"][i % 4]
                        }
                      >
                        <Clock3 size={21} />
                      </span>
                      <span className="subtle-tag">{s.type}</span>
                    </div>
                    <h3>{s.name} shift</h3>
                    <strong>
                      {s.start} <span>—</span> {s.end}
                    </strong>
                    <p>Break allowance · {s.breakMinutes} min</p>
                    <div className="card-bottom">
                      <span>
                        <Users size={15} />
                        {scoped.filter((e) => e.shift === s.name).length}{" "}
                        employees
                      </span>
                      <Btn onClick={() => setShiftEdit({ ...s })}>
                        Edit shift
                      </Btn>
                    </div>
                  </div>
                ))}
              </div>
              <Panel
                title="Department lunch break policy"
                sub="Department-based timing is required; example values below are for review"
              >
                <div className="department-grid">
                  {departments.map((d, i) => (
                    <div className="dept-cell" key={d}>
                      <span className="dept-name">{d}</span>
                      <strong className="block mt-2">
                        {[30, 45, 30, 45, 60, 60, 60, 60][i]} min
                      </strong>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
          )}
          {page === "Leave & approvals" && (
            <div className="space-y-5">
              <div className="summary-grid">
                {["Pending", "Approved", "Rejected"].map((s, i) => (
                  <div className="panel summary" key={s}>
                    <span
                      className={"metric-icon " + ["amber", "green", "rose"][i]}
                    >
                      <ClipboardCheck size={21} />
                    </span>
                    <div>
                      <p>{s} requests</p>
                      <strong>
                        {
                          leaves.filter(
                            (l) =>
                              l.status === s &&
                              (company === -1 || l.company === company),
                          ).length
                        }
                      </strong>
                    </div>
                  </div>
                ))}
              </div>
              <Panel
                title="Leave requests"
                sub="Local demo approval workflow"
                action={
                  <label className="select-wrap">
                    <select
                      aria-label="Leave status"
                      value={leaveFilter}
                      onChange={(e) => setLeaveFilter(e.target.value)}
                    >
                      {["All", "Pending", "Approved", "Rejected"].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                    <ChevronDown size={14} />
                  </label>
                }
              >
                <div className="leave-list">
                  {leaves
                    .filter(
                      (l) =>
                        (company === -1 || l.company === company) &&
                        (leaveFilter === "All" || l.status === leaveFilter),
                    )
                    .map((l) => {
                      const e = people.find((p) => p.id === l.employee);
                      return (
                        <div className="leave-row" key={l.id}>
                          <Avatar
                            person={e || { name: "Employee", avatar: 0 }}
                            size={45}
                          />
                          <div className="flex-1 min-w-[130px]">
                            <b>{e?.name || l.employee}</b>
                            <small>
                              {companies[l.company]} · {l.id}
                            </small>
                          </div>
                          <div className="leave-type">
                            <b>{l.type}</b>
                            <small>
                              {l.start} · {l.days} day(s)
                            </small>
                          </div>
                          <Badge status={l.status} />
                          {l.status === "Pending" && (
                            <div className="flex gap-2">
                              <Btn
                                onClick={() => {
                                  setLeaves((old) =>
                                    old.map((x) =>
                                      x.id === l.id
                                        ? { ...x, status: "Rejected" }
                                        : x,
                                    ),
                                  );
                                  notify("Demo request rejected");
                                }}
                              >
                                <X size={15} /> Reject
                              </Btn>
                              <Btn
                                primary
                                onClick={() => {
                                  setLeaves((old) =>
                                    old.map((x) =>
                                      x.id === l.id
                                        ? { ...x, status: "Approved" }
                                        : x,
                                    ),
                                  );
                                  notify("Demo request approved");
                                }}
                              >
                                <Check size={15} /> Approve
                              </Btn>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  {!leaves.some(
                    (l) =>
                      (company === -1 || l.company === company) &&
                      (leaveFilter === "All" || l.status === leaveFilter),
                  ) && <Empty label="No requests" />}
                </div>
              </Panel>
            </div>
          )}
          {page === "Payroll" && (
            <div className="space-y-5">
              <div className="section-banner">
                <div className="banner-icon">
                  <WalletCards size={25} />
                </div>
                <div>
                  <h2>
                    {date.toLocaleDateString("en-IN", {
                      month: "long",
                      year: "numeric",
                    })}{" "}
                    payroll preparation
                  </h2>
                  <p>
                    Attendance inputs only. Real payable days, salary and
                    statutory deductions are not calculated.
                  </p>
                </div>
                <Badge status="Draft" />
              </div>
              <div className="summary-grid">
                {[
                  [t.total, "Employees in scope"],
                  [
                    Math.round(rows.reduce((s, r) => s + r.minutes, 0) / 60),
                    "Working hours today",
                  ],
                  [
                    Math.round(rows.reduce((s, r) => s + r.ot, 0) / 60),
                    "Potential extra hours",
                  ],
                ].map(([v, l]) => (
                  <div key={l} className="panel summary">
                    <span className="metric-icon indigo">
                      <WalletCards size={20} />
                    </span>
                    <div>
                      <p>{l}</p>
                      <strong>{v}</strong>
                    </div>
                  </div>
                ))}
              </div>
              <Panel
                title="Payroll input checklist"
                sub="Review attendance before any payroll calculation"
              >
                <div className="pay-steps">
                  {[
                    "Review daily attendance",
                    "Resolve late / missing punches",
                    "Approve eligible overtime",
                    "Finalize payroll with backend",
                  ].map((s, i) => (
                    <div key={s} className="pay-step">
                      <span>{i + 1}</span>
                      <div>
                        <b>{s}</b>
                        <p>
                          {i === 0
                            ? "View demo attendance register"
                            : "Requires company policy and backend integration"}
                        </p>
                      </div>
                      {i === 0 ? (
                        <Btn onClick={() => go("Attendance")}>
                          Review <ArrowRight size={14} />
                        </Btn>
                      ) : (
                        <span className="subtle-tag">Planned</span>
                      )}
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
          )}
          {page === "Reports" && (
            <div className="space-y-5">
              <div className="dashboard-split">
                {mainChart}
                {distribution}
              </div>
              {departmentPanel}
              <Panel
                title="Export reports"
                sub="CSV exports use currently selected company and date"
              >
                <div className="simple-grid report-grid">
                  {[
                    ["Daily attendance", "Detailed punch and employee records"],
                    ["Department summary", "Headcount and status breakdown"],
                    ["Monthly muster", "Daily status for each employee"],
                  ].map(([name, desc], i) => (
                    <button
                      key={name}
                      className="report-card"
                      onClick={() => {
                        if (i === 0) exportRows(rows);
                        else if (i === 1) {
                          downloadCSV("department-summary.csv", [
                            [
                              "Department",
                              "Total",
                              "Present (full day)",
                              "Late (subset)",
                              "Half day",
                              "Not in",
                              "Leave",
                              "Week off",
                              "Holiday",
                            ],
                            ...departments.map((d) => {
                              const x = totals(
                                rows.filter((r) => r.department === d),
                              );
                              return [
                                d,
                                x.total,
                                x.onTime + x.late,
                                x.late,
                                x.half,
                                x.absent,
                                x.leave,
                                x.weekOff,
                                x.holiday,
                              ];
                            }),
                          ]);
                          notify("Department summary exported");
                        } else {
                          const dates = monthDays(date);
                          downloadCSV("monthly-muster.csv", [
                            ["Employee ID", "Name", ...dates.map(dateKey)],
                            ...scoped.map((e) => [
                              e.id,
                              e.name,
                              ...dates.map(
                                (d) => attendance(e, d, shifts, grace, corrections).status,
                              ),
                            ]),
                          ]);
                          notify("Monthly muster exported");
                        }
                      }}
                    >
                      <span className="metric-icon indigo">
                        <FileSpreadsheet size={24} />
                      </span>
                      <div>
                        <h3>{name}</h3>
                        <p>{desc}</p>
                      </div>
                      <Download size={18} />
                    </button>
                  ))}
                </div>
              </Panel>
            </div>
          )}
          {page === "Companies" && (
            <div className="simple-grid">
              {companies.map((c, i) => {
                const n = people.filter((p) => p.company === i).length;
                return (
                  <div className="panel company-card" key={c}>
                    <div className="flex justify-between items-start">
                      <span className="company-symbol">
                        {c
                          .split(" ")
                          .filter((x) => x !== "Kannan")
                          .slice(0, 2)
                          .map((x) => x[0])
                          .join("")}
                      </span>
                      <span className="subtle-tag">Company {i + 1}</span>
                    </div>
                    <h3>{c}</h3>
                    <p>
                      <MapPin size={14} /> Group workspace
                    </p>
                    <div className="company-count">
                      <Users size={18} />
                      <strong>{n}</strong>
                      <span>employees</span>
                    </div>
                    <Btn
                      onClick={() => {
                        setCompany(i);
                        go("Employees");
                      }}
                    >
                      View workforce <ArrowRight size={15} />
                    </Btn>
                  </div>
                );
              })}
            </div>
          )}
          {page === "Device sync" && (
            <div className="space-y-5">
              <div className="section-banner">
                <div className="banner-icon">
                  {offline ? <WifiOff size={25} /> : <Wifi size={25} />}
                </div>
                <div>
                  <h2>
                    {offline
                      ? "Offline synchronization simulation"
                      : "Biometric gateway simulation"}
                  </h2>
                  <p>
                    Mock status only — physical eSSL model and LAN connection
                    are not verified.
                  </p>
                </div>
                <Btn
                  onClick={() => {
                    setOffline((v) => !v);
                    notify(
                      offline
                        ? "Demo sync restored"
                        : "Demo offline mode enabled",
                    );
                  }}
                >
                  {offline ? <Wifi size={15} /> : <WifiOff size={15} />}{" "}
                  {offline ? "Go online" : "Simulate offline"}
                </Btn>
              </div>
              <div className="summary-grid">
                {[
                  [6, "Demo gateways"],
                  [offline ? 6 : 0, "Offline gateways"],
                  [offline ? 48 : 0, "Queued sample events"],
                ].map(([v, l]) => (
                  <div className="panel summary" key={l}>
                    <span className="metric-icon indigo">
                      <Fingerprint size={21} />
                    </span>
                    <div>
                      <p>{l}</p>
                      <strong>{v}</strong>
                    </div>
                  </div>
                ))}
              </div>
              <Panel
                title="Gateway inventory"
                sub="LAN device integration planned"
              >
                <div className="leave-list">
                  {companies
                    .filter((_, i) => company === -1 || company === i)
                    .map((c) => (
                      <div className="leave-row" key={c}>
                        <span className="metric-icon indigo">
                          <Fingerprint size={23} />
                        </span>
                        <div className="flex-1">
                          <b>{c}</b>
                          <small>Demo eSSL gateway · LAN</small>
                        </div>
                        <Badge status={offline ? "Offline" : "Online"} />
                        <span className="subtle-tag">
                          {offline ? "8 pending events" : "0 pending events"}
                        </span>
                      </div>
                    ))}
                </div>
              </Panel>
            </div>
          )}
          {page === "Settings" && (
            <div className="settings-layout">
              <Panel
                title="Attendance policy"
                sub="Changes are stored in this browser only"
              >
                <div className="settings-row">
                  <div>
                    <b>Late arrival grace period</b>
                    <p>Default threshold after scheduled start</p>
                  </div>
                  <select
                    aria-label="Grace minutes"
                    className="input-control"
                    value={grace}
                    onChange={(e) => {
                      setGrace(+e.target.value);
                      notify("Local grace period updated");
                    }}
                  >
                    {[0, 5, 10, 15, 20, 30].map((n) => (
                      <option key={n} value={n}>
                        {n} minutes
                      </option>
                    ))}
                  </select>
                </div>
                {[
                  ["General office timing", "9:30 AM – 6:00 PM"],
                  ["Afternoon half day", "1:00 PM – 6:00 PM"],
                  ["Lunch policy", "Department-based"],
                  ["Attendance source", "Biometric only"],
                  ["Authentication", "Mobile SMS OTP (planned)"],
                ].map(([a, b]) => (
                  <div className="settings-row" key={a}>
                    <div>
                      <b>{a}</b>
                    </div>
                    <span className="subtle-tag">{b}</span>
                  </div>
                ))}
              </Panel>
              <Panel title="Demo workspace" sub="Local settings and data">
                <div className="settings-row">
                  <div>
                    <b>Offline simulation</b>
                    <p>Show mock queued events</p>
                  </div>
                  <button
                    role="switch"
                    aria-checked={offline}
                    className={"toggle " + (offline ? "on" : "")}
                    onClick={() => setOffline((v) => !v)}
                  >
                    <i />
                  </button>
                </div>
                <div className="settings-row">
                  <div>
                    <b>Reset sample data</b>
                    <p>Reset local demo changes, not server data.</p>
                  </div>
                  <Btn
                    onClick={() => {
                      if (
                        window.confirm(
                          "Reset all local demo employees, shifts and approvals?",
                        )
                      ) {
                        setPeople(seedEmployees);
                        setShifts(defaultShifts);
                        setLeaves(seedLeave);
                        setGrace(10);
                        setOffline(false);
                        setCorrections([]);
                        notify("Demo data reset");
                      }
                    }}
                  >
                    <Trash2 size={15} /> Reset
                  </Btn>
                </div>
                <div className="security-note">
                  <ShieldCheck size={21} />
                  <p>
                    <b>Prototype environment</b>
                    <br />
                    Backend authorization, SMS OTP, device integration and
                    persistent payroll processing are not implemented.
                  </p>
                </div>
              </Panel>
            </div>
          )}
          {!isRegister&&<footer className="footer">
            <span>Kannan People · Workforce management</span>
            <span>UI prototype · Demonstration data only</span>
          </footer>}
        </main>
      </div>
      {selected && selectedRow && (
        <div
          className="overlay drawer-overlay"
          onClick={() => setSelected(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Employee details"
            className="drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-top">
              <div>
                <span className="muted">Employee profile</span>
                <h2>Attendance details</h2>
              </div>
              <IconBtn
                label="Close employee details"
                onClick={() => setSelected(null)}
              >
                <X size={21} />
              </IconBtn>
            </div>
            <div className="drawer-profile">
              <Avatar person={selected} size={62} />
              <div>
                <h3>{selected.name}</h3>
                <p>{selected.role}</p>
                <span>{selected.id}</span>
              </div>
              <Badge status={selectedRow.status} />
            </div>
            <div className="drawer-section">
              <h3>Employee information</h3>
              {[
                ["Company", companies[selected.company]],
                ["Department", selected.department],
                ["Shift", selected.shift],
                ["Date", fmtDate(date)],
              ].map(([a, b]) => (
                <div className="drawer-detail" key={a}>
                  <span>{a}</span>
                  <b>{b}</b>
                </div>
              ))}
            </div>
            <div className="drawer-section">
              <h3>Attendance punch summary</h3>
              <div className="punch-item">
                <span className="metric-icon green">
                  <LogIn size={19} />
                </span>
                <div>
                  <b>First check-in</b>
                  <small>{selectedRow.correction?"Corrected demo record":"eSSL device · sample"}</small>
                </div>
                <strong>{selectedRow.inTime}</strong>
              </div>
              <div className="punch-item">
                <span className="metric-icon indigo">
                  <LogOut size={19} />
                </span>
                <div>
                  <b>Last check-out</b>
                  <small>{selectedRow.correction?"Corrected demo record":"eSSL device · sample"}</small>
                </div>
                <strong>{selectedRow.outTime}</strong>
              </div>
              <div className="summary-grid drawer-metrics">
                <div>
                  <span>Net work</span>
                  <b>{duration(selectedRow.minutes)}</b>
                </div>
                <div>
                  <span>Break</span>
                  <b>{duration(selectedRow.breakMinutes)}</b>
                </div>
                <div>
                  <span>Extra time</span>
                  <b>{selectedRow.ot} min</b>
                </div>
              </div>
            </div>
            {corrections.filter(c=>c.employeeId===selected.id&&c.date===dateKey(date)).length>0&&<div className="drawer-section"><h3>Demo correction history</h3>{corrections.filter(c=>c.employeeId===selected.id&&c.date===dateKey(date)).slice().reverse().map(c=><div className="punch-item" key={c.id}><span className="metric-icon indigo"><ClipboardCheck size={18}/></span><div><b>{statusLabel(c.status)}</b><small>{c.reason}</small><small>{new Date(c.createdAt).toLocaleString("en-IN")}</small></div></div>)}</div>}
            <div className="security-note">
              <ShieldCheck size={20} />
              <p>
                Raw biometric records remain protected in production. This is
                simulated attendance information.
              </p>
            </div>
            <Btn primary className="w-full mt-4" onClick={()=>beginCorrection(selected)}><ClipboardCheck size={16}/> Add attendance correction</Btn>
            <Btn
              className="w-full mt-2"
              onClick={() => exportRows([selectedRow])}
            >
              <Download size={16} />
              Export employee attendance
            </Btn>
          </section>
        </div>
      )}
      {correctionDraft&&<Modal title="Attendance correction" sub="Admin demo · original sample punches are preserved" close={()=>setCorrectionDraft(null)}>
        <form className="form-grid" onSubmit={e=>{e.preventDefault();saveCorrection()}}>
          <label>Employee<select required value={correctionDraft.employeeId} onChange={e=>{const emp=scoped.find(p=>p.id===e.target.value);if(emp)beginCorrection(emp)}}>
            {scoped.map(p=><option key={p.id} value={p.id}>{p.name} · {p.id}</option>)}
          </select></label>
          <label>Date<input value={fmtDate(date)} readOnly/></label>
          <label>Attendance status<select aria-label="Attendance status" value={correctionDraft.status} onChange={e=>setCorrectionDraft({...correctionDraft,status:e.target.value as Status})}>{statuses.map(s=><option key={s} value={s}>{s==="On time"?"Present (on time)":s==="Late"?"Present (late)":statusLabel(s)}</option>)}</select></label>
          {isWorking(correctionDraft.status)&&<><div className="grid grid-cols-2 gap-3"><label>In time<input required type="time" value={correctionDraft.inTime} onChange={e=>setCorrectionDraft({...correctionDraft,inTime:e.target.value})}/></label><label>Out time<input required type="time" value={correctionDraft.outTime} onChange={e=>setCorrectionDraft({...correctionDraft,outTime:e.target.value})}/></label></div>
          <label>Break minutes<input required type="number" min="0" max="720" value={correctionDraft.breakMinutes} onChange={e=>setCorrectionDraft({...correctionDraft,breakMinutes:+e.target.value})}/></label></>}
          <label>Reason for correction<textarea required rows={3} value={correctionDraft.reason} placeholder="e.g. Biometric punch missing" onChange={e=>setCorrectionDraft({...correctionDraft,reason:e.target.value})}/></label>
          <div className="correction-note"><ShieldCheck size={17}/> This is a local demo correction, not a real attendance or payroll record.</div>
          <div className="flex justify-end gap-2"><Btn onClick={()=>setCorrectionDraft(null)}>Cancel</Btn><Btn primary type="submit"><Check size={16}/> Save correction</Btn></div>
        </form>
      </Modal>}
      {add && (
        <Modal
          title="Add employee"
          sub="Create a profile in the local demo workspace"
          close={() => setAdd(false)}
        >
          <form
            className="form-grid"
            onSubmit={(e) => {
              e.preventDefault();
              saveEmployee();
            }}
          >
            <label>
              Full name
              <input
                autoFocus
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Asha Raman"
              />
            </label>
            <label>
              Designation
              <input
                required
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                placeholder="e.g. HR Executive"
              />
            </label>
            <label>
              Company
              <select
                value={newCompany}
                onChange={(e) => setNewCompany(+e.target.value)}
              >
                {companies.map((c, i) => (
                  <option key={c} value={i}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Department
              <select
                value={newDept}
                onChange={(e) => setNewDept(e.target.value)}
              >
                {departments.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </label>
            <label>
              Assigned shift
              <select
                value={newShift}
                onChange={(e) => setNewShift(e.target.value)}
              >
                {shifts.map((s) => (
                  <option key={s.name}>{s.name}</option>
                ))}
              </select>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Btn onClick={() => setAdd(false)}>Cancel</Btn>
              <Btn primary type="submit">
                <UserRoundPlus size={16} /> Add employee
              </Btn>
            </div>
          </form>
        </Modal>
      )}
      {shiftEdit && (
        <Modal
          title={shiftEdit.name ? "Edit shift" : "Add shift"}
          sub="Configure demo working hours"
          close={() => setShiftEdit(null)}
        >
          <form
            className="form-grid"
            onSubmit={(e) => {
              e.preventDefault();
              setShifts((old) =>
                old.some((s) => s.name === shiftEdit.name)
                  ? old.map((s) => (s.name === shiftEdit.name ? shiftEdit : s))
                  : [...old, shiftEdit],
              );
              setShiftEdit(null);
              notify("Shift saved locally");
            }}
          >
            <label>
              Shift name
              <input
                required
                readOnly={shifts.some((s) => s.name === shiftEdit.name)}
                value={shiftEdit.name}
                onChange={(e) =>
                  setShiftEdit({ ...shiftEdit, name: e.target.value })
                }
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label>
                Start
                <input
                  required
                  type="time"
                  value={shiftEdit.start}
                  onChange={(e) =>
                    setShiftEdit({ ...shiftEdit, start: e.target.value })
                  }
                />
              </label>
              <label>
                End
                <input
                  required
                  type="time"
                  value={shiftEdit.end}
                  onChange={(e) =>
                    setShiftEdit({ ...shiftEdit, end: e.target.value })
                  }
                />
              </label>
            </div>
            <label>
              Break minutes
              <input
                type="number"
                min="0"
                max="240"
                required
                value={shiftEdit.breakMinutes}
                onChange={(e) =>
                  setShiftEdit({ ...shiftEdit, breakMinutes: +e.target.value })
                }
              />
            </label>
            <label>
              Shift type
              <select
                value={shiftEdit.type}
                onChange={(e) =>
                  setShiftEdit({ ...shiftEdit, type: e.target.value })
                }
              >
                {["Fixed", "Rotational", "Overnight", "Flexible", "Split"].map(
                  (x) => (
                    <option key={x}>{x}</option>
                  ),
                )}
              </select>
            </label>
            <Btn primary type="submit">
              <Check size={17} /> Save shift
            </Btn>
          </form>
        </Modal>
      )}
      {searchOpen && (
        <Modal
          title="Find an employee"
          sub="Search profiles by name, ID or department"
          close={() => setSearchOpen(false)}
        >
          <label className="search-field large">
            <Search size={20} />
            <input
              autoFocus
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search workforce..."
            />
          </label>
          <div className="search-results">
            {scoped
              .filter((p) =>
                [p.name, p.id, p.department]
                  .join(" ")
                  .toLowerCase()
                  .includes(searchTerm.toLowerCase()),
              )
              .slice(0, 8)
              .map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setSearchOpen(false);
                    setSelected(p);
                  }}
                >
                  <Avatar person={p} />
                  <span className="flex-1">
                    <b>{p.name}</b>
                    <small>
                      {p.id} · {p.department}
                    </small>
                  </span>
                  <ChevronRight size={16} />
                </button>
              ))}
          </div>
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={20} />
          <span>{toast}</span>
          <button
            onClick={() => setToast("")}
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
function monthDays(date: Date) {
  return Array.from(
    { length: new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate() },
    (_, i) => new Date(date.getFullYear(), date.getMonth(), i + 1),
  );
}
function Muster({
  rows,
  date,
  shifts,
  grace,
  corrections,
  select,
}: {
  rows: RecordRow[];
  date: Date;
  shifts: Shift[];
  grace: number;
  corrections: Correction[];
  select: (p: Employee) => void;
}) {
  const [p, setP] = useState(1);
  useEffect(() => setP(1), [rows, date]);
  const days = monthDays(date);
  const abbr: Record<Status, string> = {
    "On time": "P",
    Late: "L",
    Absent: "A",
    "On leave": "LV",
    "Half day": "HD",
    "Week off":"WO",
    Holiday:"H",
  };
  return (
    <>
      <div className="muster-legend">
        {statuses.map((s) => (
          <span key={s}>
            <i style={{ background: colors[s] }} />
            {abbr[s]} — {s}
          </span>
        ))}
      </div>
      <div className="table-scroll">
        <table className="muster">
          <thead>
            <tr>
              <th>Employee</th>
              {days.map((d) => (
                <th key={dateKey(d)}>{d.getDate()}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice((p - 1) * 12, p * 12).map((e) => (
              <tr key={e.id}>
                <th>
                  <button onClick={() => select(e)}>
                    <Avatar person={e} size={27} />
                    {e.name}
                  </button>
                </th>
                {days.map((d) => {
                  const s = attendance(e, d, shifts, grace, corrections).status;
                  return (
                    <td key={dateKey(d)} title={fmtDate(d) + " · " + s}>
                      <span
                        style={{
                          color: colors[s],
                          background: colors[s] + "19",
                        }}
                      >
                        {abbr[s]}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && <Empty />}
      <div className="table-foot">
        <span>
          {rows.length} employees ·{" "}
          {date.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
        </span>
        <div className="flex items-center gap-2">
          <Btn disabled={p === 1} onClick={() => setP(p - 1)}>
            Prev
          </Btn>
          <b>{p}</b>
          <Btn disabled={p * 12 >= rows.length} onClick={() => setP(p + 1)}>
            Next
          </Btn>
        </div>
      </div>
    </>
  );
}
