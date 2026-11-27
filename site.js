const icons = {
  phone:'<path d="M8 3H5a2 2 0 0 0-2 2c0 8 8 16 16 16a2 2 0 0 0 2-2v-3l-5-2-2 2a15 15 0 0 1-6-6l2-2z"/>',
  pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',
  layers:'<path d="m2 8 10-5 10 5-10 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>'
};
document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[el.dataset.icon]+'</svg>'});
const cases = {
 sale:['Продать участок','Перед задатком посмотрите, указаны ли границы участка в ЕГРН. Если координат нет, регистрация перехода права по договору может быть приостановлена. Инженер поможет определить, требуется ли межевой план.',['Кадастровый номер или адрес','Выписку из ЕГРН, если есть','Желаемую дату сделки']],
 fence:['Разобраться с забором','До переноса забора стоит сопоставить ограждение с координатами в ЕГРН. Если границы уже определены, обсудите вынос точек на местность. Если сведений нет или выявлена ошибка, порядок работ будет другим.',['Адрес и кадастровый номер','Старый план участка, если сохранился','Описание спорной стороны и фотографии ограждения']],
 house:['Оформить дом','Для кадастрового учёта построенного дома обычно нужен технический план. Расскажите инженеру, какой дом построен и оформлен ли участок. Это поможет определить состав документов и необходимость обмеров.',['Адрес или кадастровый номер земли','Имеющиеся документы на участок и дом','Сведения о пристройках и реконструкции']]
};
const dialog=document.querySelector('dialog');
document.querySelectorAll('[data-case]').forEach(btn=>btn.onclick=()=>{
 const [title,intro,items]=cases[btn.dataset.case];document.querySelector('#dtitle').textContent=title;document.querySelector('#dintro').textContent=intro;
 document.querySelector('#dlist').replaceChildren(...items.map(i=>Object.assign(document.createElement('li'),{textContent:i})));dialog.showModal();
});
document.querySelector('#close').onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
function surface(canvas){const rect=canvas.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(rect.width*ratio);canvas.height=Math.round(rect.height*ratio);const ctx=canvas.getContext('2d');ctx.scale(ratio,ratio);return [ctx,rect]}
const overlay=document.querySelector('#outline'),layer=document.querySelector('#layer'),terrain=document.querySelector('.terrain');
let strength=1,target=1,velocity=0,frame=0,last=0;
function drawOutline(){
 const [c,r]=surface(overlay),t=terrain.getBoundingClientRect(),mobile=matchMedia('(max-width:730px)').matches;
 const s=mobile?t.width:Math.max(t.width,t.height),x=t.left-r.left+(t.width-s)/2,y=t.top-r.top+(t.height-s)*(mobile?1:.5);
 const points=[[.36,.074],[.928,.261],[.73,.901],[.085,.642]].map(([a,b])=>[x+a*s,y+b*s]);
 c.globalAlpha=Math.max(0,Math.min(1,strength));c.beginPath();points.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.fillStyle='#c9fd7321';c.fill();c.strokeStyle='#ddff99';c.lineWidth=2.4;c.shadowColor='#223511';c.shadowBlur=4;c.stroke();points.forEach(([a,b])=>{c.fillStyle='#d6fa83';c.fillRect(a-4,b-4,8,8);c.strokeStyle='#334825';c.lineWidth=1;c.strokeRect(a-4,b-4,8,8)});
}
function tick(now){const dt=Math.min((now-last)/1000,.025);last=now;velocity+=((target-strength)*420-velocity*39)*dt;strength+=velocity*dt;if(Math.abs(strength-target)+Math.abs(velocity)<.006){strength=target;velocity=0;frame=0}else{frame=requestAnimationFrame(tick)}drawOutline()}
layer.querySelector('.switch').classList.add('on');layer.onclick=()=>{target=1-target;layer.setAttribute('aria-pressed',String(!!target));layer.querySelector('.switch').classList.toggle('on',!!target);if(matchMedia('(prefers-reduced-motion: reduce)').matches){cancelAnimationFrame(frame);frame=0;strength=target;velocity=0;drawOutline()}else if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}};
function drawPlan(canvas,index){
 const [c,r]=surface(canvas),w=r.width,h=r.height;c.clearRect(0,0,w,h);c.translate(w*.5,h*.5);const k=Math.min(w/180,h/96);c.scale(k,k);c.rotate(-.20);
 for(let i=-12;i<13;i++){c.strokeStyle='#34493622';c.lineWidth=.65;c.beginPath();c.moveTo(i*12,-240);c.lineTo(i*12,240);c.moveTo(-420,i*12);c.lineTo(420,i*12);c.stroke()}
 const path=(pts,color,width=1,fill)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(fill){c.closePath();c.fillStyle=fill;c.fill()}c.strokeStyle=color;c.lineWidth=width;c.stroke()};
 const pts=[[-46,-28],[30,-36],[53,21],[-34,36],[-46,-28]];path(pts,'#334f37',1.8,index===0?'#b8d787':'#cad0ad');
 for(const [x,y] of pts.slice(0,4)){c.fillStyle='#f3f4da';c.fillRect(x-2,y-2,4,4);c.strokeStyle='#30432b';c.strokeRect(x-2,y-2,4,4)}
 if(index===1){c.setLineDash([3,3]);path([[-24,-48],[-10,52]],'#9b5535',2);c.setLineDash([]);path([[-15,-45],[1,50]],'#344e39',2)}
 if(index===2){path([[-22,10],[-22,-12],[-5,-26],[14,-15],[14,8],[-4,19],[-22,10]],'#344736',2,'#f2e9ce');path([[-22,-12],[-4,-2],[14,-15]],'#344736',1.4);path([[-4,-2],[-4,19]],'#344736',1.4)}
 if(index===0){c.beginPath();c.arc(3,1,10,0,Math.PI*2);c.fillStyle='#304d35';c.fill();path([[-2,1],[1,4],[8,-4]],'#e1f5af',1.8)}
}
function render(){drawOutline();document.querySelectorAll('.art canvas').forEach(drawPlan)}new ResizeObserver(render).observe(document.body);render();
