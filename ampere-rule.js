const ampOrigin=[0,0,0];
const ampField='#a7dcaa';
const ampDegrees=Math.PI/180;

function ampShift(origin,vector,distance){
  return origin.map((value,i)=>value+vector[i]*distance);
}
function ampCross([ax,ay,az],[bx,by,bz]){
  return [ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx];
}
function ampProject(cx,cy,yaw=0,tilt=0){
  const ca=Math.cos(yaw),sa=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt);
  return ([x,y,z])=>{
    const depth=sa*x+ca*z;
    return [cx+ca*x-sa*z,cy-ct*y+st*depth,st*y+ct*depth];
  };
}
function ampCurve(fn,steps=64){
  return Array.from({length:steps+1},(_,i)=>fn(i/steps));
}
function ampArrow(c,project,from,to,color,width=2.5){
  const [x,y]=project(from),[tx,ty]=project(to);
  arrow(c,x,y,tx-x,ty-y,color,width);
}
function ampNormalMark(c,point,outward,color){
  const [x,y]=point;
  dot(c,x,y,9,'#182e2e');
  ring(c,x,y,8,color,1.6);
  if(outward)dot(c,x,y,2.8,color);
  else{
    path(c,[[x-3,y-3],[x+3,y+3]],color,1.6);
    path(c,[[x-3,y+3],[x+3,y-3]],color,1.6);
  }
}
function ampRadial(axis,radial){
  const tangent=ampCross(axis,radial);
  return (center,radius,angle)=>ampShift(
    ampShift(center,radial,radius*Math.cos(angle)),tangent,radius*Math.sin(angle)
  );
}
function ampOrientedPath(c,project,fn,color,width,depth){
  const points=ampCurve(t=>project(fn(t)));
  if(depth!==undefined){
    path(c,points,color+'50',width,[4,4]);
    let front=[];
    for(const point of points){
      if(point[2]>=depth)front.push(point);
      else if(front.length){path(c,front,color,width);front=[];}
    }
    if(front.length)path(c,front,color,width);
  }else path(c,points,color,width);
}
function ampWire(c,project,axis,radial,inPlane,is3D,t){
  const circleAt=ampRadial(axis,radial);
  if(inPlane||is3D){
    const from=ampShift(ampOrigin,axis,-123),to=ampShift(ampOrigin,axis,123);
    path(c,[project(from),project(to)],wireColor,9);
    ampArrow(c,project,ampShift(ampOrigin,axis,-83),ampShift(ampOrigin,axis,83),gold,3.3);
    dot(c,...project(ampShift(ampOrigin,axis,-98+196*t)).slice(0,2),4,gold);
  }
  if(inPlane&&!is3D){
    const sidePoints=[-94,-65,-36,36,65,94];
    for(const along of [-55,0,55]){
      const center=ampShift(ampOrigin,axis,along);
      for(const distance of sidePoints){
        const point=ampShift(center,radial,distance);
        const outward=ampCross(axis,point)[2]>0;
        ampNormalMark(c,project(point),outward,ampField);
        const pulse=(t+(along+55)/190)%1;
        if(pulse<.26)ring(c,...project(point).slice(0,2),10+pulse*17,ampField,1);
      }
    }
  }else{
    const stations=inPlane?[-66,0,66]:is3D?[-49,49]:[0];
    for(const along of stations){
      const center=ampShift(ampOrigin,axis,along);
      const radii=is3D?(inPlane?[35,66]:[38,70]):[37,63,91,120];
      for(const radius of radii){
        const point=f=>circleAt(center,radius,TAU*f);
        ampOrientedPath(c,project,point,ampField,1.8,is3D?project(center)[2]:undefined);
        ampArrow(c,project,point(.08),point(.128),ampField,2);
        const xy=project(point((t+radius/245+along/240+1)%1));
        dot(c,xy[0],xy[1],3.3,mint);
      }
    }
    if(!inPlane&&!is3D)ampNormalMark(c,project(ampOrigin),axis[2]>0,gold);
  }
}
function ampWinding(c,project,center,axis,radial,half,turns,radius,t){
  const around=ampRadial(axis,radial);
  const at=f=>around(ampShift(center,axis,half*(2*f-1)),radius,turns*TAU*f);
  for(let turn=0;turn<turns;turn++){
    const start=turn/turns,end=(turn+1)/turns;
    ampOrientedPath(c,project,f=>at(start+(end-start)*f),gold,2.8,project(center)[2]);
  }
  for(const step of [1,3,5]){
    const f=(step+.76)/turns;
    ampArrow(c,project,at(f-.018),at(f+.03),gold,2.4);
  }
  for(let i=0;i<turns;i+=2){
    const [x,y]=project(at((i+t)/turns));
    dot(c,x,y,3.4,gold);
  }
}
function ampPoles(c,project,north,south){
  for(const [name,point,color] of [['N',north,pink],['S',south,blue]]){
    const [x,y]=project(point);
    dot(c,x,y,12,'#192e2d');
    label(c,name,x,y,color,21);
  }
}
function ampSolenoid(c,project,axis,radial,t){
  const north=ampShift(ampOrigin,axis,108),south=ampShift(ampOrigin,axis,-108);
  for(const height of [-103,-72,72,103]){
    const outer=f=>ampShift(ampShift(ampOrigin,axis,128*Math.cos(Math.PI*f)),radial,height*Math.sin(Math.PI*f));
    ampOrientedPath(c,project,outer,ampField,1.6);
    ampArrow(c,project,outer(.44),outer(.53),ampField,2.1);
    if(Math.abs(height)>90)dot(c,...project(outer((t+1)%1)).slice(0,2),3,mint);
  }
  const sleeve=[project(south),project(north)];
  path(c,sleeve,'#203b39',41);
  path(c,sleeve,'#4e7069',1.5,[5,5]);
  ampWinding(c,project,ampOrigin,axis,radial,94,8,28,t);
  const offset=ampShift(ampOrigin,radial,-12);
  ampArrow(c,project,ampShift(offset,axis,-88),ampShift(offset,axis,88),mint,2.7);
  ampPoles(c,project,north,south);
}
function ampHorseshoe(c,project,axis,side,t){
  const base=ampShift(ampOrigin,axis,-86),end=ampShift(ampOrigin,axis,84);
  const nBase=ampShift(base,side,57),sBase=ampShift(base,side,-57),
    nEnd=ampShift(end,side,57),sEnd=ampShift(end,side,-57);
  const core=[sEnd,sBase,nBase,nEnd], projectedCore=core.map(project);
  path(c,projectedCore,'#78938c',35);
  path(c,projectedCore,'#496660',27);
  path(c,projectedCore,ampField,1.6,[5,5]);
  for(const [tip,color] of [[nEnd,pink],[sEnd,blue]]){
    path(c,[project(ampShift(tip,axis,-12)),project(tip)],color,27);
  }
  // The flux returns through the iron and crosses the air gap from N to S.
  ampArrow(c,project,ampShift(base,side,-24),ampShift(base,side,24),ampField,2);
  for(const distance of [73,86,99]){
    const gap=ampShift(ampOrigin,axis,distance);
    const from=ampShift(gap,side,38),to=ampShift(gap,side,-38);
    ampArrow(c,project,from,to,mint,1.9);
    dot(c,...project(ampShift(from,side,-76*((t+(distance-73)/55)%1))).slice(0,2),2.6,mint);
  }
  ampWinding(c,project,ampShift(ampOrigin,side,57),axis,side,43,7,24,t);
  ampPoles(c,project,ampShift(nEnd,axis,25),ampShift(sEnd,axis,25));
}
const ampBrightField='#62e8cc';

