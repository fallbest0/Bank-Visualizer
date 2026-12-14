const $ = selector => document.querySelector(selector);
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
let list=false;

function render(){
  let left=cents, bills=0, coins=0;
  let html='';
  for(const [value,label,src,size] of denominations){
    const count=Math.floor(left/value);
    if(!count)continue;
    left%=value;
    if(size) coins+=count;
    else bills+=count;
    const img='<img alt="" class="'+(size?'coin':'note')+'" src="assets/'+src+'">';
    html+='<article class="card"><div class="art" style="--size:'+ (size||0)+'px">'+img.repeat(Math.min(4,count))+'</div>'+
      '<div class="caption">'+label+'<span class="qty">× '+count.toLocaleString('en-US')+'</span></div>'+
      '<div class="subtotal">$'+dollars(count*value)+'</div></article>';
  }
  $('#summary').innerHTML=bills.toLocaleString('en-US')+' bill'+(bills===1?'':'s')+'<i></i>'+coins+' coin'+(coins===1?'':'s');
  results.classList.toggle('list',list && cents>0);
  results.innerHTML=html||'<div class="empty">Enter an amount above to see your bills and coins.</div>';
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
function setAmount(value){
  if(value>limit){$('#error').textContent='Maximum amount is $999,999.99';return}
  cents=value;
  $('#error').textContent='';
  amount.value=dollars(cents);
  fit();
  render();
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
document.querySelectorAll('[data-add]').forEach(btn=>btn.onclick=()=>setAmount(cents+Number(btn.dataset.add)*100));
for(const id of ['grid','list']){
  $('#'+id).onclick=()=>{
    list=id==='list';
    $('#list').setAttribute('aria-pressed',list);
    $('#grid').setAttribute('aria-pressed',!list);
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
