export const clampUnit=(x:number)=>Math.max(0,Math.min(1,x));
export function ease(x:number){
 const t=clampUnit(x);
 return t*t*(3-2*t);
}

const mix=(a:number,b:number,p:number)=>a+(b-a)*p;
type Bounds={width:number;height:number;startX:number;startY:number;size:number};

// Interpolate the image and the mask separately. The optics example reaches
// 2.40:1 first, then opens vertically for an immersive device-specific crop.
export function lensGeometry(bounds:Bounds,time:number){
 const {width,height,startX,startY,size}=bounds;
 const enter=ease((time-.06)/.2);
 const open=ease((time-.22)/.33);
 const expand=ease((time-.59)/.29);
 const wide=Math.min(width,height*2.4);
 const span=mix(size*(.82+.18*enter),wide,open);
 const w=mix(span*(.625+.375*open),width,expand);
 const h=mix(span/2.4,height,expand);
 const cx=mix(startX-size*.1*(1-enter),width/2,open);
 const cy=mix(startY,height/2,open);
 const left=cx-w/2,top=cy-h/2;
 // The original still is 16:9. Keep its aspect ratio and centre the
 // portrait crop on the musician (40% of the way across the still).
 const imageW=mix(span,Math.max(width,height*16/9),expand);
 const imageX=cx-imageW/2+Math.max(0,imageW-Math.max(span,w))*.10;
 return {left,top,w,h,imageW,imageX,expand};
}
