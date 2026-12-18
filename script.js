(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var money=function(a,b){return '$'+a.toFixed(2)+' – $'+b.toFixed(2)};

/* ---- data ---- */
var money=function(p){return '₹'+p};

/* packet ki image (SVG) – c1=packet ka rang, c2=seal ka rang */
function pack(c1,c2,em,label){
  return '<svg viewBox="0 0 120 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+label+'">'+
  '<rect x="14" y="6" width="92" height="14" rx="2" fill="'+c2+'"/>'+
  '<path d="M16 20H104L109 130H11Z" fill="'+c1+'"/>'+
  '<rect x="12" y="130" width="96" height="14" rx="2" fill="'+c2+'"/>'+
  '<rect x="22" y="26" width="8" height="98" fill="#fff" opacity=".22"/>'+
  '<rect x="30" y="46" width="60" height="62" rx="10" fill="#fff" opacity=".92"/>'+
  '<text x="60" y="80" font-size="30" text-anchor="middle">'+em+'</text>'+
  '<text x="60" y="98" font-size="8.5" font-weight="700" text-anchor="middle" fill="'+c1+'" font-family="Poppins,sans-serif">'+label.toUpperCase()+'</text>'+
  '</svg>';
}

/* [rang1, rang2, emoji, naam, price(₹), weight] */
var cats=[
 ['#e8a317','#b87a0a','🥔','CHIPS'],['#c0392b','#8e271c','🥨','NAMKEEN'],['#8b5a2b','#5e3b17','🍪','BISCUITS'],
 ['#f4b400','#c08a00','🍜','NOODLES'],['#6d3a1f','#40200f','🍫','CHOCOLATE'],['#d35400','#9a3d00','🌶️','MASALA'],
 ['#2e7d32','#1b5e20','🍵','TEA'],['#1565c0','#0d47a1','🧃','JUICE PACK']
];
var tabData={
 snack:[
  ['#e8a317','#b87a0a','🥔','Classic Chips','20','52g'],
  ['#c0392b','#8e271c','🥨','Aloo Bhujia','50','200g'],
  ['#2e7d32','#1b5e20','🌿','Mint Chips','20','52g'],
  ['#d35400','#9a3d00','🧆','Masala Namkeen','45','150g'],
  ['#7b1fa2','#4a148c','🍿','Popcorn Pack','30','60g']],
 biscuit:[
  ['#8b5a2b','#5e3b17','🍪','Choco Cookies','30','120g'],
  ['#1565c0','#0d47a1','🍘','Cream Biscuit','25','100g'],
  ['#c0392b','#8e271c','🍪','Butter Cookies','40','150g'],
  ['#f4b400','#c08a00','🍞','Glucose Biscuit','10','80g'],
  ['#6d3a1f','#40200f','🍫','Choco Wafer','20','75g']],
 noodle:[
  ['#f4b400','#c08a00','🍜','Masala Noodles','14','70g'],
  ['#c0392b','#8e271c','🍜','Chicken Noodles','15','70g'],
  ['#2e7d32','#1b5e20','🍝','Veg Pasta','35','200g'],
  ['#d35400','#9a3d00','🍜','Cup Noodles','50','65g'],
  ['#7b1fa2','#4a148c','🍲','Instant Soup','25','45g']],
 masala:[
  ['#c0392b','#8e271c','🌶️','Red Chilli Powder','60','100g'],
  ['#f4b400','#c08a00','🟡','Haldi Powder','45','100g'],
  ['#8b5a2b','#5e3b17','🫘','Garam Masala','55','50g'],
  ['#d35400','#9a3d00','🧂','Chaat Masala','40','50g'],
  ['#2e7d32','#1b5e20','🌿','Kasuri Methi','30','25g']],
 drink:[
  ['#2e7d32','#1b5e20','🍵','Green Tea','120','25 bags'],
  ['#6d3a1f','#40200f','☕','Instant Coffee','150','50g'],
  ['#1565c0','#0d47a1','🧃','Mango Juice','20','200ml'],
  ['#c0392b','#8e271c','🍎','Apple Juice','20','200ml'],
  ['#f4b400','#c08a00','🍵','Masala Chai','110','250g']]
};
var top=[tabData.snack[0],tabData.biscuit[0],tabData.noodle[0],tabData.masala[0],tabData.drink[0]];
var org=[tabData.snack[1],tabData.biscuit[1],tabData.noodle[1],tabData.masala[1],tabData.drink[1],tabData.snack[2]];
var instaBg=['#e3c27a','#c8553d','#7a9e3b','#8a5a33','#d9a441','#9bb36a'];

/* ---- render ---- */
function product(p){
  return '<div class="prod"><div class="im">'+pack(p[0],p[1],p[2],p[3].split(' ')[0])+'</div>'+
  '<small>'+p[5]+'</small><h4>'+p[3]+'</h4>'+
  '<div class="row"><span class="pr">'+money(p[4])+'</span><span class="stars">★★★★☆</span></div>'+
  '<button class="add" data-name="'+p[3]+'">Add to Cart</button></div>';
}
function renderBest(k){$('#bestTrack').innerHTML=tabData[k].map(product).join('');$('#bestTrack').scrollLeft=0}
$('#catTrack').innerHTML=cats.map(function(c){
  return '<div class="cat"><div class="im">'+pack(c[0],c[1],c[2],c[3].split(' ')[0])+'</div><b>'+c[3]+'</b><small>12 Items</small></div>'}).join('');
renderBest('snack');
$('#topTrack').innerHTML=top.map(product).join('');
$('#olist').innerHTML=org.map(function(p){
  return '<div class="oi"><div class="im">'+pack(p[0],p[1],p[2],p[3].split(' ')[0])+'</div><div><h5>'+p[3].toUpperCase()+'</h5><small>'+p[5]+'</small><b>'+money(p[4])+'</b></div></div>'}).join('');
/* hero + promo cards ke packets */
function pk(p){return pack(p[0],p[1],p[2],p[3].split(' ')[0])}
$('#heroImg').innerHTML=[tabData.snack[0],tabData.biscuit[0],tabData.noodle[0],tabData.masala[0],tabData.drink[0]]
  .map(function(p,i){return '<span class="hp" style="transform:rotate('+[-8,5,-4,7,-6][i]+'deg) translateY('+[0,14,-8,10,0][i]+'px)">'+pk(p)+'</span>'}).join('');
$('#pe1').innerHTML=pk(tabData.snack[0])+pk(tabData.snack[1]);
$('#pe2').innerHTML=pk(tabData.biscuit[0])+pk(tabData.biscuit[1]);
$('#pe3').innerHTML=pk(tabData.noodle[0])+pk(tabData.masala[0]);

/* ---- tabs ---- */
$('#tabs').addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;
  document.querySelectorAll('#tabs button').forEach(function(x){x.classList.remove('on')});
  b.classList.add('on');renderBest(b.dataset.tab);
});

