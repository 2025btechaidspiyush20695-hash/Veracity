import puppeteer from 'puppeteer';
import fs from 'fs/promises';

(async () => {
  try {
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    const logs = [];
    
    page.on('console', msg => logs.push({ type: 'console', text: msg.text() }));
    page.on('pageerror', err => logs.push({ type: 'pageerror', text: err.message }));
    
    await page.goto('http://localhost:5173/search/books', { waitUntil: 'networkidle2' });
    
    // Wait an extra second for React to crash if needed
    await new Promise(r => setTimeout(r, 1000));
    
    await fs.writeFile('browser_logs.json', JSON.stringify(logs, null, 2));
    console.log("Logs saved to browser_logs.json");
    await browser.close();
  } catch (err) {
    console.error("Script error:", err);
  }
})();
