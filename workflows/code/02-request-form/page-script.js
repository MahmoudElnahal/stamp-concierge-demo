var API=document.body.dataset.api,CHAT='https://YOUR-N8N-INSTANCE/webhook/stamp-concierge',CDN='';
var $=function(i){return document.getElementById(i)},H='',body=null,ITEMS=[],state='load',sel=null,chip='All',limit=12,asked='buy',vocab=[];
function rid(){var a=new Uint8Array(16);crypto.getRandomValues(a);return Array.from(a,function(x){return (x+256).toString(16).slice(1)}).join('')}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
var KN={buy:'Reserve a piece',source:'Find a piece',visit:'Appointment',sell:'Sell a bag'};
var CH={All:null,Birkin:['m','birkin'],Kelly:['m','kelly'],Constance:['m','constance'],Chanel:['b','chanel'],Watches:['c','watches'],Accessories:['c','accessories'],Shoes:['c','shoes'],Home:['c','home']};
var SY={black:'noir',white:'blanc',pink:'rose',red:'rouge',blue:'bleu',green:'vert',grey:'gris',gray:'gris',yellow:'jaune',purple:'violet',silver:'palladium',ghw:'gold',phw:'palladium',croc:'crocodile','بيركن':'birkin','بركن':'birkin','كيلي':'kelly','ميني':'mini','شانيل':'chanel','هيرميس':'hermes','هرمس':'hermes','كونستانس':'constance','ليندي':'lindy','رولكس':'rolex','اسود':'noir','ابيض':'blanc','وردي':'rose','احمر':'rouge','ازرق':'bleu','اخضر':'vert','ذهبي':'gold'};
var STOP=['with','in','and','a','the','of','for','size','cm'];
function norm(s){return Array.from(String(s||'').normalize('NFD')).map(function(c){var n=c.charCodeAt(0);if((n>767&&n<880)||(n>1610&&n<1632))return '';return n>1631&&n<1642?String(n-1632):c}).join('').toLowerCase().replace(/[^a-z0-9ء-ي]+/g,' ').trim()}
function near(a,b){if(Math.abs(a.length-b.length)>1)return false;var i=0;while(i<a.length&&a[i]===b[i])i++;var j=0;while(j<a.length-i&&j<b.length-i&&a[a.length-1-j]===b[b.length-1-j])j++;return Math.max(a.length,b.length)-i-j<=1||(a.length===b.length&&a.length-i-j===2&&a[i]===b[i+1]&&a[i+1]===b[i])}
function hit(h,t){return h.indexOf(' '+t)>-1||(SY[t]&&h.indexOf(' '+SY[t])>-1)}
function search(){var t=norm($('q').value).split(' ').filter(function(x){return x&&STOP.indexOf(x)<0}),c=CH[chip],pool=ITEMS.filter(function(p){return !c||p[c[0]].indexOf(c[1])===0});
function run(ts){return pool.filter(function(p){return ts.every(function(x){return hit(p.h,x)})})}
var r=run(t);if(!r.length&&t.length){r=run(t.map(function(x){if(x.length<4||ITEMS.some(function(p){return hit(p.h,x)}))return x;return vocab.find(function(v){return near(x,v)})||x}))}
return r.filter(function(p){return !p.sold}).concat(r.filter(function(p){return p.sold}))}
function pic(i,src,w){if(!src){i.style.visibility='hidden';return}var u=src+(src.indexOf('?')>0?'&':'?')+'width='+w,n=0;i.style.visibility='';i.onerror=function(){n++;if(n>2){i.style.visibility='hidden';return}setTimeout(function(){i.src=u+'&r='+n},700*n)};i.src=u}
function card(p,e){var b=el('button','c'+(p.sold?' sold':''));b.type='button';var i=el('img');i.alt='';if(!e)i.loading='lazy';pic(i,p.img,360);b.appendChild(i);b.appendChild(el('em','',p.sold?'Sold':'Available'));b.appendChild(el('span','',p.name));b.appendChild(el('strong','',p.price));b.onclick=function(){pick(p)};return b}
function draw(){var q=$('q').value.trim(),g=$('grid');g.textContent='';if(state!=='ok'){$('cnt').textContent=state==='load'?'Loading the pieces':'The list did not load. Type the name of the piece above and we will still get it.'}else{var r=search(),a=r.filter(function(p){return !p.sold}).length;$('cnt').textContent=r.length?a+' available'+(r.length>a?', '+(r.length-a)+' sold':''):'No match in the current list.';r.slice(0,limit).forEach(function(p,n){g.appendChild(card(p,n<6))});$('mr').hidden=r.length<=limit}
$('free').hidden=!q;$('fh').hidden=!!q;$('free').textContent='Not in the list? Ask for: '+q}
function chips(){var C=$('chips');C.textContent='';Object.keys(CH).forEach(function(k){var b=el('button','',k);b.type='button';b.setAttribute('aria-pressed',k===chip);b.onclick=function(){chip=k;limit=12;var x=C.scrollLeft;chips();C.scrollLeft=x;draw();$('list').scrollTop=0};C.appendChild(b)})}
function openPicker(s){limit=12;chip='All';$('q').value='';chips();draw();$('dg').showModal();$('list').scrollTop=0;if(s)$('q').focus()}
function pick(p){sel=p;$('dg').close();if(kind()==='source'&&asked!=='source')set(asked);sync();$('e1').textContent='';$('pf').scrollIntoView({block:'center'})}
function kind(){return document.querySelector('input[name=kind]:checked').value}
function set(k){document.querySelector('input[name=kind][value='+k+']').checked=true}
function sync(){var k=kind(),n='';if(sel&&(k==='buy'||k==='visit')){if(sel.sold){set('source');n='This piece is sold, so we will look for one like it for you.'}else if(sel.free&&k==='buy'){set('source');n='This piece is not in the current list, so we will look for it for you.'}k=kind()}
$('wb').hidden=k!=='visit';$('bf').hidden=k!=='sell';$('pf').hidden=k==='sell';$('open').hidden=!!sel;$('chosen').hidden=!sel;$('note').hidden=!n;$('note').textContent=n;
if(sel){$('cn').textContent=sel.name;$('cp').textContent=sel.free?'Your own words':sel.price+(sel.sold?', sold':', available');$('ci').hidden=!sel.img;if(sel.img)pic($('ci'),sel.img,200)}}
[].forEach.call(document.querySelectorAll('input[name=kind]'),function(x){x.onchange=function(){asked=x.value;sync()}});
$('browse').onclick=function(){openPicker(false)};$('find').onclick=function(){openPicker(true)};$('change').onclick=function(){openPicker(false)};$('x').onclick=function(){$('dg').close()};
$('q').oninput=function(){limit=12;draw();$('list').scrollTop=0};$('q').onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();$('q').blur()}};
$('mr').onclick=function(){limit+=24;draw()};
$('free').onclick=function(){var q=$('q').value.trim();if(q)pick({id:'',name:q,free:true,sold:false,img:'',price:''})};
function show(n){['s1','s2','s3'].forEach(function(s){$(s).hidden=s!==n});scrollTo(0,0)}
function fill(id,rows){var d=$(id);d.textContent='';rows.forEach(function(x){if(!x[1])return;var a=el('dt','',x[0]),b=el('dd','',x[1]);b.dir='auto';d.appendChild(a);d.appendChild(b)})}
function rows(b){return [['Request',KN[b.kind]],['Piece',b.piece],['Price on site',b.price],['When',b.when],['Name',b.name],['WhatsApp',b.phone],['Email',b.email],['Notes',b.notes]]}
$('f').onsubmit=function(e){e.preventDefault();var k=kind(),raw=$('phone').value.trim(),n=raw.replace(/[^0-9]/g,''),full=raw.charAt(0)==='+'||raw.slice(0,2)==='00'?'+'+n.replace(/^00/,''):'+'+$('cc').value+n.replace(/^0+/,'');var m=$('email').value.trim(),bag=$('bag').value.trim();
if(k==='sell'?!bag:!sel)return $('e1').textContent=k==='sell'?'Please describe your bag.':'Please choose or search for a piece.';
if(k==='visit'&&!$('when').value.trim())return $('e1').textContent='Please add the day and time you prefer.';
if(!$('name').value.trim())return $('e1').textContent='Please add your name.';
if(n.length<7||full.length>16)return $('e1').textContent='Please check your WhatsApp number.';
if(m&&!/^[^@ ]+@[^@ ]+[.][a-z]{2,}$/i.test(m))return $('e1').textContent='Please check your email address.';
$('e1').textContent='';H=rid();body={h:H,kind:k,piece:k==='sell'?bag:sel.name,item:k==='sell'?'':sel.id,when:k==='visit'?$('when').value.trim():'',name:$('name').value.trim(),phone:full,email:m,notes:$('notes').value.trim()};fill('d2',rows(Object.assign({price:k==='sell'||sel.free?'':sel.price+(sel.sold?' (sold)':'')},body)));show('s2')};
$('back').onclick=function(){show('s1')};
$('ok').onclick=function(){if($('ok').disabled)return;$('ok').disabled=true;$('e2').textContent='';fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){if(!d.ref)throw 0;$('t3').textContent='Request '+d.ref+' is registered';fill('d3',rows(Object.assign({},body,{piece:d.piece||body.piece,price:d.price,kind:d.kind||body.kind})));$('chat').href=CHAT+'#v='+H+'&l=en';show('s3')}).catch(function(){$('e2').textContent='It did not go through. Please try again.'}).then(function(){$('ok').disabled=false})};
$('more').onclick=function(){$('f').reset();sel=null;asked='buy';sync();show('s1')};
sync();
function load(t){fetch(API+'?list=1').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){if(!d.items||!d.items.length)throw 0;var W={};ITEMS=d.items.map(function(a){var p={id:a[0],name:a[1],b:norm(a[2]),c:norm(a[3]),m:norm(a[4]),price:a[8],sold:!!a[9],img:a[10]?(a[10].indexOf('http')===0?a[10]:CDN+a[10]):''};p.h=' '+norm(a.slice(1,8).join(' '))+' ';p.h.split(' ').forEach(function(w){if(w.length>3)W[w]=(W[w]||0)+1});return p});vocab=Object.keys(W).sort(function(a,b){return W[b]-W[a]});state='ok';if($('dg').open)draw()}).catch(function(){if(t)return setTimeout(function(){load(t-1)},1500);state='err';if($('dg').open)draw()})}
load(2);
