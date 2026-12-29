import { test, expect } from "@playwright/test"

test.describe("Smoke", () => {
  test("home renders with a single h1 and JSON-LD", async ({ page }) => {
    await page.goto("/")
    await expect(page).toHaveTitle(/NECom/)
    await expect(page.locator("h1")).toHaveCount(1)
    expect(await page.locator('script[type="application/ld+json"]').count()).toBeGreaterThan(0)
  })

  test("events menu opens and closes with Escape", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto("/", { waitUntil: "networkidle" })
    const button = page.getByRole("button", { name: "Events", exact: true })
    // Retry until hydrated.
    await expect(async () => {
      await button.click()
      await expect(button).toHaveAttribute("aria-expanded", "true", { timeout: 500 })
    }).toPass()
    await expect(page.locator("#events-menu")).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(page.locator("#events-menu")).toBeHidden()
    await expect(button).toBeFocused()
  })

  test("logo stays visible while scrolling on every page", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    for (const path of ["/", "/events", "/contact"]) {
      await page.goto(path)
      await page.evaluate(() => window.scrollTo(0, 1500))
      const logo = page.getByRole("link", { name: "NECom home" })
      await expect(logo, path).toHaveCount(1)
      await expect(logo, path).toBeInViewport()
    }
  })

  test("logo hides on slow downward scroll on mobile and returns on scroll up", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto("/about", { waitUntil: "networkidle" })
    const wrapper = page.getByRole("link", { name: "NECom home" }).locator("..")
    const scrollBySteps = (step: number) =>
      page.evaluate(async (step) => {
        for (let i = 0; i < 80; i++) {
          window.scrollBy(0, step)
          await new Promise(requestAnimationFrame)
        }
      }, step)
    await scrollBySteps(5)
    await expect(wrapper).toHaveCSS("opacity", "0")
    await scrollBySteps(-1)
    await expect(wrapper).toHaveCSS("opacity", "1")
  })

  test("the link to the current page scrolls to the top", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto("/journal", { waitUntil: "networkidle" })
    await page.evaluate(() => window.scrollTo(0, 1500))
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Journal" }).click()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  })

  test("mobile events menu locks the page and closes when switching to desktop width", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto("/about", { waitUntil: "networkidle" })
    await page.getByRole("button", { name: "Events", exact: true }).click()
    const dialog = page.locator("dialog")
    await expect(dialog).toHaveAttribute("open", "")
    await page.mouse.move(195, 30)
    await page.mouse.wheel(0, 400)
    await page.waitForTimeout(200)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
    await page.setViewportSize({ width: 900, height: 700 })
    await expect(dialog).not.toHaveAttribute("open", "")
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Contact" }).click()
    await expect(page).toHaveURL(/\/contact$/)
  })

  test("primary pages load", async ({ page }) => {
    for (const path of ["/about", "/events", "/journal", "/contact", "/events/rimi-riga-marathon", "/events/champagne-sommelier-grand-prix"]) {
      const res = await page.goto(path)
      expect(res?.status(), path).toBe(200)
      await expect(page.locator("h1")).toHaveCount(1)
    }
  })

  test("subpage titles carry the brand once", async ({ page }) => {
    await page.goto("/about")
    await expect(page).toHaveTitle("About Us | NECom")
  })

  test("404 page", async ({ page }) => {
    const res = await page.goto("/nonexistent-page")
    expect(res?.status()).toBe(404)
    await expect(page.locator("h1")).toContainText("404")
  })

  test("CSP header is set and the home page triggers no violations", async ({ page }) => {
    const violations: string[] = []
    page.on("console", (m) => {
      if (/Content Security Policy/i.test(m.text()) && !m.text().includes("_vercel")) violations.push(m.text())
    })
    const res = await page.goto("/", { waitUntil: "networkidle" })
    expect(res?.headers()["content-security-policy"]).toContain("default-src 'self'")
    expect(violations).toEqual([])
  })

  test("nested unknown URLs also get the site's 404 page", async ({ page }) => {
    const res = await page.goto("/no/such/page")
    expect(res?.status()).toBe(404)
    await expect(page.locator("h1")).toContainText("404")
  })
})

