import { chromium, webkit } from 'playwright'
const browsers = [await chromium.launch(), await webkit.launch()]
let failures = 0
for (let round = 0; round < 5; round++) {
  await Promise.all([0, 1, 2, 3].map(async (i) => {
    const ctx = await browsers[i % 2].newContext()
    const page = await ctx.newPage()
    try {
      await page.goto('http://10.200.0.92/')
      await page.waitForSelector('.home:not(.home-skeleton) .map-train', { timeout: 30000 })
    } catch { failures++ }
    await page.waitForTimeout(1000)
    await ctx.close()
  }))
}
const status = await (await fetch('http://10.200.0.92/api/status')).json()
console.log('free', status.system.free_heap, 'min', status.system.min_free_heap, 'failures', failures)
for (const b of browsers) await b.close()
