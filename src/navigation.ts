import { LayoutDashboard, CalendarDays, Users, ClipboardCheck, WalletCards, FileBarChart2, UserRound, Building2, Fingerprint, Settings2 } from "lucide-react";

export const navigation = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Attendance", icon: CalendarDays, children: ["Attendance Summary", "Attendance Muster", "Penalty Management", "Employee Attendance"] },
  { label: "Employees", icon: Users, children: ["Employee Master", "Employee Profile", "Employee Analytics"] },
  { label: "Approval", icon: ClipboardCheck, children: ["Attendance Approval", "Leave Approval", "Overtime Approval", "Face Registration Approval", "Time Correction Approval", "Permission Approval"] },
  { label: "Salary", icon: WalletCards, children: ["Prorated Salary", "Calculate Salary", "Projected Salary", "Final Salary", "Salary Paid History", "Final Settlement"] },
  { label: "Reports", icon: FileBarChart2, children: ["Master Report", "Attendance Logs", "SMS Logs"] },
  { label: "Profile", icon: UserRound },
  { label: "Company Profile", icon: Building2 },
  { label: "Attendance Mark", icon: Fingerprint },
  { label: "Settings", icon: Settings2 },
] as const;

type Entry = typeof navigation[number];
type Leaf<T> = T extends { children: readonly (infer C)[] } ? C : T extends { label: infer L } ? L : never;
export type Page = Leaf<Entry> | "Shift Configuration";
export const menuItems = navigation.map(item=>({...item,children:"children" in item ? Array.from(item.children) as readonly Page[] : undefined}));
export const pages: Page[] = [...menuItems.flatMap(item=>item.children ? [...item.children] : [item.label as Page]), "Shift Configuration"];
export const parentFor = (page: Page) => menuItems.find(item=>item.children?.includes(page))?.label ?? null;
export const legacyPaths: Record<string, Page> = {
  Overview: "Dashboard", Attendance: "Attendance Summary", Employees: "Employee Master",
  "Shifts & roster": "Shift Configuration", "Leave & approvals": "Leave Approval",
  Payroll: "Calculate Salary", Reports: "Master Report", Companies: "Company Profile", "Device sync": "Attendance Mark",
};
export const registerPages: Page[] = ["Dashboard", "Attendance Summary", "Attendance Muster", "Employee Attendance"];
export const salaryPages: Page[] = ["Prorated Salary", "Calculate Salary", "Projected Salary", "Final Salary", "Salary Paid History", "Final Settlement"];
export const approvalPages: Page[] = ["Attendance Approval", "Overtime Approval", "Face Registration Approval", "Time Correction Approval", "Permission Approval"];
