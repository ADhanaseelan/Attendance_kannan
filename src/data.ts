export const companies = [
  "Kannan Blue Metals",
  "Nithil Innovations",
  "Kannan Infra Projects",
  "Kannan Ready Mix",
  "Kannan Logistics",
  "Group Services",
];
export const departments = [
  "Production",
  "Operations",
  "Maintenance",
  "Transport",
  "Engineering",
  "Human Resources",
  "Finance",
  "Administration",
];
export const statuses = [
  "On time",
  "Late",
  "Absent",
  "On leave",
  "Half day",
  "Week off",
  "Holiday",
] as const;
export type Status = (typeof statuses)[number];
export type Employee = {
  id: string;
  name: string;
  company: number;
  department: string;
  role: string;
  shift: string;
  avatar: number;
};
export type RecordRow = Employee & {
  status: Status;
  inTime: string;
  outTime: string;
  minutes: number;
  breakMinutes: number;
  correction?: string;
  late: number;
  ot: number;
};
export type Correction = {
  id: string;
  employeeId: string;
  date: string;
  status: Status;
  inTime: string;
  outTime: string;
  breakMinutes: number;
  reason: string;
  createdAt: string;
};
export const isWorking = (status: Status) => ["On time", "Late", "Half day"].includes(status);
export const time24 = (value: string) => {
  if (!value || value === "—") return "—";
  const match = /^(\d+):(\d+) (AM|PM)$/.exec(value);
  if (!match) return value;
  return String((Number(match[1]) % 12) + (match[3] === "PM" ? 12 : 0)).padStart(2, "0") + ":" + match[2];
};
export const statusLabel = (s: string) => ({ "On time": "Present", "Late": "Present", "Absent": "Not in", "On leave": "Leave", "Half day": "Half day", "Week off": "Week off", "Holiday": "Holiday" }[s] ?? s);
export type Shift = {
  name: string;
  start: string;
  end: string;
  breakMinutes: number;
  type: string;
};
export const defaultShifts: Shift[] = [
  {
    name: "General",
    start: "09:30",
    end: "18:00",
    breakMinutes: 60,
    type: "Fixed",
  },
  {
    name: "Morning",
    start: "06:00",
    end: "14:00",
    breakMinutes: 30,
    type: "Rotational",
  },
  {
    name: "Evening",
    start: "14:00",
    end: "22:00",
    breakMinutes: 30,
    type: "Rotational",
  },
  {
    name: "Night",
    start: "22:00",
    end: "06:00",
    breakMinutes: 45,
    type: "Overnight",
  },
  {
    name: "Flexible",
    start: "09:00",
    end: "17:30",
    breakMinutes: 60,
    type: "Flexible",
  },
  {
    name: "Split",
    start: "08:00",
    end: "18:00",
    breakMinutes: 120,
    type: "Split",
  },
];
const first = [
  "Arjun",
  "Meera",
  "Kavin",
  "Nila",
  "Rohit",
  "Ananya",
  "Vikram",
  "Priya",
  "Sanjay",
  "Divya",
  "Karthik",
  "Ishita",
  "Suresh",
  "Kavya",
  "Manoj",
  "Riya",
  "Naveen",
  "Aadhya",
  "Varun",
  "Harini",
  "Abhinav",
  "Swathi",
  "Rahul",
  "Keerthi",
  "Siva",
  "Deepa",
  "Nithin",
  "Ira",
  "Vijay",
  "Pooja",
  "Aditya",
  "Janani",
];
const last = [
  "Raman",
  "Krishnan",
  "Selvan",
  "Das",
  "Kumar",
  "Nair",
  "Rao",
  "Murali",
  "Rajan",
  "Mohan",
  "Shankar",
];
const roles = [
  "Plant operator",
  "Site supervisor",
  "Maintenance engineer",
  "Fleet associate",
  "Systems engineer",
  "HR executive",
  "Accounts associate",
  "Office executive",
];
const counts = [76, 48, 65, 59, 47, 33];
export const seedEmployees: Employee[] = counts.flatMap((count, company) =>
  Array.from({ length: count }, (_, i) => {
    const n = counts.slice(0, company).reduce((a, b) => a + b, 0) + i;
    const d = (n * 7 + Math.floor(n / 9)) % departments.length;
    return {
      id:
        ["KBM", "NIT", "KIP", "KRM", "KLO", "KGS"][company] +
        "-" +
        String(i + 1).padStart(3, "0"),
      name:
        first[n % first.length] +
        " " +
        last[(n * 7 + Math.floor(n / first.length)) % last.length],
      company,
      department: departments[d],
      role: roles[d],
      shift: defaultShifts[n % 5 === 0 ? 1 + (n % 3) : 0].name,
      avatar: n % 7,
    };
  }),
);
export const shiftMinutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};
export const clock = (m: number) => {
  m = ((m % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  return (
    (h % 12 || 12) +
    ":" +
    String(m % 60).padStart(2, "0") +
    " " +
    (h < 12 ? "AM" : "PM")
  );
};
export const duration = (m: number) =>
  m > 0
    ? Math.floor(m / 60) + "h " + String(m % 60).padStart(2, "0") + "m"
    : "—";
export const fmtDate = (d: Date) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
export const dateKey = (d: Date) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
export const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const sampleDate = new Date(2026, 11, 17);
export function attendance(
  e: Employee,
  date: Date,
  shifts: Shift[],
  grace = 10,
  corrections: Correction[] = [],
): RecordRow {
  const hash =
    Array.from(e.id).reduce((a, c) => Math.imul(31, a) + c.charCodeAt(0), 0) >>>
    0;
  let mixed =
    (hash ^
      Math.imul(
        date.getDate() + date.getMonth() * 32 + date.getFullYear() * 384,
        7919,
      )) >>>
    0;
  mixed = Math.imul(mixed ^ (mixed >>> 16), 0x45d9f3b) >>> 0;
  mixed = Math.imul(mixed ^ (mixed >>> 16), 0x45d9f3b) >>> 0;
  const rand = (mixed ^ (mixed >>> 16)) >>> 0;
  const p = rand % 100,
    status: Status =
      date.getMonth() === 11 && date.getDate() === 25 ? "Holiday" : date.getDay() === 0 && ["General", "Flexible"].includes(e.shift) ? "Week off" : p < 82
        ? "On time"
        : p < 90
          ? "Late"
          : p < 94
            ? "Absent"
            : p < 98
              ? "On leave"
              : "Half day";
  const sh = shifts.find((s) => s.name === e.shift) || shifts[0];
  const start = shiftMinutes(sh.start),
    end = shiftMinutes(sh.end) + (shiftMinutes(sh.end) <= start ? 1440 : 0);
  const no = !isWorking(status);
  const delta =
    status === "Late"
      ? grace + 1 + (rand % 28)
      : status === "On time"
        ? (rand % Math.max(1, grace + 1)) - 2
        : Math.floor((end - start) / 2);
  const inTime =
      status === "Half day" && sh.name === "General" ? 780 : start + delta,
    outTime = end + (rand % 24);
  const minutes = no
    ? 0
    : Math.max(
        0,
        outTime - inTime - (status === "Half day" ? 0 : sh.breakMinutes),
      );
  const updated = [...corrections].reverse().find(c => c.employeeId === e.id && c.date === dateKey(date));
  if (updated) {
    const hasPunch = isWorking(updated.status);
    const a = hasPunch ? shiftMinutes(updated.inTime) : 0;
    const b = hasPunch ? shiftMinutes(updated.outTime) : 0;
    const elapsed = b < a ? b + 1440 - a : b - a;
    const worked = hasPunch ? Math.max(0, elapsed - updated.breakMinutes) : 0;
    return {...e, status: updated.status, inTime: hasPunch ? clock(a) : "—", outTime: hasPunch ? clock(b) : "—", minutes: worked, breakMinutes: hasPunch ? updated.breakMinutes : 0, late: updated.status === "Late" ? Math.max(0, a - start) : 0, ot: 0, correction: updated.reason};
  }
  return {
    ...e,
    status,
    inTime: no ? "—" : clock(inTime),
    outTime: no ? "—" : clock(outTime),
    minutes,
    breakMinutes: no || status === "Half day" ? 0 : sh.breakMinutes,
    late: status === "Late" ? delta : 0,
    ot: no || status === "Half day" ? 0 : Math.max(0, outTime - end),
  };
}
export function totals(rows: RecordRow[]) {
  return {
    total: rows.length,
    onTime: rows.filter((r) => r.status === "On time").length,
    late: rows.filter((r) => r.status === "Late").length,
    absent: rows.filter((r) => r.status === "Absent").length,
    leave: rows.filter((r) => r.status === "On leave").length,
    half: rows.filter((r) => r.status === "Half day").length,
    weekOff: rows.filter((r) => r.status === "Week off").length,
    holiday: rows.filter((r) => r.status === "Holiday").length,
  };
}
export function downloadCSV(name: string, rows: (string | number)[][]) {
  const safe = (v: string | number) => {
    let s = String(v);
    if (/^[=+@-]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  };
  const a = document.createElement("a"),
    url = URL.createObjectURL(
      new Blob(
        ["\uFEFF" + rows.map((x) => x.map(safe).join(",")).join("\r\n")],
        { type: "text/csv;charset=utf-8" },
      ),
    );
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
