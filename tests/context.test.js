import {test} from 'node:test';
import assert from 'node:assert/strict';
import {searchAssets,customAsset,chartUrl,chartSymbol,matchesEntry} from '../src/features/asset-context/assets.js';
import {newDraft,confirmEntry} from '../src/domain.js';
import 'fake-indexeddb/auto';
import {saveOnce,listEntries,resetAll} from '../src/storage.js';

test('ticker and name search is bounded, ranked and exchange-qualified',()=>{
  assert.equal(searchAssets('TS')[0].id,'NASDAQ:TSLA');
  assert.equal(searchAssets('tesla')[0].symbol,'TSLA');
  assert.equal(searchAssets('infosys')[0].id,'NSE:INFY');
  assert.equal(searchAssets('इन्फोसिस')[0].symbol,'INFY');
  assert.equal(searchAssets('unlisted enterprise xyz').length,0);
  assert.ok(searchAssets('').length<=8);
});
test('custom or unknown instruments never create an arbitrary chart URL',()=>{
  assert.equal(chartUrl(customAsset('Private company')),null);
  assert.equal(chartSymbol({id:'https://untrusted.example'}),null);
  const url=new URL(chartUrl(searchAssets('TSLA')[0]));
  assert.equal(url.origin,'https://www.tradingview-widget.com');
  assert.equal(JSON.parse(decodeURIComponent(url.hash.slice(1))).symbol,'NASDAQ:TSLA');
  assert.equal(customAsset('x'.repeat(100)).name.length,80);
});
test('new context survives storage and linked decision leaves original intact',async()=>{
  await resetAll();
  const first=confirmEntry({...newDraft(),transcript:'Wait because sales are uncertain.',decision:'Wait',reason:'Sales are uncertain.',asset:searchAssets('INFY')[0],checkIn:'After quarterly results'});
  await saveOnce(first);
  const next=confirmEntry({...newDraft(),transcript:'Wait because sales are still uncertain.',decision:'Wait again',reason:'Sales are still uncertain.',asset:first.asset,previousEntryId:first.id});
  await saveOnce(next);
  const all=await listEntries(), original=all.find(e=>e.id===first.id), followup=all.find(e=>e.id===next.id);
  assert.equal(original.reason,first.reason);
  assert.equal(original.checkIn,'After quarterly results');
  assert.equal(followup.previousEntryId,first.id);
  assert.equal(followup.asset.id,'NSE:INFY');
  assert.ok(matchesEntry(original,'infosys'));
  assert.ok(matchesEntry(original,'quarterly'));
  assert.ok(matchesEntry({decision:'Wait',reason:'Need results'},'results'));
  assert.equal(matchesEntry({decision:'Wait'},'INFY'),false);
  await resetAll();
});
