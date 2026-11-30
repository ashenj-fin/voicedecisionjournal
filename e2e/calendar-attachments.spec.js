import {test,expect} from '@playwright/test';
import {newDraft,confirmEntry} from '../src/domain.js';
const ROOT='/voicedecisionjournal/';
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jG1cAAAAASUVORK5CYII=','base64');
async function message(page,text){await page.getByRole('textbox',{name:'Message',exact:true}).fill(text);await page.getByRole('button',{name:'Send reply',exact:true}).click();}
test('attachment menu selects a screenshot that survives save, refresh and calendar retrieval',async({page})=>{
 await page.goto(ROOT);await page.getByRole('button',{name:'Type instead',exact:true}).click();
 const plus=page.getByRole('button',{name:'Add attachment',exact:true});await plus.click();
 await expect(page.getByRole('group',{name:'Attachment options'})).toBeVisible();
 await page.keyboard.press('Escape');await expect(plus).toBeFocused();await expect(plus).toHaveAttribute('aria-expanded','false');
 await plus.click();const chooser=page.waitForEvent('filechooser');
 await page.getByRole('button',{name:'Add photo or screenshot',exact:true}).click();
 await (await chooser).setFiles({name:'decision-chart.png',mimeType:'image/png',buffer:png});
 await expect(page.getByAltText('decision-chart.png')).toBeVisible();
 await message(page,'I will wait because I want to compare the results with this chart.');
 await page.getByRole('button',{name:'Save decision',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Your decision is saved'})).toBeVisible();
 await page.reload();await page.getByRole('button',{name:'Decision calendar',exact:true}).click();
 await expect(page.locator('.journal-entry')).toHaveCount(1);
 await expect(page.locator('.journal-entry')).toContainText('1 attachment');
 if((await page.viewportSize()).width>600)await page.getByRole('button',{name:/Open decision: I will wait/}).click();
 else await page.locator('.journal-entry').click();
 const photo=page.getByAltText('decision-chart.png');await expect(photo).toBeVisible();
 const bytes=await photo.evaluate(async img=>Array.from(new Uint8Array(await (await fetch(img.src)).arrayBuffer())));
 expect(bytes).toEqual([...png]);
 await expect(page.locator('.reason')).toContainText('compare the results');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('calendar opens saved month, shows multiple decisions and handles empty months and today',async({page})=>{
 await page.goto(ROOT);
 const entries=[1,2,3].map(n=>confirmEntry({...newDraft(),decision:`Decision ${n}`,reason:`Reason ${n}`,transcript:`Decision ${n} because reason ${n}.`},new Date(`2026-01-15T12:0${n}:00Z`)));
 await page.evaluate(async items=>{
  const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('voice-decision-journal-v1',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
  await new Promise((resolve,reject)=>{const tx=db.transaction('entries','readwrite');items.forEach(e=>tx.objectStore('entries').put(e));tx.oncomplete=resolve;tx.onerror=reject;});db.close();
 },entries);
 await page.reload();await page.getByRole('button',{name:'Decision calendar',exact:true}).click();
 await expect(page.locator('.calendar-top h2')).toHaveText('January 2026');
 await expect(page.getByRole('button',{name:'2026-01-15, 3 decisions',exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('.journal-entry')).toHaveCount(3);
 if((await page.viewportSize()).width>600)await expect(page.getByRole('button',{name:'+1 more',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Next month',exact:true}).click();await expect(page.locator('.journal-entry')).toHaveCount(0);
 await page.getByRole('button',{name:'Go to latest saved decision',exact:true}).click();await expect(page.locator('.journal-entry')).toHaveCount(3);
 await page.getByLabel('Find a decision or company').fill('Decision 2');await expect(page.locator('.journal-entry')).toHaveCount(1);
 if((await page.viewportSize()).width>600)await expect(page.locator('.calendar-event')).toHaveCount(1);
 await page.getByRole('button',{name:'Today',exact:true}).click();await expect(page.locator('.calendar-date[aria-current=date]')).toHaveAttribute('aria-pressed','true');
 await page.getByLabel('Find a decision or company').fill('Decision 1');await expect(page.locator('.calendar-top h2')).toHaveText('January 2026');await expect(page.locator('.journal-entry')).toHaveCount(1);
});
test('an unfinished decision is labelled as a draft and can resume from an empty calendar',async({page})=>{
 await page.goto(ROOT);await page.getByRole('button',{name:'Type instead',exact:true}).click();await message(page,'I will wait because I need more time.');
 await page.getByRole('button',{name:'Decision calendar',exact:true}).click();
 await expect(page.getByRole('heading',{name:'No saved decisions yet'})).toBeVisible();
 await page.getByRole('button',{name:'Resume draft',exact:true}).click();
 await expect(page.getByLabel('Your decision',{exact:true})).toHaveValue(/I will wait/);
 await page.getByRole('button',{name:'Save decision',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Your decision is saved'})).toBeVisible();
 await page.getByRole('button',{name:'Decision calendar',exact:true}).click();
 await expect(page.locator('.journal-draft')).toHaveCount(0);
 await expect(page.locator('.journal-entry')).toHaveCount(1);
});
