import React, {useEffect,useId,useRef,useState} from 'react';
import {Search, X, ChartNoAxesCombined, ExternalLink} from 'lucide-react';
import {searchAssets,customAsset,chartSymbol,chartUrl} from './assets.js';

export function AssetPicker({asset,onChange,disabled=false,locale='en',allowChart=true}) {
  const [query,setQuery]=useState(''), [open,setOpen]=useState(false), [editing,setEditing]=useState(false), [active,setActive]=useState(-1);
  const id=useId();
  const inputRef=useRef(null), changeRef=useRef(null), focusAfterChoice=useRef(false);
  useEffect(()=>{if(editing)inputRef.current?.focus();},[editing]);
  useEffect(()=>{if(focusAfterChoice.current){(asset?changeRef:inputRef).current?.focus();focusAfterChoice.current=false;}},[asset,editing]);
  useEffect(()=>{if(open&&active>=0)document.getElementById(`${id}-${active}`)?.scrollIntoView({block:'nearest'});},[active,open,id]);
  const matches=searchAssets(query);
  const custom=query.trim() && !matches.some(a=>a.symbol.toLowerCase()===query.trim().toLowerCase() || a.name.toLowerCase()===query.trim().toLowerCase());
  const choices=[...matches,...(custom?[customAsset(query)]:[])];
  const choose=a=>{focusAfterChoice.current=true;onChange(a);setOpen(false);setEditing(false);setQuery('');setActive(-1);};
  return <section className="asset-context" aria-label="Decision context">
    <div className="asset-label"><strong>{locale==='hi'?'कंपनी या साधन':'Company or instrument'}</strong><span>{locale==='hi'?'वैकल्पिक':'Optional'}</span></div>
    {asset && !editing ? <div className="selected-asset">
      <div><strong>{asset.symbol || asset.name}</strong>{asset.symbol && <span>{asset.name}</span>}<small>{asset.exchange ? `${asset.exchange} · ${asset.category}`:'Personal label · not a verified ticker'}</small></div>
      <button ref={changeRef} type="button" className="text-button" disabled={disabled} onClick={()=>{setEditing(true);setOpen(true);}}>Change</button>
      <button type="button" className="icon-button" aria-label="Remove company or instrument" disabled={disabled} onClick={()=>{focusAfterChoice.current=true;onChange(null);}}><X size={18}/></button>
    </div> : <div className="asset-search" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false);}}>
      <Search size={18} aria-hidden="true"/>
      <input ref={inputRef} role="combobox" aria-label="Search company or instrument" aria-autocomplete="list" aria-expanded={open} aria-controls={open?`${id}-options`:undefined} aria-activedescendant={open&&choices[active]?`${id}-${active}`:undefined}
        placeholder={locale==='hi'?'नाम या टिकर खोजें, जैसे TS या Infosys':'Search a name or ticker, e.g. TS or Infosys'} value={query} disabled={disabled} maxLength={80}
        onFocus={()=>setOpen(true)} onChange={e=>{setQuery(e.target.value);setActive(-1);setOpen(true);}}
        onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);return;}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();setOpen(true);setActive(i=>Math.max(0,Math.min(choices.length-1,i+(e.key==='ArrowDown'?1:-1))));}if(e.key==='Enter'&&open&&choices[Math.max(0,active)]){e.preventDefault();choose(choices[Math.max(0,active)]);}}}/>
      {open && <div className="asset-options" id={`${id}-options`} role="listbox" aria-label="Matching instruments">
        {choices.map((a,i)=><button type="button" role="option" aria-selected={active===i} id={`${id}-${i}`} key={a.id} tabIndex={-1} onMouseDown={e=>e.preventDefault()} onClick={()=>choose(a)}>
          <strong>{a.symbol || `Use “${a.name}” as a label`}</strong><span>{a.symbol?a.name:'No verified ticker or chart'}</span><small>{a.exchange || 'Custom'}</small>
        </button>)}
      </div>}
    </div>}
    {!asset && <small className="asset-help">Starter catalogue · no selection needed to record. Can’t find yours? Add your own label.</small>}
    {asset && allowChart && <ChartContext key={asset.id} asset={asset}/>}
  </section>;
}
export function ChartContext({asset}) {
  const [show,setShow]=useState(false);
  const symbol=chartSymbol(asset);
  if(!symbol)return null;
  const url='https://www.tradingview.com/chart/?symbol='+encodeURIComponent(symbol);
  return <div className="chart-context">
    <button type="button" className="text-button" aria-expanded={show} onClick={()=>setShow(!show)}><ChartNoAxesCombined size={17}/>{show?'Hide chart':'View reference chart'}</button>
    {show && <div className="external-chart">
      <p>External chart from TradingView · internet required. Prices may be delayed or unavailable.</p>
      <iframe title={`${asset.symbol} reference chart by TradingView`} src={chartUrl(asset)} height="360" loading="lazy" referrerPolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-popups" allowFullScreen/>
      <a href={url} target="_blank" rel="noopener noreferrer">{asset.symbol} chart on TradingView <ExternalLink size={14}/></a>
      <small>Chart not showing? Use the link above or keep recording. This is a current reference view, not a saved snapshot. Add a photo to preserve what you saw.</small>
    </div>}
  </div>;
}
