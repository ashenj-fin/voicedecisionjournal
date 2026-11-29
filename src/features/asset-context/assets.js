// A starter catalogue, not a live/global exchange search or investment recommendation.
export const ASSETS = [
  ['NSE:RELIANCE','RELIANCE','Reliance Industries','NSE','India · Equity','रिलायंस'],
  ['NSE:TCS','TCS','Tata Consultancy Services','NSE','India · Equity','टीसीएस'],
  ['NSE:INFY','INFY','Infosys','NSE','India · Equity','इन्फोसिस'],
  ['NSE:HDFCBANK','HDFCBANK','HDFC Bank','NSE','India · Equity',''],
  ['NSE:ICICIBANK','ICICIBANK','ICICI Bank','NSE','India · Equity',''],
  ['NSE:SBIN','SBIN','State Bank of India','NSE','India · Equity','SBI'],
  ['NSE:ITC','ITC','ITC','NSE','India · Equity',''],
  ['NSE:BHARTIARTL','BHARTIARTL','Bharti Airtel','NSE','India · Equity',''],
  ['NASDAQ:TSLA','TSLA','Tesla','NASDAQ','US · Equity',''],
  ['NYSE:TSM','TSM','Taiwan Semiconductor Manufacturing','NYSE','US · ADR','TSMC'],
  ['NASDAQ:AAPL','AAPL','Apple','NASDAQ','US · Equity',''],
  ['NASDAQ:MSFT','MSFT','Microsoft','NASDAQ','US · Equity',''],
  ['NASDAQ:NVDA','NVDA','NVIDIA','NASDAQ','US · Equity',''],
  ['NASDAQ:AMZN','AMZN','Amazon','NASDAQ','US · Equity',''],
  ['NASDAQ:GOOGL','GOOGL','Alphabet','NASDAQ','US · Equity','Google'],
  ['OANDA:EURUSD','EURUSD','Euro / US dollar','OANDA','FX reference','EUR/USD'],
  ['OANDA:GBPUSD','GBPUSD','Pound / US dollar','OANDA','FX reference','GBP/USD'],
  ['OANDA:XAUUSD','XAUUSD','Gold / US dollar','OANDA','Spot reference','gold'],
  ['COINBASE:BTCUSD','BTCUSD','Bitcoin / US dollar','COINBASE','Crypto reference','BTC Bitcoin'],
  ['COINBASE:ETHUSD','ETHUSD','Ether / US dollar','COINBASE','Crypto reference','ETH Ethereum'],
].map(([id,symbol,name,exchange,category,aliases]) => ({id,symbol,name,exchange,category,aliases}));
export function searchAssets(query) {
  const q = query.trim().toLocaleLowerCase();
  const score = a => a.symbol.toLowerCase() === q ? 4 : a.symbol.toLowerCase().startsWith(q) ? 3 : a.name.toLowerCase().startsWith(q) ? 2 : 1;
  return ASSETS.filter(a => !q || `${a.symbol} ${a.name} ${a.exchange} ${a.aliases}`.toLocaleLowerCase().includes(q))
    .sort((a,b) => q ? score(b)-score(a) : 0).slice(0,8);
}
export function customAsset(name) { return {id:`custom:${name.trim().slice(0,80)}`, name:name.trim().slice(0,80),symbol:'',exchange:'',category:'Your label'}; }
export function chartSymbol(asset) { return ASSETS.find(a => a.id === asset?.id)?.id || null; }
export function chartUrl(asset) {
  const symbol=chartSymbol(asset);
  if (!symbol) return null;
  return 'https://www.tradingview-widget.com/embed-widget/advanced-chart/?locale=en#'+encodeURIComponent(JSON.stringify({symbol,interval:'D',timezone:'Asia/Kolkata',theme:'light',style:'1',locale:'en',autosize:true,allow_symbol_change:false,hide_side_toolbar:true,hide_top_toolbar:false,save_image:false,enable_publishing:false,support_host:'https://www.tradingview.com'}));
}
export function matchesEntry(entry, query) {
  const q=query.trim().toLocaleLowerCase();
  return !q || [entry.decision,entry.reason,entry.checkIn,entry.asset?.name,entry.asset?.symbol,entry.asset?.exchange].filter(Boolean).join(' ').toLocaleLowerCase().includes(q);
}
