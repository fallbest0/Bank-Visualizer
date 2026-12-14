const $ = selector => document.querySelector(selector);
const themeSwitch = $('#theme');
function applyTheme() {
  const theme = savedTheme || (systemTheme.matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;
  themeSwitch.setAttribute('aria-checked', theme === 'dark');
  themeSwitch.title = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
}
applyTheme();
systemTheme.addEventListener('change', applyTheme);
themeSwitch.onclick = () => {
  savedTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme();
  try { localStorage.setItem('cashcount-theme', savedTheme); } catch {}
};

const amount = $('#amount');
const results = $('#results');
const limit = 99999999;
const denominations = [
  [10000,'$100 bill','b100.webp'],[5000,'$50 bill','b50.webp'],
  [2000,'$20 bill','b20.webp'],[1000,'$10 bill','b10.webp'],
  [500,'$5 bill','b5.webp'],[100,'$1 bill','b1.webp'],
  [25,'Quarter','quarter.webp',94],[10,'Dime','dime.webp',72],
  [5,'Nickel','nickel.webp',84],[1,'Penny','penny.webp',76]
];
const dollars = cents => (cents/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
let cents=27368;
let view='hand';
let renderedView, renderedAmount;

function render(quickAdd = false){
  if (renderedAmount === cents && renderedView === view) return;
  const entering = renderedView !== view || !renderedAmount;
  const previous = new Map();
  if (!entering) {
    for (const row of results.children) previous.set(row.dataset.key, row);
  }
  let left=cents, bills=0, coins=0;
  const groups=[];
  let html='';
  for(const [value,label,src,size] of denominations){
    const count=Math.floor(left/value);
    if(!count)continue;
    left%=value;
    groups.push({value,label,src,size,count});
    if(size) coins+=count;
    else bills+=count;
    if(view==='hand') continue;
    const img='<img alt="" class="'+(size?'coin':'note')+'" src="assets/'+src+'">';
    html+='<article class="card" data-key="'+value+'-'+count+'"><div class="art" style="--size:'+ (size||0)+'px">'+img.repeat(Math.min(4,count))+'</div>'+
      '<div class="caption">'+label+'<span class="qty">× '+count.toLocaleString('en-US')+'</span></div>'+
      '<div class="subtotal">$'+dollars(count*value)+'</div></article>';
  }
  $('#summary').innerHTML=bills.toLocaleString('en-US')+' bill'+(bills===1?'':'s')+'<i></i>'+coins+' coin'+(coins===1?'':'s');
  results.classList.toggle('hand',view==='hand' && cents>0);
  if(view==='hand' && cents)html=drawHands(groups);
  results.classList.toggle('list',view==='list' && cents>0);
  // Retain unchanged panels so adding dollars never replays the coin animation.
  const template=document.createElement('template');
  template.innerHTML=html||'<div class="empty">Enter an amount above to see your bills and coins.</div>';
  const rows=Array.from(template.content.children, (row,index)=>{
    const existing=previous.get(row.dataset.key);
    if (existing) return existing;
    row.style.setProperty('--delay', (index*32)+'ms');
    if (entering) row.classList.add('enter');
    else if (quickAdd) row.classList.add('updated');
    return row;
  });
  if (entering) results.replaceChildren();
  for (const old of previous.values()) if (!rows.includes(old)) old.remove();
  rows.forEach((row,i)=>{
    if(results.children[i]!==row) results.insertBefore(row,results.children[i] || null);
  });
  renderedView=view;
  renderedAmount=cents;
}
function fit(){
  const ctx=document.createElement('canvas').getContext('2d');
  const style=getComputedStyle(amount);
  const entry=$('.entry');
  entry.style.fontSize='';
  const text=amount.value||amount.placeholder;
  const available=$('.hero').clientWidth-94;
  for(let i=0;i<2;i++){
    ctx.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
    const width=ctx.measureText(text).width+parseFloat(style.letterSpacing)*(text.length-1)+3;
    amount.style.width=width+'px';
    if(entry.offsetWidth<=available)break;
    entry.style.fontSize=Math.floor(parseFloat(style.fontSize)*available/entry.offsetWidth)+'px';
  }
}
function setAmount(value,quickAdd=false){
  if(value>limit){$('#error').textContent='Maximum amount is $999,999.99';return}
  cents=value;
  $('#error').textContent='';
  amount.value=dollars(cents);
  fit();
  render(quickAdd);
  if(quickAdd && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    amount.animate([{transform:'translateY(4px)',opacity:.75},{transform:'none',opacity:1}],
      {duration:260,easing:'ease-out'});
  }
}
amount.addEventListener('input',()=>{
  const raw=amount.value.trim().replace(/^\$\s*/,'');
  if(!/^(?:\d{0,6}|\d{1,3},\d{3})(?:\.\d{0,2})?$/.test(raw)){
    amount.value=amount.dataset.last??dollars(cents);
    $('#error').textContent='Use up to six digits and two decimal places.';
    return;
  }
  $('#error').textContent='';
  amount.value=raw.replace(',','');
  amount.dataset.last=amount.value;
  const [whole,fraction='']=amount.value.split('.');
  cents=Number(whole)*100+Number(fraction.padEnd(2,'0'));
  fit();
  render();
});
amount.onfocus=()=>{
  amount.value=cents?dollars(cents).replace(',',''):'';
  amount.dataset.last=amount.value;
  fit();
  amount.select();
};
amount.onblur=()=>setAmount(cents);
amount.onkeydown=e=>{if(e.key==='Enter')amount.blur()};
$('#edit').onclick=()=>{amount.focus();amount.select()};
$('#clear').onclick=()=>{setAmount(0);amount.focus()};
document.querySelectorAll('[data-add]').forEach(btn=>btn.onclick=()=>setAmount(cents+Number(btn.dataset.add)*100,true));
for(const button of document.querySelectorAll('.switch button')){
  button.onclick=()=>{
    view=button.id;
    for(const item of document.querySelectorAll('.switch button')) item.setAttribute('aria-pressed',item===button);
    render();
  };
}
$('#help').onclick=()=>$('dialog').showModal();

// Fine curved lines echo the engraved patterns of a banknote.
let engraving='';
for(let i=0;i<60;i++){
  engraving+='<path d="M-20 '+(50+i*4.4)+' C125 '+(-100+i*9)+' 228 '+(335-i*4.7)+' 345 295"/>';
  engraving+='<path d="M750 -30 C925 '+(-40+i*6.3)+' 905 '+(275-i*5.5)+' 1130 '+(-25+5*i)+'"/>';
}
$('#waves').innerHTML=engraving;
render();
fit();
document.fonts.ready.then(fit);
window.addEventListener('resize',fit);

function drawHands(groups) {
  const notes = groups.filter(g=>!g.size);
  const coins = groups.filter(g=>g.size);
  return handPanel(notes, false)+handPanel(coins, true);
}

function handPanel(groups, coins) {
  if (!groups.length) return '';
  const title = coins?'Coins':'Bills';
  const total = groups.reduce((sum,g)=>sum+g.value*g.count,0);
  const count = groups.reduce((sum,g)=>sum+g.count,0);
  const labels = groups.map(g=>`<div class="group">${coins?g.value+'¢':g.label.split(' ')[0]} <span>× ${g.count.toLocaleString('en-US')}</span></div>`).join('');
  const icon = coins
    ? '<circle cx="9" cy="9" r="6.8"/><path d="M14.5 9.2a6.6 6.6 0 1 1-6 7.1M9 7v4"/>'
    : '<rect x="2" y="4" width="20" height="13" rx="2"/><circle cx="12" cy="10.5" r="3"/><path d="M5 20.5h14M5.5 10.5h.1M18.5 10.5h.1"/>';
  // Reserve a spot for each smaller denomination when a large stack is abbreviated.
  const pieces = groups.flatMap((g,i)=>Array(i===0 ? g.count-Math.max(count-12,0) : g.count).fill(g));
  return `<article class="in-hand" data-key="${title}-${total}">
    <div class="hand-heading"><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>${title} <strong>$${dollars(total)}</strong></div>
    ${coins?showChange(pieces):showBills(pieces)}
    <div class="items">${labels}</div>
    ${count>12?'<div class="excess">Showing 12 of '+count.toLocaleString('en-US')+' bills</div>':''}
  </article>`;
}

function showBills(pieces) {
  const step=Math.min(16,84/Math.max(1,pieces.length-1));
  const notes=pieces.map((g,i)=>{
    const a=(i-(pieces.length-1)/2)*step;
    return `<g transform="translate(406 505)">
      <g class="fan" style="--angle:${a}deg">
      <g transform="translate(0 -260) rotate(90)">
        <rect x="-345" y="-147" width="690" height="294" fill="#dad6c7" filter="url(#edge-shadow)"/>
        <image class="paper" x="-346" y="-148" width="692" height="296" href="assets/${g.src}"/>
        <rect x="-346" y="-148" width="692" height="296" fill="url(#bend)"/>
      </g>
      </g>
    </g>`;
  }).reverse().join('');
  return `<svg class="hand-art" aria-hidden="true" viewBox="-262 -165 1336 1030">
    <defs>
      <clipPath id="left"><path d="M12 1024 C69 929 119 845 135 797 Q144 762 143 672 Q140 623 145 600 C144 561 135 551 167 522 L200 494 L254 432 Q272 405 330 399 L490 448 Q519 464 495 486 L501 507 Q528 535 487 558 C513 590 478 608 447 613 Q425 630 409 631 L381 663 Q386 673 375 685 C375 734 355 783 334 828 Q325 874 292 894 Q264 912 235 1024Z"/></clipPath>
      <clipPath id="thumb"><path d="M272 618 C302 602 312 572 341 535 C362 504 381 479 397 468 C420 454 441 464 451 483 C462 504 451 527 433 559 Q425 576 405 602 Q374 644 369 673 L292 711Z"/></clipPath>
      <filter id="finger-shadow" x="-50%" width="200%" y="-50%" height="200%"><feDropShadow dx="6" dy="6" stdDeviation="7" flood-color="#5d2a0b" flood-opacity=".43"/></filter>
      <filter id="edge-shadow" x="-20%" width="140%" y="-20%" height="140%"><feDropShadow dx="5" dy="-5" stdDeviation="5" flood-color="#281e0a" flood-opacity=".36"/></filter>
      <linearGradient id="bend" x1="1" y1="0" x2="0" y2=".08">
        <stop stop-color="#210f00" stop-opacity=".2"/><stop offset=".27" stop-color="#fff" stop-opacity=".05"/><stop offset=".5" stop-color="#341500" stop-opacity=".06"/><stop offset=".84" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <image style="filter:brightness(1.015)" width="1536" height="1024" href="assets/hands.png" clip-path="url(#left)"/>
    ${notes}
    <g filter="url(#finger-shadow)"><image style="filter:brightness(1.015)" width="1536" height="1024" href="assets/hands.png" clip-path="url(#thumb)"/></g>
  </svg>`;
}

function showChange(pieces) {
  const layouts = [
    [],[[1120,540]],[[1063,509],[1162,561]],[[1058,488],[1168,521],[1094,584]],
    [[1045,506],[1155,466],[1153,573],[1060,604]],
    [[1045,475],[1150,511],[1033,574],[1110,617],[1235,569]],
    [[1048,490],[1166,479],[1112,560],[1205,581],[1044,627],[1128,654]],
    [[1059,469],[1164,457],[1019,566],[1117,549],[1213,549],[1080,637],[1165,626]],
    [[1031,503],[1132,438],[1193,529],[1109,536],[1010,600],[1093,632],[1181,625],[1260,582]],
    [[1036,483],[1148,436],[1232,516],[1137,537],[1018,590],[1210,601],[1080,664],[1160,678],[1091,569]]
  ];
  const change=pieces.map((g,i)=>{
    const [x,y]=layouts[pieces.length][i];
    const radius=g.size*.62;
    return `<g transform="translate(${x} ${y}) rotate(${[15,-24,19,-12,8,35,-9,-17,22][i]})">
       <g class="drop" style="--wait:${i*60+85}ms">
       <circle r="${radius-1}" cy="3" fill="${g.value===1?'#884829':'#756455'}" filter="url(#coin-shadow)"/>
       <g clip-path="url(#round)" transform="scale(${radius})"><image class="change" href="assets/${g.src}" x="-1" y="-1" width="2" height="2"/><circle r="1" fill="url(#light)"/></g>
       </g>
    </g>`;
  }).join('');
  return `<svg class="hand-art" aria-hidden="true" viewBox="535 43 1268 978">
    <defs>
      <clipPath id="palm"><path d="M1140 1024 Q1087 880 1067 830 C1043 765 985 739 956 613 Q940 535 946 489 L935 399 Q923 353 925 321 Q901 193 965 220 L955 166 C952 126 995 109 1016 142 C1001 87 1070 65 1086 138 C1096 98 1133 103 1150 137 Q1168 167 1177 199 C1190 219 1208 252 1211 278 L1242 379 L1283 470 Q1290 434 1303 414 Q1306 370 1351 332 C1381 302 1417 316 1409 335 L1389 372 L1384 432 Q1365 484 1370 537 Q1373 561 1359 580 Q1327 633 1305 680 L1289 706 Q1286 740 1308 780 C1345 875 1409 953 1443 1024Z"/></clipPath>
      <clipPath id="round"><circle r=".992"/></clipPath>
      <filter id="coin-shadow" x="-60%" width="220%" y="-60%" height="220%"><feDropShadow dx="1" dy="5" stdDeviation="6" flood-color="#49220f" flood-opacity=".62"/></filter>
      <linearGradient id="light" x1="0" y1="0" x2=".2" y2="1"><stop stop-color="#fff" stop-opacity=".21"/><stop offset=".5" stop-color="#ffd6b6" stop-opacity=".04"/><stop offset="1" stop-color="#542b12" stop-opacity=".25"/></linearGradient>
    </defs>
    <image style="filter:brightness(1.015)" width="1536" height="1024" href="assets/hands.png" clip-path="url(#palm)"/>
    ${change}
  </svg>`;
}