function ampGripWire(c,project,axis){
  const ends=[project(ampShift(ampOrigin,axis,-141)),project(ampShift(ampOrigin,axis,141))];
  path(c,ends,'#573823',13);
  path(c,ends,'#e29552',9);
  path(c,ends.map(([x,y])=>[x-1.5,y-1]),'#ffcb88',3);
  for(const along of [-113,108]){
    ampArrow(c,project,ampShift(ampOrigin,axis,along-16),ampShift(ampOrigin,axis,along+16),gold,3);
  }
}

function ampGripRings(c,project,axis,radial,inPlane,is3D,t,foreground){
  const around=ampRadial(axis,radial);
  // A slight spread separates the near and far halves in the planar side
  // diagram. End-on and 3D views use the unmodified field geometry.
  const place=inPlane&&!is3D
    ? point=>project(ampShift(point,axis,-.28*point[2])) : project;
  const stations=inPlane?[-81,0,81]:[0];
  for(const along of stations){
    const center=ampShift(ampOrigin,axis,along);
    const radii=inPlane?[110]:[60,102,137];
    for(const radius of radii){
      const at=f=>place(around(center,radius,TAU*f));
      const depth=place(center)[2];
      if(!foreground){
        path(c,ampCurve(at),'#4f9e90',1.6,[5,4]);
        continue;
      }
      const near=point=>point[2]>=depth-.001;
      let arc=[];
      for(const point of ampCurve(at,100)){
        if(near(point))arc.push(point);
        else if(arc.length){path(c,arc,ampBrightField,2);arc=[];}
      }
      path(c,arc,ampBrightField,2);
      for(const fraction of [.11,.46,.69,.92]){
        const [x,y,z]=at(fraction),[tx,ty]=at(fraction+.035);
        arrow(c,x,y,tx-x,ty-y,z>=depth-.001?ampBrightField:'#65bfae',1.9);
      }
      const point=at((t+radius/261+along/290+1)%1);
      if(near(point)){
        dot(c,point[0],point[1],6,'#62e8cc43');
        dot(c,point[0],point[1],3,ampBrightField);
      }
    }
  }
}

