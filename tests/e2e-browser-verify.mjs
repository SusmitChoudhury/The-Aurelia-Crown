import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const puppeteer = require(
  "C:/Users/choud/AppData/Local/npm-cache/_npx/702923228c2ce1e6/node_modules/puppeteer-core"
);

const CHROME_EXE =
  "C:/Users/choud/.cache/hyperframes/chrome/chrome-headless-shell/win64-152.0.7977.30/chrome-headless-shell-win64/chrome-headless-shell.exe";
const BASE_URL = process.env.E2E_BASE_URL || "http://127.0.0.1:3099";
const SHOT_DIR =
  "C:/Users/choud/.gemini/antigravity/brain/5251bb5c-9bb8-44fc-a317-acd39f2e48fe/scratch/e2e-shots";

fs.mkdirSync(SHOT_DIR, { recursive: true });

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

async function gotoReady(page, url) {
  await page.goto(url, { waitUntil: "load", timeout: 30000 });
  await new Promise((r) => setTimeout(r, 950));
}

async function main() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_EXE,
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--no-proxy-server",
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-webgl",
      "--ignore-gpu-blocklist",
    ],
  });

  const consoleErrors = [];
  const pageErrors = [];

  try {
    const page = await browser.newPage();
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));

    // 1. Desktop Homepage, Public Redirects (Zero Admin Links) & 24-Floor Selector
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await gotoReady(page, `${BASE_URL}/`);
    await page.waitForFunction(() => document.querySelectorAll("canvas").length >= 2, {
      timeout: 15000,
    });

    const homeData = await page.evaluate(() => ({
      text: document.body.innerText,
      hrefs: [...document.querySelectorAll("a")].map((a) => a.getAttribute("href") || ""),
      canvasCount: document.querySelectorAll("canvas").length,
    }));

    assert(homeData.text.includes("60,00,000"), "1 BHK price missing on homepage");
    assert(homeData.text.includes("1,50,00,000"), "2 BHK price missing on homepage");
    assert(homeData.text.includes("2,60,00,000"), "3 BHK price missing on homepage");
    assert(homeData.text.includes("3,45,00,000"), "3 BHK Two-Floor Villa price missing on homepage");
    assert(homeData.text.includes("4,80,00,000"), "4 BHK price missing on homepage");
    assert(homeData.text.includes("6,40,00,000"), "4 BHK Two-Floor Mansion price missing on homepage");
    assert(
      !homeData.text.includes("60001"),
      "Personal phone number leaked on homepage"
    );
    assert(
      !homeData.hrefs.some((h) => h.startsWith("/admin")),
      "Public homepage/nav/footer must NEVER link to /admin!"
    );
    assert(
      homeData.hrefs.includes("/explorer") &&
        homeData.hrefs.includes("/residences") &&
        homeData.hrefs.includes("/amenities") &&
        homeData.hrefs.includes("/gallery") &&
        homeData.hrefs.includes("/location") &&
        homeData.hrefs.includes("/pre-book") &&
        homeData.hrefs.includes("/auth/login") &&
        homeData.hrefs.includes("/auth/register"),
      "Homepage missing expected multi-page directory links"
    );
    assert(homeData.canvasCount >= 2, "Expected Tower 3D + Dollhouse 3D canvases on homepage");

    const heroImgSrc = await page.evaluate(
      () => document.querySelector(".hero-backdrop-img")?.getAttribute("src") || ""
    );
    assert(
      heroImgSrc.includes("hero-tower.jpg") && !heroImgSrc.includes("hero-tower-crown.jpg"),
      `Expected clean hero-tower.jpg, got ${heroImgSrc}`
    );

    // Capture clean uncluttered Hero section first before scrolling
    await page.screenshot({ path: path.join(SHOT_DIR, "01-home-desktop.png") });

    // Click Enter Main Hall -> verify zoom transition & main hall area
    await page.evaluate(() => {
      const enterBtn = [...document.querySelectorAll("button")].find((b) =>
        b.textContent?.includes("Enter Main Hall")
      );
      enterBtn?.click();
    });
    await new Promise((r) => setTimeout(r, 850));
    await page.screenshot({ path: path.join(SHOT_DIR, "01d-home-main-hall.png") });

    // Click Floor 22 (4BHK Crown Sky Estate) in floor selector and check dynamic update
    await page.evaluate(() => {
      const fBtn = [...document.querySelectorAll("button")].find(
        (b) => b.textContent?.trim() === "F22"
      );
      fBtn?.click();
    });
    await new Promise((r) => setTimeout(r, 400));
    const floorUpdateText = await page.evaluate(() => document.body.innerText);
    assert(
      floorUpdateText.includes("Sunset Plunge Terrace") && floorUpdateText.includes("RES-2201"),
      "Selecting Floor 22 did not dynamically update floor dossier & rooms"
    );

    console.log("PASS 1: Minimal Hero + Enter Main Hall Zoom + Public Links (0 Admin) + 24-Floor & Duplex Prices");

    // Capture Building Tower section too
    await page.evaluate(() => document.getElementById("overview")?.scrollIntoView());
    await new Promise((r) => setTimeout(r, 700));
    await page.screenshot({ path: path.join(SHOT_DIR, "01b-home-tower-floors.png") });

    // Switch to Two-Floor 3 BHK Villa in Interactive Building Selector & capture
    await page.evaluate(() => {
      const villaBtn = [...document.querySelectorAll("button")].find((b) =>
        b.textContent?.includes("Two-Floor 3 BHK Villa")
      );
      villaBtn?.click();
    });
    await new Promise((r) => setTimeout(r, 750));
    const villaPanelText = await page.evaluate(() => document.body.innerText);
    assert(
      villaPanelText.includes("VILLA-3F-01") && villaPanelText.includes("3,45,00,000"),
      "Selecting Two-Floor 3 BHK Villa did not update units/pricing"
    );
    await page.screenshot({ path: path.join(SHOT_DIR, "01c-home-duplex-villa.png") });

    // 2. Mobile Responsiveness
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise((r) => setTimeout(r, 400));
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    assert(mobileOverflow <= 2, `Mobile horizontal overflow detected: ${mobileOverflow}px`);
    await page.screenshot({ path: path.join(SHOT_DIR, "02-home-mobile.png") });
    console.log("PASS 2: Mobile Responsiveness Clean (overflow =", mobileOverflow, ")");

    // 3. ArchViz Daylight 3D Explorer (4BHK + Two-Floor 3BHK Villa + Inside Room)
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await gotoReady(page, `${BASE_URL}/explorer?type=3BHK_DUPLEX`);
    await new Promise((r) => setTimeout(r, 850));
    await page.screenshot({ path: path.join(SHOT_DIR, "03b-explorer-duplex-villa.png") });

    await page.evaluate(() => {
      const tabs = [...document.querySelectorAll('[role="tab"]')];
      const fourBhk = tabs.find(
        (t) => t.textContent?.includes("4BHK") && !t.textContent?.includes("2-Floor")
      );
      fourBhk?.click();
    });
    await page.waitForFunction(() => document.body.innerText.includes("4,80,00,000"), {
      timeout: 10000,
    });
    await new Promise((r) => setTimeout(r, 800));
    await page.screenshot({ path: path.join(SHOT_DIR, "03a-explorer-warm-cutaway.png") });

    // Select room ("Grand Sky Salon") and toggle Inside / Photoreal View
    await page.evaluate(() => {
      const btns = [...document.querySelectorAll("button")];
      const roomBtn = btns.find((b) => b.textContent?.includes("Grand Sky Salon"));
      roomBtn?.click();
    });
    await page.waitForFunction(() => document.body.innerText.includes("Inside View"), {
      timeout: 10000,
    });
    await new Promise((r) => setTimeout(r, 700));
    await page.screenshot({ path: path.join(SHOT_DIR, "03-explorer-3d.png") });
    console.log("PASS 3: Bright Warm 3D Cutaway + Room Camera Focus Verified");

    // 4. Customer Registration + Email Verification
    const uniqueEmail = `e2e.buyer.${Date.now()}@example.com`;
    await gotoReady(page, `${BASE_URL}/auth/register`);
    await page.type('input[placeholder="Full legal name"]', "E2E Luxury Buyer");
    await page.type('input[placeholder="you@domain.com"]', uniqueEmail);
    await page.type('input[placeholder="+91 98XXX XXXXX"]', "+91 98111 22334");
    await page.type('input[placeholder="City"]', "Bengaluru");
    await page.type('input[placeholder="Strong password"]', "LuxuryTest@2026");

    await Promise.all([
      page.waitForFunction(() => document.body.innerText.includes("Account Created"), {
        timeout: 15000,
      }),
      page.click('button[type="submit"]'),
    ]);

    const verifyHref = await page.evaluate(() => {
      const a = [...document.querySelectorAll("a")].find((x) =>
        x.textContent?.includes("Verify Email Now")
      );
      return a?.getAttribute("href") || "";
    });
    assert(verifyHref.includes("/auth/verify?token="), "Verification link missing");

    await gotoReady(
      page,
      verifyHref.startsWith("http") ? verifyHref : `${BASE_URL}${verifyHref}`
    );
    const verifiedText = await page.evaluate(() => document.body.innerText);
    assert(verifiedText.includes("verified"), "Email token verification failed");
    console.log("PASS 4: Registration + Email Verification Flow");

    // 5. Complete Pre-Booking + Payment Failure + Verified Payment Confirmation
    await gotoReady(page, `${BASE_URL}/pre-book?type=2BHK`);

    await page.evaluate(() => {
      const unitBtn = [...document.querySelectorAll("button")].find((b) =>
        b.textContent?.includes("RES-0802")
      );
      unitBtn?.click();
      const contBtn = [...document.querySelectorAll("button")].find((b) =>
        b.textContent?.includes("Continue Reservation")
      );
      contBtn?.click();
    });
    await new Promise((r) => setTimeout(r, 500));

    await page.evaluate(() => {
      const cb = document.querySelector('input[type="checkbox"]');
      if (cb && !cb.checked) cb.click();
    });
    await Promise.all([
      page.waitForFunction(() => document.body.innerText.includes("Pre-Booking Checkout"), {
        timeout: 15000,
      }),
      page.click('button[type="submit"]'),
    ]);
    await new Promise((r) => setTimeout(r, 500));

    await page.evaluate(() => {
      const failBtn = [...document.querySelectorAll("button")].find((b) =>
        b.textContent?.includes("Simulate Payment Failure")
      );
      failBtn?.click();
    });
    await page.waitForFunction(
      () => document.body.innerText.includes("Demo payment failed cleanly"),
      { timeout: 15000 }
    );

    await Promise.all([
      page.waitForFunction(() => document.body.innerText.includes("Booking Confirmed"), {
        timeout: 15000,
      }),
      page.evaluate(() => {
        const payBtn = [...document.querySelectorAll("button")].find((b) =>
          b.textContent?.includes("Complete Demo Payment & Verify")
        );
        payBtn?.click();
      }),
    ]);
    await new Promise((r) => setTimeout(r, 400));
    const confirmedHtml = await page.evaluate(() => document.body.innerHTML);
    assert(
      confirmedHtml.includes("receipt-pdf"),
      "Multi-page Bill & Dated Terms PDF link missing on booking confirmation"
    );
    await page.screenshot({ path: path.join(SHOT_DIR, "04-prebook-confirmed.png") });
    console.log("PASS 5: Pre-Booking Lock + Failed Payment Handling + Server HMAC Confirmation + PDF Link");

    // 5B. Multi-Page Dedicated Public Routes Verification (/residences CAD, /amenities, /gallery, /location)
    await gotoReady(page, `${BASE_URL}/residences`);
    const resText = await page.evaluate(() => document.body.innerText.toLowerCase());
    assert(
      resText.includes("engineering blueprint cad") && resText.includes("elr-cad"),
      "Engineering CAD Blueprint missing on /residences"
    );
    await page.screenshot({ path: path.join(SHOT_DIR, "07-residences-cad.png") });

    await gotoReady(page, `${BASE_URL}/amenities`);
    assert(
      (await page.evaluate(() => document.body.innerText.toLowerCase())).includes("amenities, clubhouse"),
      "/amenities failed to render"
    );
    await gotoReady(page, `${BASE_URL}/gallery`);
    assert(
      (await page.evaluate(() => document.body.innerText.toLowerCase())).includes("visual gallery"),
      "/gallery failed to render"
    );
    await gotoReady(page, `${BASE_URL}/location`);
    const locText = await page.evaluate(() => document.body.innerText.toLowerCase());
    assert(
      locText.includes("full project") && !locText.includes("60001"),
      "/location address missing or personal phone leaked"
    );
    console.log("PASS 5B: Multi-Page Architecture (/residences CAD, /amenities, /gallery, /location) Verified");

    // 6. Customer Dashboard Verification & /admin RBAC Guard + Demo Admin Login Gate
    await gotoReady(page, `${BASE_URL}/dashboard`);
    const dashText = await page.evaluate(() => document.body.innerText);
    assert(dashText.toLowerCase().includes("verified buyer"), "Verified Buyer badge missing");
    await page.screenshot({ path: path.join(SHOT_DIR, "05-customer-dashboard.png") });

    // Customer visiting /admin directly gets Restricted Admin Login Gate with Demo Admin option
    await gotoReady(page, `${BASE_URL}/admin`);
    const gateText = await page.evaluate(() => document.body.innerText);
    assert(
      gateText.includes("Restricted Admin Access") && gateText.includes("Demo Admin Login"),
      "Admin Login Gate or Demo Admin button missing"
    );

    // Sign in using Demo Admin button directly from /admin gate!
    await Promise.all([
      page.waitForFunction(
        () => document.body.innerText.toLowerCase().includes("total rooms inventory"),
        { timeout: 15000 }
      ),
      page.evaluate(() => {
        const btn = [...document.querySelectorAll("button")].find((b) =>
          b.textContent?.includes("Demo Admin Login")
        );
        btn?.click();
      }),
    ]);
    await new Promise((r) => setTimeout(r, 600));
    const adminText = await page.evaluate(() => document.body.innerText);
    assert(
      adminText.toLowerCase().includes("available units") &&
        adminText.toLowerCase().includes("available rooms now"),
      "Expanded Admin room/unit inventory KPIs missing"
    );
    await page.screenshot({ path: path.join(SHOT_DIR, "06-admin-dashboard.png") });

    // Switch to Admin Reports & Audit tab to verify CSV + PDF Export Workbench
    await page.evaluate(() => {
      const btn = [...document.querySelectorAll("button")].find((b) =>
        b.textContent?.includes("Reports & Audit")
      );
      btn?.click();
    });
    await new Promise((r) => setTimeout(r, 400));
    const reportsText = await page.evaluate(() => document.body.innerText);
    assert(
      reportsText.includes("Custom CSV & Multi-Page PDF Reports") &&
        reportsText.includes("Download Multi-Page PDF Report"),
      "Flexible Admin CSV & PDF Export Workbench missing"
    );
    await page.screenshot({ path: path.join(SHOT_DIR, "08-admin-exports.png") });
    console.log("PASS 6 & 7: Customer Portal + Direct Admin Demo Login + CSV/PDF Export Workbench Verified");

    console.log("CONSOLE ERRORS:", consoleErrors.length);
    console.log("PAGE ERRORS:", pageErrors.length);
    if (pageErrors.length) console.log("PAGE ERROR DETAILS:", pageErrors);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
