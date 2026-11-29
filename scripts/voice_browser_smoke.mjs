// Actual MediaRecorder -> Docker Whisper -> confirmation -> IndexedDB.
// Input is explicitly synthetic speech from espeak, never human evaluation.
import { chromium, expect } from '@playwright/test';
const browser = await chromium.launch({args:[
  '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream',
  '--use-file-for-fake-audio-capture=/tmp/journal-test.wav',
]});
try {
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGE ERROR:', e.message));
  page.on('console', m => { if (m.type()==='error') console.log('BROWSER ERROR:', m.text()); });
  page.on('response', r => { if(r.status()>=400) console.log('HTTP:',r.status(),r.url()); });
  await page.goto('http://127.0.0.1:3000/voicedecisionjournal/');
  console.log('Page status:', await page.title());
  await page.getByRole('button', {name:'Type instead', exact:true}).click();
  await page.getByLabel('Speech language').selectOption('en');
  await page.getByRole('button', {name:'Record reply', exact:true}).click();
  await expect(page.getByRole('button', {name:'Stop recording', exact:true})).toBeVisible();
  await page.waitForTimeout(8000);
  await page.getByRole('button', {name:'Stop recording', exact:true}).click();
  await expect(page.getByLabel('Your reason', {exact:true})).toHaveValue(/sales/i, {timeout:120000});
  await page.getByRole('button', {name:'Save decision', exact:true}).click();
  await expect(page.getByRole('heading', {name:'Your decision is saved'})).toBeVisible();
  await page.reload();
  await page.getByRole('button', {name:/My journal/}).click();
  await expect(page.locator('.journal-entry')).toHaveCount(1);
  await page.locator('.journal-entry').click();
  await expect(page.locator('.reason')).toContainText(/sales/i);
  console.log('PASS: synthetic microphone -> real Docker inference -> confirmation -> persistent retrieval');
} finally { await browser.close(); }
