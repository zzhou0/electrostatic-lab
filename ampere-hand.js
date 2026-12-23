// The model's Y axis follows the extended thumb. The fingers curl around Y,
// leaving a bore so the same right hand can grip a wire or a coil.
const gripSkin=[236,165,116], gripCuff=[60,145,135], gripTrim=[53,130,123];
const gripLight=[-.42,.55,.72];
const straightGripScale=1.3;
let gripImageCache;

function gripUnit(vector){
  const length=Math.hypot(...vector);
  return vector.map(value=>value/length);
}
function gripSurface(rows,columns,sample,material,output){
  const vertices=Array.from({length:rows+1},(_,row)=>
    Array.from({length:columns+1},(_,column)=>sample(row/rows,column/columns*TAU))
  );
  for(let row=0;row<rows;row++){
    for(let column=0;column<columns;column++){
      const a=vertices[row][column],b=vertices[row+1][column],
        d=vertices[row][column+1],e=vertices[row+1][column+1];
      output.push([a,b,d,material],[b,e,d,material]);
    }
  }
}
function gripEllipsoid(output,center,radii,material,angle=0){
  const cos=Math.cos(angle),sin=Math.sin(angle);
  const rotate=([x,y,z])=>[x*cos-y*sin,x*sin+y*cos,z];
  gripSurface(15,24,(v,t)=>{
    const polar=Math.PI*v;
    const unit=[Math.sin(polar)*Math.cos(t),Math.cos(polar),Math.sin(polar)*Math.sin(t)];
    const offset=rotate(unit.map((value,i)=>value*radii[i]));
    return {
      point:center.map((value,i)=>value+offset[i]),
      normal:gripUnit(rotate(unit.map((value,i)=>value/radii[i])))
    };
  },material,output);
}
function gripTube(output,center,radius,steps,material,reference=[0,1,0]){
  gripSurface(steps,18,(t,a)=>{
    const origin=center(t);
    const before=center(Math.max(0,t-.002)),after=center(Math.min(1,t+.002));
    const along=gripUnit(after.map((value,i)=>value-before[i]));
    const across=gripUnit(ampCross(along,reference));
    const up=ampCross(across,along);
    const radial=up.map((value,i)=>value*Math.cos(a)+across[i]*Math.sin(a));
    const size=radius(t);
    const taper=limit((radius(Math.min(1,t+.002))-radius(Math.max(0,t-.002)))/Math.hypot(...after.map((v,i)=>v-before[i])),-2,2);
    return {
      point:ampShift(origin,radial,size),
      normal:gripUnit(ampShift(radial,along,-taper))
    };
  },material,output);
}
function gripModel(objectRadius){
  const model=[];
  const extra=objectRadius>=18?objectRadius-11:0;
  gripEllipsoid(model,[43+extra,-20,-18],[28,19,16],gripSkin,.1);
  gripEllipsoid(model,[28+extra,-9,-16],[25,38,18],gripSkin,-.38);
  gripEllipsoid(model,[42+extra,-1,2],[15,25,12],gripSkin,.52);
  gripEllipsoid(model,[57+extra,-22,-17],[20,16,15],gripSkin,.05);
  gripEllipsoid(model,[77+extra,-22,-17],[17,20,18],gripCuff,.03);
  gripEllipsoid(model,[69+extra,-22,-17],[7,20.5,18.5],gripTrim);
  const fingers=[
    {y:18,radius:26+extra,length:4.90,width:8.7},
    {y:1,radius:27+extra,length:5.00,width:8.9},
    {y:-15,radius:25.8+extra,length:4.96,width:8.0},
    {y:-29,radius:23.8+extra,length:4.84,width:7.1}
  ];
  for(const {y,radius,length,width} of fingers){
    const finger=t=>{
      const a=.28+length*t;
      const x=(radius-3*t)*1.17*Math.cos(a);
      const z=-(radius-3*t)*.90*Math.sin(a);
      const bending=5*Math.sin(Math.PI*t)-5*t;
      return [x,y+bending,z];
    };
    gripTube(model,finger,t=>{
      const cap=Math.sqrt(Math.max(.0002,1-((t-.88)/.12)**2));
      return width*(1-.18*t)*(t>.88?cap:1);
    },36,gripSkin);
  }
  const thumb=t=>[36+extra-4*t+3*Math.sin(Math.PI*t),-14+75*t,8+4*Math.sin(Math.PI*t)];
  gripTube(model,thumb,t=>{
    const cap=Math.sqrt(Math.max(.0002,1-((t-.86)/.14)**2));
    return (13-4.2*t)*(t>.86?cap:1);
  },24,gripSkin,[1,0,0]);
  return model;
}

