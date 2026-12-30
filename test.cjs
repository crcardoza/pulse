const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || undefined,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 850 },
    });
    page.setDefaultTimeout(7000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const click = (name) =>
      page.getByRole("button", { name, exact: true }).first().click();
    const has = (text) =>
      page.getByText(text, { exact: false }).first().waitFor();
    const fill = (id, value) => page.fill("#" + id, value);
    async function download(name) {
      const [d] = await Promise.all([
        page.waitForEvent("download"),
        click(name),
      ]);
      assert.equal(await d.failure(), null);
    }
    const response = await page.goto(
      process.env.URL_TEST || "http://127.0.0.1:8090/",
    );
    assert.equal(response.status(), 200);
    assert.equal(await page.title(), "Pulse");
    await page.getByText("Market",{exact:true}).first().waitFor();
    const initial = await page.locator("#total").innerText();
    await page.locator("#market").click();
    await page.getByRole("listbox").waitFor();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    assert.equal(await page.inputValue("#market"), "East");
    assert.notEqual(await page.locator("#total").innerText(), initial);
    await download("Export");
    await click("Español");
    assert.equal(await page.locator("html").getAttribute("lang"), "es");
    await page.setViewportSize({ width: 360, height: 800 });
    await page.reload();
    await page.getByRole("button", { name: "English" }).waitFor();
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
    );
    await click("English");
    assert.equal(await page.locator("html").getAttribute("lang"), "en");
    assert.deepEqual(errors, []);
    console.log("PASS Pulse");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
