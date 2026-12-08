// Render a soft, continuous wax surface from overlapping moving droplets.
const canvas = document.querySelector('#lava');
const ctx = canvas.getContext('2d', {alpha:false});
const pixels = ctx.createImageData(canvas.width, canvas.height);
const waxButton = document.querySelector('.playWax');
let playing = true;
let visible = false;
let request = 0;
let elapsed = 0;
let previous = 0;
const drops = [[.18,.23,.17,.42],[.46,.44,.13,.62],[.69,.74,.2,.33],[.88,.18,.09,.51],[.25,.96,.21,.37],[.64,.08,.085,.73]];
function paint() {
  const t = elapsed * .00038;
  const violet = canvas.closest('.detail').classList.contains('violet');
  const blobs = drops.map(([x,y,r,s],i) => [x + .11*Math.sin(t*s+i), y + .24*Math.sin(t*s*1.4+i*2), r*r]);
  let offset = 0;
  for (let y=0; y<canvas.height; y++) {
    for (let x=0; x<canvas.width; x++) {
      const u = x/canvas.width, v = y/canvas.height;
      let field=0, dx=0, dy=0;
      for (const [bx,by,r] of blobs) {
        const a=(u-bx)*1.15, b=v-by, d=a*a+b*b+.001;
        const k=r/d;
        field+=k; dx+=a*k/d; dy+=b*k/d;
      }
      const edge=Math.max(0, Math.min(1,(field-1.12)*9));
      const rim=Math.exp(-Math.abs(field-1.26)*3);
      const light=Math.max(0,(-dx-dy*.7)/Math.sqrt(1+dx*dx+dy*dy));
      const glass=Math.max(0,1-Math.hypot(u-.27,v-.75));
      const shine=rim*(.25+.75*light);
      pixels.data[offset++]=(1-edge)*(8+15*glass)+edge*(43+48*light+112*shine)+(violet?12:0);
      pixels.data[offset++]=(1-edge)*(14+42*glass)+edge*(9+11*light+68*shine);
      pixels.data[offset++]=(1-edge)*(64+127*glass)+edge*(100+51*light+82*shine);
      pixels.data[offset++]=255;
    }
  }
  ctx.putImageData(pixels,0,0);
}
function tick(now) {
  if (!previous || now-previous>=48) {
    elapsed+=previous ? Math.min(100,now-previous) : 0;
    previous=now; paint();
  }
  request=requestAnimationFrame(tick);
}
function sync() {
  cancelAnimationFrame(request); previous=0;
  waxButton.textContent=playing?'Pause lava':'Play lava';
  if (visible && playing) request=requestAnimationFrame(tick);
}
waxButton.addEventListener('click',()=>{playing=!playing;sync()});
document.querySelectorAll('[data-palette]').forEach(button=>button.addEventListener('click',()=>requestAnimationFrame(paint)));
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
paint();sync();
