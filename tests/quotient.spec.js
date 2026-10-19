/* global parseExpr, reduceMod */
import { test, expect } from "@playwright/test";
import { adresse, surveiller } from "./outils.js";

test.beforeEach(async ({ page }) => {
  await page.goto(adresse("index.html"));
});

test("lecture des expressions en α", async ({ page }) => {
  const r = await page.evaluate(() => ["a^4 + 3*a^2 + 1", "-a^3 + 2a - 5", "α^2-α", "a", "7"].map(parseExpr));
  expect(r).toEqual([[1, 0, 3, 0, 1], [-5, 2, 0, -1], [0, -1, 1], [0, 1], [7]]);
});

test("forme normale : g(α) = r(α) en une racine complexe de P", async ({ page }) => {
  const ecarts = await page.evaluate(() => {
    const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
    const evalue = (c, z) => c.reduceRight((acc, k) => { const m = mul(acc, z); return [m[0] + k, m[1]]; }, [0, 0]);
    const racine = (P) => {
      // Méthode de Durand-Kerner, assez précise pour ces petits polynômes unitaires.
      const n = P.length - 1;
      let z = Array.from({ length: n }, (_, k) => [0.4 * Math.cos(k + 0.3), 0.9 * Math.sin(k + 0.3)]);
      for (let it = 0; it < 500; it++) {
        z = z.map((zi, i) => {
          let den = [1, 0];
          z.forEach((zj, j) => { if (j !== i) den = mul(den, [zi[0] - zj[0], zi[1] - zj[1]]); });
          const f = evalue(P, zi), d2 = den[0] ** 2 + den[1] ** 2;
          return [zi[0] - (f[0] * den[0] + f[1] * den[1]) / d2, zi[1] - (f[1] * den[0] - f[0] * den[1]) / d2];
        });
      }
      return z[0];
    };
    const out = [];
    for (const P of [[1, 0, 1], [-2, 0, 1], [1, 1, 1], [-2, 0, 0, 1], [1, 1, 0, 1], [1, 0, 0, 0, 1]]) {
      const alpha = racine(P);
      for (const g of [[1, 0, 3, 0, 1], [0, 0, 0, 0, 0, 0, 0, 1], [-5, 2, 0, -1, 4, 0, 3], [3]]) {
        const { remainder } = reduceMod(g, P);
        const a = evalue(g, alpha), b = evalue(remainder, alpha);
        if (remainder.length > P.length - 1 || Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-6 * (1 + Math.hypot(...a))) {
          out.push(`P=${P} g=${g}`);
        }
      }
    }
    return out;
  });
  expect(ecarts).toEqual([]);
});

test("interface : réductions dans ℚ[X]/(X²+1) et ℚ[X]/(X³−2)", async ({ page }) => {
  const suivi = surveiller(page);
  await expect(page.locator("#topInfo")).toContainText("ℚ(i)");
  await page.click("#reduceBtn");
  await expect(page.locator("#output")).toContainText("g(α) ≡ −1");

  await page.selectOption("#poly", { label: "X³ − 2" });
  await page.locator("#expr").fill("a^5 + a^3");
  await page.locator("#expr").press("Enter");
  await expect(page.locator("#output .mono")).toHaveText("2α2 + 2");

  await page.locator("#expr").fill("a^^2");
  await page.click("#reduceBtn");
  await expect(page.locator("#output")).toContainText("Erreur de saisie");
  suivi.verifier();
});