function ampHandDirections(c,project,center,axis,radial,radius,wire,planarGrip,t){
  const axial=wire?gold:ampBrightField,curl=wire?ampBrightField:gold;
  const scale=wire?straightGripScale:1;
  const offset=ampShift(center,radial,(wire?53:66)*scale);
  const from=project(ampShift(offset,axis,13*scale)),to=project(ampShift(offset,axis,65*scale));
  const dx=to[0]-from[0],dy=to[1]-from[1];
  if(Math.hypot(dx,dy)<12)ampNormalMark(c,to,to[2]>from[2],axial);
  else arrow(c,from[0],from[1],dx,dy,axial,3.1);

  const around=ampRadial(axis,radial);
  const at=f=>{
    const point=around(ampShift(center,axis,-9*scale),wire?49*scale:radius+25,TAU*f);
    return project(planarGrip?ampShift(point,axis,-.32*point[2]):point);
  };
  const start=[0,.125,.25,.375,.5,.625,.75,.875].reduce((best,f)=>at(f)[2]>at(best)[2]+.001?f:best,.55);
  const arc=ampCurve(f=>at(start-.22+.44*f),32);
  path(c,arc,'#182e2e',5);
  path(c,arc,curl,2.6);
  const [x,y]=arc.at(-4),[tx,ty]=arc.at(-1);
  arrow(c,x,y,tx-x,ty-y,curl,2.6);
  const [gx,gy]=at(start-.22+.44*(t%1));
  dot(c,gx,gy,3.7,curl);
}

function drawAmpereRule(c,values,t,showRule,gripProgress=1){
  const [scene,view,wirePlane,enteredAngle,intoPaper,coilVertical,coilReverse,uVertical,northCorner,yaw]=values;
  const is3D=view===1;
  const project=is3D?ampProject(320,172,yaw*ampDegrees,23*ampDegrees):ampProject(320,172);
  const rotation=((enteredAngle%360)+360)%360, a=rotation*ampDegrees;
  let axis,detail,gripCenter=ampOrigin,gripRadial,gripRadius=5;
  if(scene===0){
    if(wirePlane){
      axis=[0,0,intoPaper?-1:1];
      detail=intoPaper?'电流向纸内，从纸面正面看磁场顺时针环绕':'电流向纸外，从纸面正面看磁场逆时针环绕';
    }else{
      axis=[Math.sin(a),Math.cos(a),0];
      detail='从竖直向上顺时针旋转 '+fmt(rotation)+'° · ⊙ 向纸外，⊗ 向纸内';
    }
    gripRadial=wirePlane?[1,0,0]:[axis[1],-axis[0],0];
    if(showRule){
      ampGripRings(c,project,axis,gripRadial,!wirePlane,is3D,t,false);
      if(!wirePlane||is3D)ampGripWire(c,project,axis);
    }else ampWire(c,project,axis,gripRadial,!wirePlane,is3D,t);
  }else if(scene===1){
    const sign=coilReverse?-1:1;
    axis=coilVertical?[0,sign,0]:[sign,0,0];
    gripRadial=[axis[1],-axis[0],0];
    gripRadius=25;
    ampSolenoid(c,project,axis,coilVertical?[1,0,0]:[0,1,0],t);
    const north=coilVertical?(coilReverse?'下':'上'):(coilReverse?'左':'右');
    detail='N 极位于'+north+'端 · 从 N 极端看，绕组电流为逆时针';
  }else{
    const nx=northCorner<2?-1:1,ny=northCorner%2?-1:1;
    axis=uVertical?[0,ny,0]:[nx,0,0];
    const side=uVertical?[nx,0,0]:[0,ny,0];
    gripCenter=ampShift(ampOrigin,side,57);
    gripRadial=side;
    gripRadius=22;
    ampHorseshoe(c,project,axis,side,t);
    detail='N 极位于'+['左上','左下','右上','右下'][northCorner]+' · 气隙磁场从 N 极指向 S 极';
  }
  if(showRule){
    drawAmpereHand(c,project,gripCenter,axis,gripRadial,gripRadius,gripProgress);
    if(scene===0){
      ampGripRings(c,project,axis,gripRadial,!wirePlane,is3D,t,true);
      if(wirePlane&&!is3D)ampNormalMark(c,project(ampOrigin),!intoPaper,gold);
      if(!wirePlane&&!is3D){
        for(const side of [-1,1]){
          const point=ampShift(ampShift(ampOrigin,axis,81),gripRadial,110*side);
          ampNormalMark(c,project(point),side<0,ampBrightField);
        }
      }
    }
    ampHandDirections(c,project,gripCenter,axis,gripRadial,gripRadius,scene===0,!is3D&&(scene!==0||!wirePlane),t);
    sceneCaption(c,scene===0?'拇指沿电流 I':'拇指指向 N 极',scene===0?'四指沿磁场 B':'四指沿绕组电流 I');
  }else sceneCaption(c,'金色：常规电流 I','绿色：磁场 B');
  return (is3D?'三维':'二维')+' · '+detail;
}
