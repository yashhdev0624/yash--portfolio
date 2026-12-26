// Render a real perspective-projected rotating 3D point cloud on Canvas2D.
// The small canvas and visibility checks keep the hero lightweight.
export function createNeuralSphere(canvas){
  const ctx=canvas.getContext("2d"); if(!ctx)return;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const visual=canvas.closest(".hero-visual");
  const count=150, golden=Math.PI*(3-Math.sqrt(5));
  const points=Array.from({length:count},(_,i)=>{
    const y=1-(i/(count-1))*2,r=Math.sqrt(1-y*y),a=golden*i;
    return [Math.cos(a)*r,y,Math.sin(a)*r];
  });
  const edges=[];
  for(let i=0;i<count;i++) for(let j=i+1;j<count;j++){
    const a=points[i],b=points[j],d=(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
    if(d<.105)edges.push([i,j]);
  }
  let width=0,height=0,dpr=1,mouseX=0,mouseY=0,visible=true,raf=0;
  function resize(){const r=canvas.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);width=r.width;height=r.height;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);if(reduced) draw(0);}
  function draw(time){
    const t=reduced?0:time*.00028;ctx.clearRect(0,0,width,height);
    const radius=Math.min(width,height)*.36,cx=width/2,cy=height/2,angle=t+mouseX*.5,tilt=.34+mouseY*.35;
    const ca=Math.cos(angle),sa=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt);
    const projected=points.map(([x,y,z])=>{
      const xx=x*ca+z*sa,zz=z*ca-x*sa,yy=y*ct-zz*st,z2=y*st+zz*ct,p=3.7/(3.7-z2);
      return [cx+xx*radius*p,cy+yy*radius*p,z2,p];
    });
    const g=ctx.createRadialGradient(cx,cy,0,cx,cy,radius*1.5);g.addColorStop(0,"#7285fa22");g.addColorStop(.65,"#6579ff14");g.addColorStop(1,"transparent");ctx.fillStyle=g;ctx.fillRect(0,0,width,height);
    for(const [a,b] of edges){const p=projected[a],q=projected[b],z=(p[2]+q[2])/2;ctx.strokeStyle=`rgba(120,160,255,${.12+(z+1)*.19})`;ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();}
    projected.sort((a,b)=>a[2]-b[2]).forEach(([x,y,z,p],i)=>{ctx.fillStyle=i%12===0?"#9eeaff":`rgba(139,155,255,${.25+(z+1)*.34})`;ctx.beginPath();ctx.arc(x,y,1.2*p,0,Math.PI*2);ctx.fill();});
    ctx.save();ctx.translate(cx,cy);ctx.rotate(-.46);ctx.strokeStyle="#9b9dff59";ctx.lineWidth=.7;ctx.beginPath();ctx.ellipse(0,0,radius*1.35,radius*.39,0,0,Math.PI*2);ctx.stroke();ctx.restore();
  }
  function animate(t){raf=0;if(!visible||document.hidden||reduced)return;draw(t);raf=requestAnimationFrame(animate);}
  const start=()=>{if(!raf&&!reduced&&visible&&!document.hidden)raf=requestAnimationFrame(animate);};
  new ResizeObserver(resize).observe(canvas); resize(); draw(0);
  if(!reduced){
    visual.addEventListener("pointermove",e=>{const r=visual.getBoundingClientRect();mouseX=(e.clientX-r.left)/r.width-.5;mouseY=(e.clientY-r.top)/r.height-.5;const image=visual.querySelector(".hero-portrait");image.style.transform=`translate3d(${mouseX*15}px,${mouseY*12}px,0) rotateY(${mouseX*5}deg)`;});
    visual.addEventListener("pointerleave",()=>{mouseX=mouseY=0;visual.querySelector(".hero-portrait").style.transform="";});
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)start();else if(raf){cancelAnimationFrame(raf);raf=0;}},{threshold:0}).observe(canvas);
    document.addEventListener("visibilitychange",()=>{if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0;}else start();});
    start();
  }
}
