/* 954 共用月曆日期選擇（記一筆、帳戶 p12 記繳卡費、p08 開始／結束日期共用，樣式見 calendar.css）
   用法：layer.innerHTML = MFCal.html({title, today:[y,m,d], sel:'YYYY/MM/DD'|'', fut:bool, min:'YYYY/MM/DD', none:bool, iconX:'<svg…>', onPick:function(txt){}, onClose:function(){}})
   規則：fut=false → 今天以後灰色不可選；min → 早於 min 灰色；none=true → 多一顆「不選」（txt 回傳「不選」）。
   外觀＝帳戶 p12 記繳卡費月曆（947 版）：貼底抽屜、右上 ×、點日期即回傳；「×」點遮罩 Esc＝不回傳。 */
(function(){
var cur=null;
function pad(n){return (n<10?'0':'')+n}
function fmt(y,m,d){return y+'/'+pad(m)+'/'+pad(d)}
function key(s){var m=/(\d{4})\/(\d{1,2})\/(\d{1,2})/.exec(s||'');return m?(+m[1])*10000+(+m[2])*100+(+m[3]):0}
function build(){
  var o=cur,y=o.y,m=o.m,tk=o.today[0]*10000+o.today[1]*100+o.today[2],minK=key(o.min);
  var first=new Date(y,m-1,1).getDay(),dim=new Date(y,m,0).getDate();
  var nextOff=!o.fut&&(y*100+m)>=(o.today[0]*100+o.today[1]);
  var prevOff=!!minK&&(y*100+m)<=Math.floor(minK/100);
  var h='<div class="cal-nav"><button type="button" data-mfcal="nav" data-d="-1" aria-label="上個月"'+(prevOff?' disabled aria-disabled="true"':'')+'>‹</button><span class="ttl2">'+y+' 年 '+m+' 月</span><button type="button" data-mfcal="nav" data-d="1" aria-label="下個月"'+(nextOff?' disabled aria-disabled="true"':'')+'>›</button></div><div class="cal">';
  ['日','一','二','三','四','五','六'].forEach(function(w){h+='<span class="wd">'+w+'</span>'});
  for(var i=0;i<first;i++)h+='<span class="cd blank"></span>';
  for(var d=1;d<=dim;d++){
    var k=y*10000+m*100+d,t=fmt(y,m,d),off=(!o.fut&&k>tk)||k<minK;
    h+='<button type="button" class="cd'+(k===tk?' today':'')+(o.sel===t?' sel':'')+'"'+(off?' disabled aria-disabled="true"':' data-mfcal="day" data-v="'+t+'"')+(k===tk?' aria-current="date"':'')+' aria-label="'+t+(k===tk?'（今天）':'')+'">'+d+'</button>';
  }
  h+='</div><div class="cal-foot"><span class="hint">'+(o.fut?'可選未來日期':'今天以後的日期不能選')+'</span>'+(o.none?'<button type="button" class="b" data-mfcal="none">不選</button>':'')+'</div>';
  return '<div class="ov mfcal-ov" data-mfcal="ov"><div class="dlg accsheet calsheet mfcal" role="dialog" aria-modal="true" aria-label="選'+o.title+'" tabindex="-1"><button type="button" class="b ib accx" data-mfcal="close" aria-label="關閉">'+(o.iconX||'×')+'</button><div class="dh"><span></span><h3>'+o.title+'</h3><span></span></div><div class="db">'+h+'</div></div></div>';
}
function redraw(){var ov=document.querySelector('[data-mfcal="ov"]');if(!ov)return;ov.outerHTML=build();var dl=document.querySelector('.mfcal');if(dl)dl.focus()}
window.MFCal={
  html:function(o){
    cur={title:o.title||'選日期',today:o.today,sel:o.sel||'',fut:!!o.fut,min:o.min||'',none:!!o.none,iconX:o.iconX,onPick:o.onPick,onClose:o.onClose};
    var k=key(cur.sel)||(cur.today[0]*10000+cur.today[1]*100+cur.today[2]);
    cur.y=Math.floor(k/10000);cur.m=Math.floor(k/100)%100;
    return build();
  },
  isOpen:function(){return !!cur&&!!document.querySelector('[data-mfcal="ov"]')}
};
function close(){var f=cur&&cur.onClose;cur=null;if(f)f()}
document.addEventListener('click',function(e){
  if(!cur)return;var t=e.target.closest('[data-mfcal]');if(!t)return;
  var a=t.getAttribute('data-mfcal');
  if(a==='ov'&&e.target!==t)return;
  e.preventDefault();e.stopPropagation();
  if(a==='nav'){var m=cur.m+(+t.getAttribute('data-d')),y=cur.y;if(m<1){m=12;y--}if(m>12){m=1;y++}cur.m=m;cur.y=y;redraw()}
  else if(a==='day'){var f=cur.onPick,v=t.getAttribute('data-v');cur=null;if(f)f(v)}
  else if(a==='none'){var f2=cur.onPick;cur=null;if(f2)f2('不選')}
  else close();
},true);
document.addEventListener('keydown',function(e){if(cur&&e.key==='Escape'){e.stopPropagation();close()}},true);
})();