function gripShade(normal,base){
  const facing=normal[0]*gripLight[0]+normal[1]*gripLight[1]+normal[2]*gripLight[2];
  const brightness=.64+.39*Math.max(0,facing)+.14*Math.max(0,normal[1]);
  const shine=27*Math.max(0,normal[2]+.13)**10;
  return base.map((value,i)=>limit(value*brightness+shine*(1-i*.17),0,255));
}

function gripRasterTriangle(a,b,c,colored,image,depth){
  const area=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  if(Math.abs(area)<1e-6)return;
  const {width,height,data}=image;
  const minX=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0])));
  const maxX=Math.min(width-1,Math.ceil(Math.max(a[0],b[0],c[0])));
  const minY=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1])));
  const maxY=Math.min(height-1,Math.ceil(Math.max(a[1],b[1],c[1])));
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
    const px=x+.5-a[0],py=y+.5-a[1];
    const u=(px*(c[1]-a[1])-py*(c[0]-a[0]))/area;
    const v=((b[0]-a[0])*py-(b[1]-a[1])*px)/area;
    const w=1-u-v;
    if(u<0||v<0||w<0)continue;
    const z=a[2]*w+b[2]*u+c[2]*v;
    const pixel=y*width+x;
    if(z<=depth[pixel])continue;
    depth[pixel]=z;
    const i=pixel*4;
    if(colored){
      for(let channel=0;channel<3;channel++){
        data[i+channel]=a[3][channel]*w+b[3][channel]*u+c[3][channel]*v;
      }
    }
    data[i+3]=colored?255:0;
  }
}

function gripRender(c,project,origin,axis,radial,radius){
  const front=ampCross(radial,axis);
  const world=([x,y,z],center)=>ampShift(ampShift(ampShift(center,radial,x),axis,y),front,z);
  const [px,py,pz]=project(origin);
  const normalProjection=normal=>{
    const [x,y,z]=project(world(normal,origin));
    return [x-px,py-y,z-pz];
  };
  const key=[radius,...project(origin),...normalProjection([1,0,0]),...normalProjection([0,1,0]),...normalProjection([0,0,1])].join(',');
  if(gripImageCache?.key===key)return gripImageCache;
  const model=gripModel(radius);
  const handScale=radius<18?straightGripScale:1;
  const projected=new Map();
  for(const [a,b,d,color] of model){
    for(const vertex of [a,b,d]){
      if(!projected.has(vertex)){
        const point=world(vertex.point.map(value=>value*handScale),origin);
        projected.set(vertex,[...project(point),gripShade(normalProjection(vertex.normal),color)]);
      }
    }
  }
  const extents=[Infinity,Infinity,-Infinity,-Infinity];
  for(const [x,y] of projected.values()){
    extents[0]=Math.min(extents[0],x);extents[1]=Math.min(extents[1],y);
    extents[2]=Math.max(extents[2],x);extents[3]=Math.max(extents[3],y);
  }
  const scale=1.8,left=Math.floor(extents[0])-2,top=Math.floor(extents[1])-2;
  const canvas=c.canvas.ownerDocument.createElement('canvas');
  canvas.width=Math.ceil((extents[2]-left+3)*scale);
  canvas.height=Math.ceil((extents[3]-top+3)*scale);
  const ctx=canvas.getContext('2d');
  const image=ctx.createImageData(canvas.width,canvas.height);
  const depth=new Float32Array(canvas.width*canvas.height).fill(-Infinity);
  const forRaster=vertex=>{
    const [x,y,z,color]=projected.get(vertex)??project(world(vertex.point,origin));
    return [(x-left)*scale,(y-top)*scale,z,color];
  };
  for(const [a,b,d] of model){
    gripRasterTriangle(forRaster(a),forRaster(b),forRaster(d),true,image,depth);
  }
  // The existing circuit underneath is visible when its surface is in front
  // of a finger. Only update depth, so the copper keeps its scene styling.
  const object=[];
  gripSurface(1,32,(t,a)=>({
    point:[radius*Math.cos(a),-130+260*t,radius*Math.sin(a)]
  }),null,object);
  for(const [a,b,d] of object){
    gripRasterTriangle(forRaster(a),forRaster(b),forRaster(d),false,image,depth);
  }
  ctx.putImageData(image,0,0);
  gripImageCache={key,canvas,left,top,scale};
  return gripImageCache;
}
function drawAmpereHand(c,project,origin,axis,radial,radius,progress){
  const {canvas,left,top,scale}=gripRender(c,project,origin,axis,radial,radius);
  c.save();
  c.globalAlpha=progress;
  c.drawImage(canvas,left,top,canvas.width/scale,canvas.height/scale);
  c.restore();
}
