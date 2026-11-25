import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
page.on("pageerror", (e) => console.log("PAGEERROR", e.message));
page.on("console", (m) => {
  if (m.type() === "error") console.log("CONSOLE", m.text());
});

await page.goto("http://127.0.0.1:5173/index.html", {
  waitUntil: "networkidle",
  timeout: 30000
});
await page.waitForTimeout(2000);

const picker = page.locator('[aria-label="Session chrome color sets"]');
const pickerCount = await picker.count();
const prevCount = await page.getByRole("button", { name: "Previous chrome set" }).count();
console.log(`pickerCount=${pickerCount} prevCount=${prevCount}`);

if (prevCount) {
  const before = await picker.innerText();
  await page.getByRole("button", { name: "Next chrome set" }).click();
  await page.waitForTimeout(500);
  const after = await picker.innerText();
  console.log(`beforeHas1=${before.includes("1 ·")}`);
  console.log(`afterChanged=${before !== after}`);
  console.log(`afterSnippet=${after.slice(0, 100).replace(/\n/g, " ")}`);
  // click set 2 (lighter brown)
  await page.getByRole("button", { name: "2", exact: true }).click();
  await page.waitForTimeout(400);
  const set2 = await picker.innerText();
  console.log(`set2Clay=${set2.includes("Lighter brown") || set2.includes("clay")}`);
}

await browser.close();