test.describe("Training plans", () => {
  test("only the embed may be framed, and only by the marathon website", async ({ request }) => {
    const embed = (await request.get("/rrm-training/embed?lang=lv")).headers()
    expect(embed["content-security-policy"]).toContain(
      "frame-ancestors https://rimirigamarathon.com https://www.rimirigamarathon.com;",
    )
    expect(embed["x-frame-options"]).toBeUndefined()
    expect(embed["x-content-type-options"]).toBe("nosniff")
    for (const path of ["/", "/rrm-training", "/rrm-training/embed/index.html", "/rrm-training/embedded"]) {
      const headers = (await request.get(path)).headers()
      expect(headers["x-frame-options"], path).toBe("DENY")
      expect(headers["content-security-policy"], path).toContain("frame-ancestors 'none'")
    }
  })

  test("a plan opens in the same tab and in the same language", async ({ page, context }) => {
    for (const [lang, title] of [["en", "Marathon, intermediate"], ["lv", "Maratons, vidēja slodze"]]) {
      await page.goto(`/rrm-training?lang=${lang}`)
      await page.locator('[data-distance="42"]').click()
      await page.locator(".card .open-plan .red").first().click()
      await expect(page.locator(".view-bar h1")).toHaveText(title)
      await expect(page).toHaveURL(new RegExp(`lang=${lang}`))
      expect(context.pages()).toHaveLength(1)
    }
  })

  test("the page may be indexed, the embed may not", async ({ page, request }) => {
    const res = await page.goto("/rrm-training?lang=en")
    expect(res?.headers()["x-robots-tag"]).toBeUndefined()
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0)
    await expect(page.locator("h1")).toContainText("Training Plans")
    expect((await request.get("/rrm-training/embed")).headers()["x-robots-tag"]).toContain("noindex")
  })
})

test.describe("CMS", () => {
  test("admin login page loads without CSP violations", async ({ page }) => {
    const violations: string[] = []
    page.on("console", (m) => {
      if (/Content Security Policy/i.test(m.text())) violations.push(m.text())
    })
    const res = await page.goto("/admin/login", { waitUntil: "networkidle" })
    expect(res?.status()).toBe(200)
    expect(res?.headers()["x-robots-tag"]).toContain("noindex")
    await expect(page.locator('input[name="email"]')).toBeVisible()
    await expect(page.getByRole("img", { name: "NECom" })).toBeVisible()
    expect(violations).toEqual([])
  })

  test("public sign-up is disabled", async ({ request }) => {
    const data = { email: "intruder@example.com", password: "not-allowed-123" }
    expect((await request.post("/api/users/first-register", { data })).status()).toBe(403)
    expect((await request.post("/api/users", { data })).status()).toBe(403)
    expect((await request.get("/api/users")).status()).toBe(403)
  })

  test("content cannot be written without logging in", async ({ request }) => {
    expect((await request.post("/api/journal", { data: { title: "x" } })).status()).toBe(403)
    for (const page of ["about-page", "contact-page", "privacy-page", "terms-page"]) {
      expect((await request.post(`/api/globals/${page}`, { data: { title: "x" } })).status()).toBe(403)
    }
  })

  test("page texts come from the CMS", async ({ page }) => {
    await page.goto("/privacy")
    await expect(page.locator(".legal-content h2").first()).toHaveText("1. Introduction")
    await page.goto("/contact")
    await expect(page.locator("main a[href^='mailto:']").first()).toBeVisible()
  })

  test("journal content comes from the CMS", async ({ page }) => {
    await page.goto("/journal")
    await expect(page.locator("main a[href^='/journal/']").first()).toBeVisible()
  })
})
