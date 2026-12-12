import { chromium } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';

// Embed the same typefaces as the portfolio, keeping private paths out of the PDF.
let html = await readFile('content/cv.html', 'utf8');
for (const family of ['inter', 'source-serif-4']) {
  const font = await readFile(`node_modules/@fontsource-variable/${family}/files/${family}-latin-wght-normal.woff2`);
  html = html.replace(`{{${family}}}`, `data:font/woff2;base64,${font.toString('base64')}`);
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.emulateMedia({ media: 'print' });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true });
  for (const file of ['Cho_Hyun_Joon_CV.pdf', 'Hyeonjun_Cho_CV.pdf']) {
    await writeFile('public/cv/' + file, pdf);
  }
} finally {
  await browser.close();
}
