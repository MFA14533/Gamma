export const clampUnit=(x:number)=>Math.max(0,Math.min(1,x));
export function ease(x:number){
 const t=clampUnit(x);
 return t*t*(3-2*t);
}

const mix=(a:number,b:number,p:number)=>a+(b-a)*p;
type Bounds={width:number;height:number;startX:number;startY:number;size:number;slotHeight?:number};

// The poster and video share the same native 2.40:1 composition. Reveal the
// sides of the opening 3:2 mask without cropping a second time on tall screens.
export function lensGeometry(bounds:Bounds,time:number){
 const {width,height,startX,startY,size}=bounds;
 const enter=ease((time-.06)/.2);
 const open=ease((time-.22)/.33);
 // In a single column, open inside the lens slot instead of obscuring the
 // story below it. Allow space for both the credit and the 44px play target.
 const wide=Math.min(width*(bounds.slotHeight ? .92 : width<height ? .88 : .86),height*1.24,1536);
 const spare=(bounds.slotHeight??0)-wide/2.4;
 const layout=spare>=142?'stack':spare>=58?'tight':'screen';
 const center=layout==='stack'?startY+10:layout==='tight'?startY-26:height/2;
 const imageW=mix(Math.min(size,wide*.9)*(.82+.18*enter),wide,open);
 const w=imageW*(.625+.375*open),h=imageW/2.4;
 const cx=mix(startX-size*.1*(1-enter),width/2,open);
 const cy=mix(startY,center,open);
 return {layout,left:cx-w/2,top:cy-h/2,w,h,imageW,imageX:cx-imageW/2};
}
