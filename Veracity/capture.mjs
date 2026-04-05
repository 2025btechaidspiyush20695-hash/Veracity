import puppeteer from 'puppeteer';

(async () => {
  try {
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    page.on('console', msg => console.log('LOG:', msg.text()));
    page.on('pageerror', err => console.log('ERR:', err.message));
    page.on('requestfailed', request => console.log('REQ_FAIL:', request.url(), request.failure()?.errorText));
    
    await page.goto('http://localhost:5173/search/books', { waitUntil: 'networkidle2' });
    console.log("Page loaded");
    await browser.close();
  } catch (err) {
    console.error("Script error:", err);
  }
})();
