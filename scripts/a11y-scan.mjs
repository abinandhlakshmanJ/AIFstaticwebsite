// Automated WCAG 2.1/2.2 AA accessibility scan using Playwright + axe-core.
// Usage:
//   1. Start the site (e.g. `npm run build && npm run start` or `npm run dev`)
//   2. Run `npm run test:a11y`
//   Optional: pass a custom base URL via `A11Y_BASE_URL=http://localhost:3000 npm run test:a11y`

import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const BASE_URL = process.env.A11Y_BASE_URL || "http://localhost:3000";

const ROUTES = [
  "/",
  "/about",
  "/team",
  "/contact",
  "/compliance",
  "/regulatory-disclosures",
];

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function runKeyboardAndReflowChecks(page, baseUrl) {
  const checks = [];

  // 1. Skip link check on home page
  await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
  await page.keyboard.press("Tab");
  const skipText = await page.evaluate(() => document.activeElement?.textContent?.trim() || "");
  const hasMainId = (await page.locator("main#main-content").count()) === 1;
  const skipPass = skipText.toLowerCase().includes("skip to main content") && hasMainId;
  checks.push({
    name: "Skip link focusable & targets main#main-content",
    passed: skipPass,
    detail: `focused="${skipText}", main#main-content=${hasMainId}`,
  });

  // 2. Accessibility panel open / ARIA switches / Escape close
  const a11yBtn = page.getByRole("button", { name: "Universal Accessibility Settings" });
  await a11yBtn.click();
  const dialog = page.getByRole("dialog", { name: "Accessibility Panel" });
  const dialogVisible = await dialog.isVisible();
  const switchCount = await dialog.getByRole("switch").count();
  await page.keyboard.press("Escape");
  const dialogHiddenAfterEsc = !(await dialog.isVisible());
  checks.push({
    name: "Accessibility panel opens, has 5 switches, closes on Escape",
    passed: dialogVisible && switchCount === 5 && dialogHiddenAfterEsc,
    detail: `visible=${dialogVisible}, switches=${switchCount}, closedOnEscape=${dialogHiddenAfterEsc}`,
  });

  // 3. Reflow / narrow viewport check (simulates ~200% zoom on 1280px screen)
  await page.setViewportSize({ width: 640, height: 720 });
  const overflowRoutes = [];
  for (const route of ROUTES) {
    await page.goto(`${baseUrl}${route}`, { waitUntil: "networkidle" });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    if (overflow > 2) overflowRoutes.push(`${route} (+${overflow}px)`);
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  checks.push({
    name: "Reflow at 640px width (~200% zoom) without horizontal overflow",
    passed: overflowRoutes.length === 0,
    detail: overflowRoutes.length === 0 ? "No horizontal overflow on any route" : overflowRoutes.join(", "),
  });

  console.log("Keyboard & Reflow Checks:\n");
  for (const c of checks) {
    console.log(`${c.passed ? "PASS" : "FAIL"}  ${c.name} (${c.detail})`);
  }
  console.log("");

  return checks;
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  const summary = [];
  let totalViolations = 0;

  console.log(`\nRunning axe-core WCAG 2.2 AA scan against ${BASE_URL}\n`);

  const extraChecks = await runKeyboardAndReflowChecks(page, BASE_URL);
  const failedChecks = extraChecks.filter((c) => !c.passed).length;

  for (const route of ROUTES) {
    const url = `${BASE_URL}${route}`;
    await page.goto(url, { waitUntil: "networkidle" });

    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    const count = results.violations.length;
    totalViolations += count;

    console.log(
      `${count === 0 ? "PASS" : "FAIL"}  ${route.padEnd(26)} ${count} violation(s)`,
    );

    for (const v of results.violations) {
      console.log(`      [${v.impact?.toUpperCase() || "INFO"}] ${v.id}: ${v.help}`);
      console.log(`      Nodes affected: ${v.nodes.length}`);
    }

    summary.push({
      route,
      url,
      violationCount: count,
      violations: results.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        description: v.description,
        help: v.help,
        helpUrl: v.helpUrl,
        tags: v.tags,
        nodes: v.nodes.map((n) => ({
          target: n.target,
          html: n.html,
          failureSummary: n.failureSummary,
        })),
      })),
    });
  }

  await browser.close();

  const outDir = path.join(process.cwd(), "reports");
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, "a11y-report.json");
  fs.writeFileSync(
    outFile,
    JSON.stringify(
      {
        scannedAt: new Date().toISOString(),
        baseUrl: BASE_URL,
        standards: TAGS,
        totalViolations,
        failedKeyboardReflowChecks: failedChecks,
        keyboardAndReflowChecks: extraChecks,
        routes: summary,
      },
      null,
      2,
    ),
  );

  console.log(`\nSaved JSON report to ${outFile}`);
  console.log(
    `Total axe violations: ${totalViolations} | Failed keyboard/reflow checks: ${failedChecks}\n`,
  );

  process.exit(totalViolations > 0 || failedChecks > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error("Accessibility scan failed:", err);
  process.exit(1);
});
