import { chromium } from "playwright";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
const cwd = fileURLToPath(new URL("..", import.meta.url));
const base = "http://127.0.0.1:5173";
const server = spawn(
  process.execPath,
  [
    "node_modules/vite/bin/vite.js",
    "preview",
    "--host",
    "127.0.0.1",
    "--port",
    "5173",
    "--strictPort",
  ],
  { cwd, stdio: "ignore" },
);
mkdirSync(new URL("../test-results/", import.meta.url), { recursive: true });
for (let i = 0; i < 40; i++) {
  try {
    if ((await fetch(base)).ok) break;
  } catch {}
  await new Promise((r) => setTimeout(r, 250));
}
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: process.env.CHROMIUM_EXECUTABLE
    ? [
        "--no-sandbox",
        "--disable-dev-shm-usage",
        "--single-process",
        "--disable-gpu",
      ]
    : [],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 960 },
    deviceScaleFactor: 1,
    acceptDownloads: true,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://127.0.0.1:5173/#Dashboard");
  await page.waitForSelector("h1");
  await page.waitForTimeout(400);
  await page.screenshot({
    path: "test-results/final-desktop.png",
    fullPage: false,
  });
  const menu = {
    "Dashboard":[],
    "Attendance":["Attendance Summary","Attendance Muster","Penalty Management","Employee Attendance"],
    "Employees":["Employee Master","Employee Profile","Employee Analytics"],
    "Approval":["Attendance Approval","Leave Approval","Overtime Approval","Face Registration Approval","Time Correction Approval","Permission Approval"],
    "Salary":["Prorated Salary","Calculate Salary","Projected Salary","Final Salary","Salary Paid History","Final Settlement"],
    "Reports":["Master Report","Attendance Logs","SMS Logs"],
    "Profile":[],"Company Profile":[],"Attendance Mark":[],"Settings":[]
  };
  assert.deepEqual(await page.locator(".nav-main").allTextContents(),Object.keys(menu),"Exact top-level navigation");
  for(const [parent,children] of Object.entries(menu)){
    if(!children.length)continue;
    await page.getByRole("button",{name:parent,exact:true}).click();
    assert.deepEqual(await page.locator(".nav-child").allTextContents(),children,"Exact "+parent+" submenu");
    await page.getByRole("button",{name:parent,exact:true}).click();
  }
  assert(
    (await page.locator(".attendance-card").first().innerText()).includes("328"),
    "328 workforce",
  );
  assert(await page.locator(".attendance-table tbody tr").count()===9,"Nine visible daily records");
  await page.getByRole("button",{name:"Next",exact:true}).click();
  assert((await page.locator(".corporate-register .table-foot").innerText()).includes("10–18"));
  await page.getByRole("button",{name:"Previous",exact:true}).click();
  await page.getByRole("button",{name:"Find an employee",exact:true}).click();
  await page.getByRole("dialog",{name:"Find an employee"}).waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("button",{name:"Notifications",exact:true}).click();
  await page.getByRole("button",{name:"Close notifications",exact:true}).click();
  await page.getByRole("button",{name:/^Correct status for/}).first().click();
  await page.getByRole("dialog",{name:"Attendance correction"}).waitFor();
  await page.getByRole("button",{name:"Cancel",exact:true}).click();
  await page.getByLabel("Select company").selectOption("1");
  assert(
    (await page.locator(".attendance-card").first().innerText()).includes("48"),
    "Company scope",
  );
  await page.getByLabel("Select company").selectOption("-1");
  await page.getByRole("button", { name: /^Not in/ }).click();
  await page.getByRole("button", { name: /^Filter/ }).click();
  assert(
    (await page.getByLabel("Filter status").inputValue()) === "Absent",
    "Metric navigation status",
  );
  assert((await page.locator(".data-table .register-status").count()) > 0);
  for (const s of await page.locator(".data-table .register-status").allTextContents())
    assert(s.trim() === "Not in");
  await page.getByLabel("Filter status").selectOption("All");
  await page.getByLabel("Filter department").selectOption({index:1});
  await page.getByRole("button",{name:"Clear filters",exact:true}).click();
  assert(await page.getByLabel("Filter department").inputValue()==="All");
  await page.getByRole("button",{name:"Done",exact:true}).click();
  await page
    .getByRole("button", { name: "Monthly muster", exact: true })
    .click();
  assert(
    (await page.locator(".muster thead th").count()) === 32,
    "December muster",
  );
  await page.getByRole("button", { name: "Daily", exact: true }).click();
  await page.locator(".employee-link").first().click();
  await page.getByRole("dialog", { name: "Employee details" }).waitFor();
  await page.getByRole("button", { name: "Close employee details" }).click();
  await page.getByRole("button",{name:"Add correction",exact:true}).click();
  await page.getByRole("dialog",{name:"Attendance correction"}).waitFor();
  await page.getByLabel("Attendance status",{exact:true}).selectOption("Absent");
  await page.getByPlaceholder("e.g. Biometric punch missing").fill("Test demo correction");
  await page.getByRole("button",{name:"Save correction",exact:true}).click();
  assert(await page.getByText("Demo attendance correction saved",{exact:true}).count()===1);
  await page.reload();
  await page.locator(".employee-link").first().click();
  assert(await page.getByText("Test demo correction",{exact:true}).count()===1);
  await page.getByRole("button",{name:"Close employee details"}).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download", exact: true }).click();
  assert((await download).suggestedFilename().startsWith("attendance-"));
  await page.getByRole("button", { name: "Employees", exact: true }).click();
  await page.getByRole("button", {name:"Employee Master",exact:true}).click();
  await page.getByRole("button", { name: "Add employee", exact: true }).click();
  await page.getByPlaceholder("e.g. Asha Raman").fill("Demo Test Person");
  await page.getByPlaceholder("e.g. HR Executive").fill("Test Role");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Add employee", exact: true })
    .click();
  await page.reload();
  assert(
    (await page.getByText("Demo Test Person", { exact: true }).count()) === 1,
    "Persistence",
  );
  await page.getByRole("button", { name: "Approval", exact:true }).click();
  await page.getByRole("button", {name:"Leave Approval",exact:true}).click();
  await page
    .getByRole("button", { name: "Approve", exact: true })
    .first()
    .click();
  assert(
    (await page.getByText("Demo request approved").count()) === 1,
    "Leave action",
  );
  await page.getByRole("button", { name: "Attendance Mark", exact: true }).click();
  await page.getByRole("button", { name: "Simulate offline" }).click();
  assert((await page.getByText("Queued sample events").count()) === 1);
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByLabel("Grace minutes").selectOption("15");
  await page.getByRole("button", { name: "Dashboard", exact: true }).click();
  await page.getByRole("button",{name:"Approval",exact:true}).click();
  await page.getByRole("button",{name:"Overtime Approval",exact:true}).click();
  await page.getByRole("button",{name:"Approve",exact:true}).first().click();
  assert(await page.getByText("Demo request approved; no actual attendance or payroll change").count()===1);
  await page.reload();
  assert(await page.locator(".module-table .module-badge").filter({hasText:"Approved"}).count()>=1);
  await page.getByRole("button",{name:"Salary",exact:true}).click();
  await page.getByRole("button",{name:"Prorated Salary",exact:true}).click();
  assert(await page.getByText("₹25,000",{exact:true}).count()===1);
  await page.getByRole("button",{name:"Profile",exact:true}).click();
  await page.getByLabel("Display name").fill("Demo Administrator");
  await page.getByRole("button",{name:"Save profile",exact:true}).click();
  await page.reload();
  assert(await page.getByLabel("Display name").inputValue()==="Demo Administrator");
  const pages=Object.entries(menu).flatMap(([parent,children])=>children.length?children:[parent]).concat("Shift Configuration");
  const issues = [];
  for (const width of [1920, 1440, 1280, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 960 });
    for (const tab of pages) {
      await page.goto("http://127.0.0.1:5173/#" + encodeURIComponent(tab));
      await page.waitForSelector("h1");
      await page.waitForTimeout(80);
      const v = await page.evaluate(() => ({
        w: innerWidth,
        scroll: document.documentElement.scrollWidth,
        heading: document.querySelector("h1")?.textContent,
      }));
      if (v.scroll > v.w + 1) issues.push({ width, tab, scroll: v.scroll });
      if(tab!=="Dashboard"&&v.heading!==tab) issues.push({width,tab,heading:v.heading});
      if(!await page.locator("main section, main .panel, main .attendance-desk").count()) issues.push({width,tab,empty:true});
    }
    console.log("Checked all "+pages.length+" screens at", width);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:5173/#Dashboard");
  await page.waitForTimeout(350);
  await page.screenshot({
    path: "test-results/final-mobile.png",
    fullPage: false,
  });
  await page.getByRole("button",{name:/^Filter/}).click();
  assert(await page.getByLabel("Filter status").isVisible());
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.getByRole("button",{name:"Done",exact:true}).click();
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("button", { name: "Attendance", exact: true }).click();
  await page.waitForTimeout(150);
  await page.screenshot({path:"test-results/mobile-sidebar.png"});
  await page.getByRole("button",{name:"Attendance Summary",exact:true}).click();
  await page.waitForTimeout(150);
  await page.screenshot({ path: "test-results/final-mobile-attendance.png" });
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.waitForTimeout(250);
  await page.screenshot({ path: "test-results/final-attendance.png" });
  console.log("Overflow issues:", issues, "Browser errors:", errors);
  assert(issues.length === 0, "No horizontal viewport overflow");
  assert(errors.length === 0, "No runtime errors");
  console.log(
    "PASS: company scope, status metric filter, muster, detail drawer, CSV, employee persistence, leave approval, offline mode, settings, 196 layout checks, demo correction",
  );
} finally {
  await browser.close();
  server.kill();
}
