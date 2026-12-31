// 로컬 HTTP 서버에서 고정된 스냅샷으로 그래프를 검증한다. 설치 방법은 docs/agent-tools.md 참고.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

const requireTool = createRequire(join(homedir(), ".cache/node-graph-tools/index.cjs"));
const { chromium } = requireTool("playwright");
const axe = requireTool("axe-core");
const port = Number(process.argv[2] ?? 8000);
const origin = new URL(`http://127.0.0.1:${port}`);
await mkdir("test-results", { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=swiftshader"] });

try {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const mobile = width < 600;
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: mobile ? "reduce" : "no-preference",
      hasTouch: mobile,
    });
    page.setDefaultTimeout(15000);
    const errors = [];
    function report(message) {
      console.error(width, "px", message);
      process.exitCode = 1;
    }
    page.on("pageerror", (err) => errors.push(err.stack));
    page.on("requestfailed", (r) => {
      if (r.resourceType() === "script") console.error(r.url(), r.failure());
    });

    // 시트 요청은 외부로 보내지 않는다. 모바일에서는 두 경로가 실패한 뒤 재시도한다.
    await page.route("https://docs.google.com/**", (route) => route.fulfill({ status: 503 }));
    if (mobile) {
      await page.route("**/data/snapshot.csv", (route) => route.fulfill({ status: 503 }), { times: 1 });
    }
    const snapshot = page.waitForResponse((r) =>
      r.url() === new URL("data/snapshot.csv", origin).href && r.ok(), { timeout: 75000 });
    await page.goto(origin.href, { waitUntil: "domcontentloaded", timeout: 60000 });
    if (mobile) await page.locator("#retry-btn").click();
    await page.waitForSelector('#data-source-badge[data-source="snapshot"]', { state: "attached" });
    await page.waitForSelector("#loading-hud[hidden]", { state: "attached" });
    await page.locator(".graph-label.is-hub").waitFor();
    assert(await page.locator("#graph canvas").first().evaluate((el) =>
      el.width > 0 && el.height > 0 && !!el.getContext("webgl2")));
    const count = parseInt(await page.locator("#node-count").textContent(), 10);
    const expected = await page.evaluate((text) => {
      // CSV 내의 줄바꿈과 필드 구분은 앱과 같은 PapaParse로 처리한다.
      return window.Papa.parse(text.replace(/\r\n?/g, "\n"), {
        header: true, skipEmptyLines: true,
      }).data.length;
    }, await (await snapshot).text());
    assert(count > 1);
    if (count !== expected) report(`스냅샷 ${expected}행 중 ${count}개 노드 표시`);
    assert.equal(await page.locator(".graph-label").count(), count);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

    await page.screenshot({ path: `test-results/graph-${width}.png` });
    await page.addScriptTag({ content: axe.source });
    const violations = await page.evaluate(async () =>
      (await window.axe.run()).violations.map(({ id, impact, nodes }) => [id, impact, nodes.map((n) => n.target).join(",")]));
    if (violations.length) report(violations);

    if (mobile) {
      // 모바일 지표에 키보드만으로 진입하고 오른쪽으로 스크롤할 수 있어야 한다.
      await page.locator(".repo-link").press("Tab");
      assert(await page.locator("#kpis").evaluate((el) => el === document.activeElement));
      await page.keyboard.press("ArrowRight");
      await page.waitForFunction(() => document.querySelector("#kpis").scrollLeft > 0);
      await page.locator("#search-toggle").click();
    } else {
      await page.keyboard.press("Control+k");
    }
    const search = page.locator("#search-input");
    await search.fill("마키나락스");
    const selected = await page.locator('#search-list [role="option"] b').first().innerText();
    await search.press("Enter");
    const detail = page.locator(".detail-name");
    assert.equal(await detail.innerText(), selected);
    const peer = page.locator(".conn").first();
    const peerName = await peer.locator("b").innerText();
    await peer.click();
    assert.equal(await detail.innerText(), peerName);
    await page.locator(".detail-close").click();
    if (mobile) await page.locator("#settings-handle").click();
    for (const selector of ['[data-label="career"]', '[data-edge="interest"]']) {
      const toggle = page.locator(selector);
      for (const state of ["true", "false"]) {
        await toggle.click();
        assert.equal(await toggle.getAttribute("aria-pressed"), state);
      }
    }
    await page.locator("#zoom-reset").click();
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
    if (!mobile) {
      // 혼합 줄바꿈의 마지막 행과 따옴표 안의 쉼표·줄바꿈을 실제 PapaParse로 검증한다.
      await page.route("https://docs.google.com/**", (route) => route.fulfill({
        contentType: "text/csv; charset=utf-8",
        body: '번호,관심사\r\n1,설계\r\n2,"그래프,\r\n시각화"\n3,검색',
      }), { times: 1 });
      const parsed = await page.evaluate(async () => (await import("/js/data.js")).loadData());
      assert.equal(parsed.source, "live");
      assert.deepEqual(parsed.rows, [
        { 번호: "1", 관심사: "설계" },
        { 번호: "2", 관심사: "그래프,\n시각화" },
        { 번호: "3", 관심사: "검색" },
      ]);
    }
    for (const error of new Set(errors)) report(error);
    console.log(width, "px 그래프 검사 종료", count, "노드");
    await page.close();
  }
} finally {
  await browser.close();
}
