;(()=>{
if(!window.Phone?.takeIntro?.()||matchMedia('(prefers-reduced-motion: reduce)').matches)return
const logo=document.querySelector('header img')
const canvas=document.createElement('canvas')
canvas.width=720
canvas.height=1280
canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;object-fit:contain;background:#f6e6cd;z-index:9999;touch-action:none'
canvas.setAttribute('aria-hidden','true')
document.body.append(canvas)
const finish=()=>{canvas.remove();document.removeEventListener('visibilitychange',hide)}
function hide(){if(document.hidden)finish()}
document.addEventListener('visibilitychange',hide)
setTimeout(finish,3200)
const ctx=canvas.getContext('2d'),pi=Math.PI
function frame(t){
const c=ctx,cl=x=>Math.min(1,Math.max(0,x)),ease=x=>cl(x)**2*(3-2*cl(x)),at=(a,b)=>ease((t-a)/(b-a))
let bg=c.createRadialGradient(360,595,35,360,610,820)
bg.addColorStop(0,'#fffcf4');bg.addColorStop(1,'#f6e6cd');c.fillStyle=bg;c.fillRect(0,0,720,1280)
c.save();c.translate(360,555)
function circle(r,color,width){c.beginPath();c.arc(0,0,r,0,2*pi);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
let p=at(.36,1.42)
c.globalAlpha=.5*Math.sin(p*pi);circle(12+p*305,'#c7a06c',2);circle(5+p*255,'#c7a06c',1)
c.globalAlpha=1-at(.37,.54)
c.save();c.translate(0,-240*(1-cl(t/.4)**2));c.rotate(-.62+1.1*at(0,.4));c.fillStyle='#78142f';c.beginPath();c.ellipse(0,0,17,26,0,0,2*pi);c.fill();c.strokeStyle='#f9ecd9';c.lineWidth=3;c.beginPath();c.moveTo(0,-25);c.bezierCurveTo(-13,-6,13,6,0,25);c.stroke();c.restore()
c.save();c.globalAlpha=at(.36,.58);c.beginPath();c.arc(0,0,2+440*(1-(1-cl((t-.38)/1.12))**2),0,pi*2);c.clip();c.drawImage(logo,-225,-161,450,450);c.restore()
for(let i=-1;i<=1;i++){
let a=cl((t-.69-.12*i)/1.18)
c.globalAlpha=.65*Math.sin(pi*a)
c.strokeStyle='#ae7d42';c.lineWidth=3.4;c.lineCap='round';c.beginPath()
for(let j=0;j<45;j++){let y=j/44;c.lineTo(i*13+4*Math.sin(y*6+a*5+i),16-36*a-27*y)}
c.stroke()}
c.restore()
c.save();c.translate(360,917);c.globalAlpha=at(1.05,1.6);c.strokeStyle='#b08c57';c.lineWidth=1.7
for(const s of [-1,1]){c.beginPath();c.moveTo(s*19,0);c.lineTo(s*(19+108*at(1.14,1.74)),0);c.stroke()}
c.rotate(pi/4);c.fillStyle='#791632';c.fillRect(-5,-5,10,10);c.restore()
c.globalAlpha=at(1.24,1.78);c.font='bold 19px sans-serif';c.textAlign='center';c.fillStyle='#174937';c.fillText('N I C A R A G U A',360,975-10*at(1.2,1.85));c.globalAlpha=1
}
let start
function play(now){
 if(!canvas.isConnected)return
 if(start===undefined)start=now
 const elapsed=now-start
 if(elapsed>=2800||!ctx)return finish()
 if(logo.complete&&logo.naturalWidth)frame(elapsed/1000)
 requestAnimationFrame(play)
}
requestAnimationFrame(play)
})()
