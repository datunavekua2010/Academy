export type Point=[number,number];
export type Box={xmin:number;xmax:number;ymin:number;ymax:number};
/** Clip the infinite line through two points to the coordinate viewport. */
export function clipLine(a:Point,b:Point,box:Box):[Point,Point]|null {
 const [x1,y1]=a,[x2,y2]=b,dx=x2-x1,dy=y2-y1;
 if(![x1,y1,x2,y2].every(Number.isFinite)||(dx===0&&dy===0))return null;
 const points:Point[]=[];
 const add=(x:number,y:number)=>{if(x>=box.xmin-1e-9&&x<=box.xmax+1e-9&&y>=box.ymin-1e-9&&y<=box.ymax+1e-9&&!points.some(p=>Math.abs(p[0]-x)<1e-9&&Math.abs(p[1]-y)<1e-9))points.push([x,y]);};
 if(dx!==0)for(const x of [box.xmin,box.xmax])add(x,y1+(x-x1)*dy/dx);
 if(dy!==0)for(const y of [box.ymin,box.ymax])add(x1+(y-y1)*dx/dy,y);
 return points.length>=2?[points[0]!,points[1]!]:null;
}
export function graphLine(m:number,b:number,box:Box):[Point,Point] {
 const line=clipLine([0,b],[1,m+b],box);if(!line)throw Error('line outside graph');return line;
}
