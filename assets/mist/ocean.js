(()=>{
 const root=document.getElementById("mist-ocean"),get=s=>root.querySelector(s);
 const canvas=get('canvas'),ctx=canvas.getContext('2d'),symbol=get('.mo-symbol'),tile=get('.mo-symbol rect'),art=get('.mo-symbol svg > g'),sky=get('.mo-sky'),word=get('.mo-word'),cta=get('.mo-go'),replay=get('.mo-replay');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),min=Math.min,max=Math.max,pi=Math.PI,sin=Math.sin,cos=Math.cos;
 const smooth=n=>{n=max(0,min(1,n));return n*n*(3-2*n)};
 const controls=get('.mo-symbol path[id]').getAttribute('d').match(/-?[\d.]+/g).map(Number);
 const outline=[];
 for(let i=0;i<=12*34;i++){
   const seg=min(11,Math.floor(i/34)),u=i/34-seg,v=1-u,k=seg*6;
   const cubic=j=>v*v*v*controls[k+j]+3*u*v*v*controls[k+j+2]+3*u*u*v*controls[k+j+4]+u*u*u*controls[k+j+6];
   const x=(cubic(0)-101.6)/382.8;
   outline.push([x,(cubic(1)*1.035-225.74)/400,smooth(x*9)*smooth((1-x)*9),i<=204?-1:1]);
 }
 const mark=get('.mo-mark');
 let resting=false,w=0,h=0,size=0,ms=0,frame=null,last=null;
 let gentle=reduce.matches,inView=!('IntersectionObserver' in window);
 const dpr=()=>min(2,Math.max(1.5,window.devicePixelRatio||1));
 function measure(){
   const width=canvas.clientWidth,height=canvas.clientHeight,dim=symbol.offsetWidth;
   if(!width||!height)return;
   if(w===width&&h===height&&size===dim&&canvas.width===Math.round(width*dpr()))return;
   resting=false;w=width;h=height;size=dim;
   canvas.width=Math.round(w*dpr());canvas.height=Math.round(h*dpr());
   ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
   paint(ms);
 }
 function lines(ph,fade,bg,amp){
   const cy=h/2,cx=w/2;
   if(bg<1){
     for(let k=0;k<17;k++){
       let t=(k-8)/8;
       ctx.strokeStyle='rgb(7,'+(142+5*k)+',221)';ctx.lineWidth=.95;
       ctx.globalAlpha=.21*fade*(1-bg);
       ctx.beginPath();
       for(let j=0;j<=154;j++){
         const x=j/154*2-1,dy=36*sin(5.8*x+ph+t*.96)+22*cos(9.2*x+ph*.72+t*.5)+17*t;
         ctx.lineTo((x+1)*cx,cy+dy*amp);
       }
       ctx.stroke();
     }
   }
   if(bg<=0)return;
   const ink=ctx.createLinearGradient(0,0,w,0);
   [[0,'#00bbac'],[.215,'#1897e0'],[.445,'#64b6f82b'],[.50,'#64b6f800'],[.555,'#64b6f820'],[.76,'#2e71f1'],[1,'#635de0']].forEach(([s,c])=>ink.addColorStop(s,c));
   ctx.strokeStyle=ink;
   const a=amp*min(1.62,.82+w/2150);
   const count=46;
   for(let i=0;i<count;i++){
     const t=i/(count-1)-.5;
     ctx.globalAlpha=bg*(.30-.19*Math.abs(2*t));
     ctx.lineWidth=(i===0||i===count-1?1.25:.85)*min(1.3,size/110);
     ctx.beginPath();ctx.moveTo(-2,cy+(23+138*t)*a);
     ctx.bezierCurveTo(cx*.37,cy+(-118-74*t)*a,cx*.52,cy+(106-78*t)*a,cx,cy+30*t*a);
     ctx.bezierCurveTo(cx*1.48,cy+(-106+138*t)*a,cx*1.64,cy+(122-148*t)*a,w+2,cy+(-40-81*t)*a);
     ctx.stroke();
   }
 }
 function paint(t){
   if(!w)return;
   // Reduced motion: fade in the finished mark without moving the page controls.
   mark.style.opacity=gentle?smooth(t/450):1;
   if(gentle)t=2700;
   const fold=smooth((t-410)/870),fade=smooth(t/210),bg=smooth((t-390)/920),ph=pi*2*1.43*(1-smooth(t/1170));
   const plate=smooth((t-1420)/240),snap=1+.04*smooth((t-1420)/200)-.04*smooth((t-1620)/130);
   const unit=(size/116)*min(1.25,.68+w/2200);
   const transfer=smooth((fold-.963)/.037);
   sky.style.opacity=bg;
   if(t<1310||!resting){
     ctx.clearRect(0,0,w,h);
     lines(ph,fade,bg,unit);
     resting=t>=1310;
   }
   if(transfer<1){
     const span=.94*w*(1-fold)+size*.957*fold;
     ctx.globalAlpha=fade*(1-smooth((transfer-.5)*2));
     const grad=ctx.createLinearGradient(0,h/2-unit*55,0,h/2+unit*55);
     [[0,'#52f5c5'],[.32,'#02d7c7'],[.58,'#00b7f7'],[.84,'#006ee6'],[1,'#073eab']].forEach(([s,c])=>grad.addColorStop(s,c));
     ctx.fillStyle=grad;ctx.beginPath();
     for(const [x,y,env,sign] of outline){
       const osc=-cos(2*pi*(2.55*(x-.33)+.22*(1-fold)*(x-.5))+ph);
       const start=env*(osc*46+sign*(6+3*cos(ph+x*10)));
       ctx.lineTo(w/2+(x-.5)*span,h/2+unit*start*(1-fold)+y*size*fold);
     }
     ctx.closePath();ctx.fill();
   }
   ctx.globalAlpha=1;
   art.style.opacity=transfer;
   symbol.style.transform='scale('+snap+')';
   symbol.style.setProperty('--shadow',plate*.22);
   tile.style.transform='scale('+plate+')';
   const title=1-(1-min(1,max(0,(t-1700)/660)))**3, button=1-(1-min(1,max(0,(t-2160)/540)))**3;
   word.style.opacity=title;word.style.transform='translateY('+(1-title)*19+'px)';
   cta.style.opacity=button;cta.style.transform='translateY('+(1-button)*11+'px)';
   cta.style.visibility=button>0?'visible':'hidden';
 }
 function tick(now){
   frame=null;
   if(document.hidden||!inView)return;
   const end=gentle?450:2700;
   // Count visible frames only, even if the first paint was delayed.
   if(last!==null)ms=min(end,ms+min(100,max(0,now-last)));
   last=now;
   paint(ms);
   if(ms<end)frame=requestAnimationFrame(tick);
 }
 function sync(){
   if(frame!==null)cancelAnimationFrame(frame);
   frame=null;last=null;
   if(!document.hidden&&inView&&ms<(gentle?450:2700))frame=requestAnimationFrame(tick);
 }
 function play(reduced){
   gentle=reduced;ms=0;paint(ms);sync();
 }
 replay.addEventListener('click',()=>play(false));
 reduce.addEventListener('change',()=>{gentle=false;ms=2700;paint(ms);sync()});
 document.addEventListener('visibilitychange',sync);
 // A restored page retains the finished frame and does not rerun this script.
 window.addEventListener('pageshow',event=>{if(event.persisted)play(reduce.matches)});
 if('IntersectionObserver' in window){
   new IntersectionObserver(([entry])=>{
     inView=entry.isIntersecting;
     sync();
   }).observe(mark);
 }
 measure();
 if('ResizeObserver' in window)new ResizeObserver(measure).observe(canvas);
 window.addEventListener('resize',measure,{passive:true});
 sync();
})();

(()=>{
 const viewer=document.getElementById("enlarge");
 const shot=viewer.querySelector("div");
 for(const button of document.querySelectorAll(".shots button")){
   button.addEventListener("click",()=>{
     viewer.setAttribute("aria-label",button.nextElementSibling.textContent);
     shot.replaceChildren(button.querySelector(".photo").cloneNode(true));
     viewer.showModal();
   });
 }
 viewer.querySelector("button").addEventListener("click",()=>viewer.close());
 viewer.addEventListener("click",event=>{if(event.target===viewer)viewer.close()});
 viewer.addEventListener("close",()=>shot.replaceChildren());
})();
