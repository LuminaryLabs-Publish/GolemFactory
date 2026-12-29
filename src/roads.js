// Offsets in world units at seven stations, from the enemy gate to the foundry.
// Width varies around the islands. The mirror variant reflects both color and geometry.
const cuts=[
 ['Millrace',      .23,-.14,1.48,[-.2,-1.3,-.74,.67,1.36,.38,-.2],[0,.03,.51,-.28,-.24,.25,0]],
 ['Copper switch',-.77,.24,1.05,[0,1.12,-.22,-1.32,-.5,1.03,.07],[0,-.56,.72,.03,.8,-.5,0]],
 ['Twin glaciers', .28,.12,1.73,[0,-.48,.4,-.22,.17,-.72,.08],[0,1.05,-.3,-.83,-.15,1.12,0]],
 ['Orchid bend',   .46,-.24,1.33,[0,.19,1.53,.69,-1.43,-.58,0],[0,.82,-.48,.59,-.51,.68,0]],
 ['Kiln teeth',   -.12,.05,1.09,[0,-1.03,.73,-.52,.98,-.97,0],[0,.13,-.42,1.22,-.32,.34,0]],
 ['Estuary',      -.6,-.11,2.03,[0,1.14,1.11,.02,-1.33,-.72,0],[0,-.45,.19,1.02,-.2,.39,0]],
 ['Root vault',    .96,.17,1.13,[0,.53,-.95,-1.36,-.11,1.27,0],[0,-.33,.67,-.34,1.08,-.32,0]],
 ['Amethyst rift',-.42,.26,1.38,[0,.24,1.34,-.36,-1.26,.36,0],[0,1.15,-.38,.22,-.28,1.04,0]],
 ['Palace causeway',0,0,1.56,[0,-.24,.03,0,-.03,.24,0],[0,-.68,.85,1.22,.83,-.68,0]],
 ['Crown of ash', .35,-.21,1.64,[0,.82,-.72,-1.18,.8,1.18,0],[0,.42,.88,-.48,.69,-.16,0]]
]
function hermite(list,z){
 const t=Math.max(0,Math.min(5.99999,3+z/2.8)),i=t|0,u=t-i
 const a=list[Math.max(0,i-1)],b=list[i],c=list[i+1],d=list[Math.min(6,i+2)]
 return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
}
export function landscape(c,variant=0){
 const [title,river,slope,span,turns,gaps]=cuts[c]
 return {title,river,slope:slope*(variant?-1:1),span,turns,gaps,mirror:!!variant}
}
export function laneX(l,z,f){
 const t=f.road
 if(!t)return (l-1)*4
 const k=l-1,sign=t.mirror?-1:1,turn=hermite(t.turns,z)
 const width=3.93+hermite(t.gaps,z)
 return sign*(turn*(1-.27*Math.abs(k))+(1-Math.abs(k))*.39*Math.sin(1.13*z+f.c))+k*width
}
export function roadAt(x,z,f){
 let lane=0,best=Infinity
 for(let i=0;i<3;i++){
   const d=Math.abs(laneX(i,z,f)-x)
   if(d<best){best=d;lane=i}
 }
 return lane
}
export function crossing(l,f){
 let z=f.road.river
 for(let i=0;i<5;i++)z=f.road.river+laneX(l,z,f)*f.road.slope
 return z
}
// Path length changes movement time. Flagged express roads help both armies.
export function travel(f,z,l){
 const slope=(laneX(l,z+.15,f)-laneX(l,z-.15,f))/.3
 return (f.fast===l?1.18:1)/Math.sqrt(1+slope*slope)
}
