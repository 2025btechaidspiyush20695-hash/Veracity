import puppeteer from 'puppeteer';
import fs from 'fs/promises';

(async () => {
  try {
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    const allLogs = {};
    
    // Track logs
    page.on('pageerror', err => {
      const url = page.url();
      if (!allLogs[url]) allLogs[url] = [];
      allLogs[url].push(err.message);
    });

    const routes = [
      'http://localhost:5173/',
      'http://localhost:5173/categories',
      'http://localhost:5173/cart',
      'http://localhost:5173/wishlist',
      'http://localhost:5173/ProductListing'
    ];

    for (const route of routes) {
      await page.goto(route, { waitUntil: 'load' });
      await new Promise(r => setTimeout(r, 1000));
    }
    
    await fs.writeFile('browser_logs.json', JSON.stringify({ summary: Object.keys(allLogs).length === 0 ? "No Errors on any page!" : allLogs }, null, 2));
    await browser.close();
  } catch (err) {
    console.error("Test error:", err);
  }
})();
