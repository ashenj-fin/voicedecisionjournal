import {test,expect} from '@playwright/test';
const ROOT='/voicedecisionjournal/';
async function message(page,text){
  await page.getByRole('textbox',{name:'Message',exact:true}).fill(text);
  await page.getByRole('button',{name:'Send reply',exact:true}).click();
}
async function selectTesla(page){
  const input=page.getByRole('combobox',{name:'Search company or instrument'});
  await input.fill('TS');
  await input.press('ArrowDown');
  await input.press('Enter');
  await expect(page.locator('.selected-asset')).toContainText('TSLA');
}
test('company, check-in, calendar, search and next decision preserve an earlier reason',async({page})=>{
  await page.goto(ROOT);
  await selectTesla(page);
  await expect(page.getByRole('button',{name:'Change',exact:true})).toBeFocused();
  await page.getByRole('button',{name:'Type instead',exact:true}).click();
  await message(page,'I will wait for results.');
  await expect(page.getByRole('button',{name:'Save decision',exact:true})).toBeDisabled();
  await message(page,'I want to see whether sales recover.');
  await page.getByText('A reason to return · optional',{exact:true}).click();
  await page.getByLabel('When will you revisit this?').fill('After quarterly results');
  await page.getByRole('button',{name:'Save decision',exact:true}).click();
  await expect(page.getByRole('region',{name:'Decision calendar'})).toBeVisible();
  await expect(page.locator('.week-days [aria-current=date]')).toContainText('1 saved');
  await page.locator('.week-days [aria-current=date]').click();
  await expect(page.locator('.calendar')).toBeVisible();
  await expect(page.locator('.journal-entry')).toHaveCount(1);
  await page.getByLabel('Find a decision or company').fill('Tesla');
  await page.locator('.journal-entry').click();
  await expect(page.locator('.check-in-cue')).toContainText('After quarterly results');
  await page.getByRole('button',{name:'Record next decision',exact:true}).click();
  await expect(page.locator('.previous-reason')).toContainText('I want to see whether sales recover.');
  await expect(page.locator('.selected-asset')).toContainText('TSLA');
  await message(page,'I will keep waiting because sales have not recovered.');
  await page.getByRole('button',{name:'Save decision',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Your decision is saved'})).toBeVisible();
  await page.reload();
  await page.getByRole('button',{name:/My journal/}).click();
  await page.getByLabel('Find a decision or company').fill('TSLA');
  await expect(page.locator('.journal-entry')).toHaveCount(2);
  await page.locator('.journal-entry').filter({hasText:'sales have not recovered'}).click();
  await page.getByRole('button',{name:'Open earlier decision'}).click();
  await expect(page.locator('.reason')).toContainText('I want to see whether sales recover.');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('custom labels, unselected queries and a failed external chart do not block capture',async({page})=>{
  await page.route('https://www.tradingview-widget.com/**',route=>route.abort());
  await page.goto(ROOT);
  await page.getByRole('combobox',{name:'Search company or instrument'}).fill('unselected');
  await page.getByRole('button',{name:'Type instead',exact:true}).click();
  await expect(page.locator('.selected-asset')).toHaveCount(0);
  await selectTesla(page);
  await expect(page.locator('iframe')).toHaveCount(0);
  await page.getByRole('button',{name:'View reference chart'}).click();
  await expect(page.locator('iframe')).toHaveAttribute('src',/^https:\/\/www.tradingview-widget.com\//);
  await expect(page.getByText(/Chart not showing/)).toBeVisible();
  await page.getByRole('button',{name:'Hide chart'}).click();
  await page.getByRole('button',{name:'Remove company or instrument'}).click();
  const input=page.getByRole('combobox',{name:'Search company or instrument'});
  await expect(input).toBeFocused();
  await input.fill('My private investment');
  await input.press('Enter');
  await expect(page.locator('.selected-asset')).toContainText('Personal label');
  await expect(page.getByRole('button',{name:'View reference chart'})).toHaveCount(0);
  await message(page,'I will wait because the valuation is unclear.');
  await page.getByRole('button',{name:'Save decision',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Your decision is saved'})).toBeVisible();
  await page.reload();
  await page.getByRole('button',{name:/My journal/}).click();
  await page.getByLabel('Find a decision or company').fill('private');
  await expect(page.locator('.journal-entry')).toHaveCount(1);
});
test('targeted speech correction replaces only the selected field',async({page})=>{
  await page.addInitScript(()=>{
    navigator.mediaDevices.getUserMedia=async()=>{
      const context=new AudioContext(), oscillator=context.createOscillator(), destination=context.createMediaStreamDestination();
      oscillator.connect(destination);oscillator.start();window.testAudioContext=context;await context.resume();return destination.stream;
    };
  });
  await page.route('**/api/transcribe',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Wait for the company results.'})}));
  await page.goto(ROOT);
  await page.getByRole('button',{name:'Type instead',exact:true}).click();
  await message(page,'Buy now because the price looks low.');
  const reason=await page.getByLabel('Your reason',{exact:true}).inputValue();
  test.skip(!(await page.evaluate(()=>!!window.MediaRecorder&&!!navigator.mediaDevices?.getUserMedia)),'Linux WebKit lacks MediaRecorder; real Safari speech remains unverified.');
  await page.getByRole('button',{name:'Record decision again'}).click();
  await expect(page.getByRole('button',{name:'Stop recording',exact:true})).toBeVisible();
  await page.waitForTimeout(1000);
  await page.getByRole('button',{name:'Stop recording',exact:true}).click();
  await expect(page.getByLabel('Your decision',{exact:true})).toHaveValue('Wait for the company results.');
  await expect(page.getByLabel('Your reason',{exact:true})).toHaveValue(reason);
  await page.getByRole('button',{name:'Save decision',exact:true}).click();
  await expect(page.locator('.original h2')).toHaveText('Wait for the company results.');
});
