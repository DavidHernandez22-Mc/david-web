// Capturas para revisar un cambio antes del merge, contra el Worker local (como el e2e).
// Uso: E2E_MAP_TO=127.0.0.1:8798 node scripts/capturas-revision.mjs <carpeta>
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const out = process.argv[2] || 'revision';
mkdirSync(out, { recursive: true });
const base = 'https://davidhcwebs.com';
const MAP = process.env.E2E_MAP_TO;
const browser = await chromium.launch(MAP ? { args: [`--host-resolver-rules=MAP davidhcwebs.com ${MAP}`] } : {});
const espera = (p, ms) => p.waitForTimeout(ms);

// Computador
const dc = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const d = await dc.newPage();
await d.goto(`${base}/?negocio=gimnasio`, { waitUntil: 'networkidle' }); await espera(d, 2500);
await d.screenshot({ path: `${out}/computador-hero-gimnasio.png` });
// escenario de demos en el paso del gimnasio (el último)
const top = await d.evaluate(() => document.querySelector('[data-demo-stage]').getBoundingClientRect().top + scrollY);
await d.evaluate((y) => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, y); }, top + (5 * 0.45 + 0.1) * 900);
await espera(d, 1500);
await d.screenshot({ path: `${out}/computador-demos-gimnasio.png` });
// visor abierto con la demo real
await d.$eval('[data-demo-open="gimnasio"]', (a) => a.click());
await espera(d, 7000);
await d.screenshot({ path: `${out}/computador-visor-gimnasio.png` });
await dc.close();

// Celular
const mc = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const m = await mc.newPage();
await m.goto(`${base}/?negocio=gimnasio`, { waitUntil: 'networkidle' }); await espera(m, 2500);
await m.screenshot({ path: `${out}/celular-hero-gimnasio.png` });
await m.$eval('[data-demo-open="gimnasio"]', (a) => a.scrollIntoView({ block: 'center' }));
await espera(m, 1500);
await m.screenshot({ path: `${out}/celular-tarjeta-gimnasio.png` });
await m.$eval('[data-demo-open="gimnasio"]', (a) => a.click());
await espera(m, 7000);
await m.screenshot({ path: `${out}/celular-visor-gimnasio.png` });
await browser.close();
console.log('capturas en', out);
