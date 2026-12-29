import {sunlight,paintLand} from './src/light.js'
import {landscape} from './src/roads.js'
import {T,PI,TAU,cores,Batch,turret,figure,gold,bronze,char,dark,slate,aqua,red,ivory} from './src/models.js'
const canvas=document.createElement('canvas')
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,600)
const sun=new T.DirectionalLight(0xffe4c1,2.68);sun.position.set(-12,20,10)
const fill=new T.HemisphereLight(0xfff4e0,0x657798,1.46)
const rim=new T.DirectionalLight(0xafffff,1.25);rim.position.set(3,4,-6)
scene.add(sun,fill,rim);sunlight(renderer,sun,fill,rim)
const group=new T.Group();scene.add(group)
const batch=new Batch(group,true),b=batch.add.bind(batch)
const frameWidth=6,cols=18,rows=20,pitch=.760945,cos=.648848
// Six poses for each pattern. Same scene units, camera and materials as the game.
const grid=(col,row,cell,mid)=>[(col+.5-cols/2)*cell,((row+.5-rows/2)*cell+cos*mid)/pitch]
window.bake=(mode)=>{
 let cell=mode===5?7.75:3.57,mid=mode===5?2.25:1.05
 const h=mode===5?5:rows,pixel=mode===5?224:116
 renderer.setSize(cols*pixel,h*pixel,false)
 cam.left=-cols*cell/2;cam.right=cols*cell/2;cam.top=rows*cell/2;cam.bottom=(rows/2-h)*cell
 cam.position.set(0,100*pitch,100*cos);cam.lookAt(0,0,0);cam.updateProjectionMatrix()
 let side=mode===0||mode===5?1:0
 batch.begin()
 for(let j=0;j<(mode===5?36:60);j++)for(let t=0;t<6;t++){
   let k=Math.floor(j/12),body=Math.floor(j/3)%4,weapon=j%3
   let [x,z]=grid(j%3*frameWidth+t,Math.floor(j/3),cell,mid)
   if(mode===5&&j>=13)continue
   if(mode===5&&j<10){k=[0,1,2,4,3,0,4,2,1,3][j];body=2;weapon=0;rim.color.set('#fff6de')}
   if(mode===5&&j===12){
     if(t<4)turret(batch,{z,l:2,side:t%2,down:t>1,flash:0},x-1.11)
     else b('gem',t===4?aqua:red,x,.85,z,.52,.99,.55,0,.25,0,'glow')
     continue
   }
   let skin={team:side?red:aqua,accent:cores[k][1],scale:[1,.89,1.13,1.07][body]}
   let actor={k,b:body,w:weapon,side,t:Math.max(0,mode-1),branch:0,id:1,c:j,type:mode===5?(j<10?'boss':j===10?'cart':'bud'):'',moving:t<4,steps:t*PI/2/5.1,swing:t===4?2:0}
   figure(batch,actor,skin,x,z,0)
 }
 batch.end();renderer.render(scene,cam)
 return canvas.toDataURL('image/webp',.927).split(',')[1]
}
import {terrain,chapters,color} from './src/models.js'
window.landscape=idx=>{
 batch.clear()
 sunlight(renderer,sun,fill,rim,idx)
 const field={c:idx,road:landscape(idx),cut:[-3.55,3.55],bridge:idx%3,nodes:[0,0,0],emptyMine:true,seed:8723+933*idx*6}
 terrain(batch,field);batch.end()
 renderer.setSize(788,996,false)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{near:.5,far:51,left:-13,right:13,top:13,bottom:-13})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00055;sun.shadow.normalBias=.052
 group.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial)o.castShadow=o.receiveShadow=true})
 rim.color.set('#d6f3ff')
 scene.background=color(chapters[idx].edge)
 cam.left=-7.35;cam.right=7.35;cam.top=8.75;cam.bottom=-8.75;cam.position.set(0,27,22.36);cam.lookAt(0,0,-.64);cam.updateProjectionMatrix()
 paintLand(renderer,scene,group,cam,sun,field)
 return canvas.toDataURL('image/webp',.946).split(',')[1]
}