/* ---- sliders ---- */
document.addEventListener('click',function(e){
  var a=e.target.closest('.arrow');if(!a)return;
  var t=document.getElementById(a.dataset.target);
  t.scrollBy({left:a.dataset.dir*(t.clientWidth*0.6)});
});

/* ---- cart + toast ---- */
var count=0,tt;
function toast(msg){var t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('show')},2000)}
document.addEventListener('click',function(e){
  var b=e.target.closest('.add');if(!b)return;
  count++;$('#cartCount').textContent=count;toast(b.dataset.name+' added to cart');
});
$('#playBtn').addEventListener('click',function(){toast('Yahan apna video link / modal lagao')});

/* ---- mobile menu ---- */
$('#burger').addEventListener('click',function(){$('#menu').classList.toggle('open')});

/* ---- countdown (30 din ka deal) ---- */
var end=Date.now()+154*864e5+18*36e5+47*6e4;
function pad(n){return n<10?'0'+n:''+n}
function tick(){
  var d=Math.max(0,end-Date.now());
  $('#d').textContent=Math.floor(d/864e5);
  $('#h').textContent=pad(Math.floor(d%864e5/36e5));
  $('#m').textContent=pad(Math.floor(d%36e5/6e4));
  $('#s').textContent=pad(Math.floor(d%6e4/1e3));
}
tick();setInterval(tick,1000);

/* ---- app form ---- */
$('#appForm').addEventListener('submit',function(e){
  e.preventDefault();$('#appMsg').textContent='Thanks! Link aapke email par bhej diya jayega.';e.target.reset();
});
})();
