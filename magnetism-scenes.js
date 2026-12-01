const magneticLineColor='#77ae95';
const spectrumBands=[
  ['无线电',7,'广播和远距离通信','#a4a5e6'],['微波',10,'雷达和卫星通信','#8dadf4'],
  ['红外',13,'热成像和遥控','#ff9984'],['可见光',14.74,'照明、视觉和光通信','#c2f88a'],
  ['紫外',15.3,'消毒和荧光检验','#bba4f2'],['X 射线',18,'医学影像和安检','#82cfe4'],
  ['γ 射线',20,'放射治疗和核医学','#ffcf82']
];
const levelTransitions=[[3,2],[4,2],[5,2],[2,1],[4,3]];

function magneticLoop(height,sign){
  const points=[];
  for(let i=0;i<=48;i++){
    const angle=Math.PI*i/48;
    points.push([320+194*Math.cos(angle),175-height*Math.sin(angle)]);
  }
  const loop=points.concat(Array.from({length:32},(_,i)=>[126+388*(i+1)/32,175]));
  return sign<0?loop.reverse():loop;
}

function drawMagnet(c,x,y,w,h,northRight=true){
  const colorLeft=northRight?blue:pink, colorRight=northRight?pink:blue;
  rect(c,x-w/2,y-h/2,w/2,h,colorLeft);
  rect(c,x,y-h/2,w/2,h,colorRight);
  label(c,northRight?'S':'N',x-w/4,y,'#132525',h*.58);
  label(c,northRight?'N':'S',x+w/4,y,'#132525',h*.58);
}

function compass(c,x,y,dx,dy){
  const scale=23/Math.hypot(dx,dy);
  dx*=scale;dy*=scale;
  dot(c,x,y,28,'#1a3330');ring(c,x,y,28,ink,1.5);
  path(c,[[x-dx,y-dy],[x,y]],blue,5);
  path(c,[[x,y],[x+dx,y+dy]],pink,5);
  label(c,'N',x+dx*.75,y+dy*.75,'#132525',10);
}

function solenoid(c,x,y,turns,color){
  for(let i=0;i<turns;i++){
    const points=Array.from({length:37},(_,j)=>{
      const a=TAU*j/36;
      return [x+i*13+12*Math.cos(a),y+34*Math.sin(a)];
    });
    path(c,points,color,2.2);
  }
}

function visibleLightColor(nm){
  if(nm<380||nm>750)return mutedInk;
  const hue=limit(250-(nm-400)*.94,2,272);
  return 'hsl('+fmt(hue,1)+' 88% 67%)';
}

function magneticChapterArt(c){
  for(const height of [-118,-75,75,118])path(c,magneticLoop(height,1),'#608b74',4);
  drawMagnet(c,320,175,254,72);
}

const magnetismScenes={
  'magnetic-lines'(c,[mode,position,...settings],t){
    const orientation=settings[mode];
    const direction=orientation===1?-1:1;
    const active=mode===0||orientation!==2;
    const angle=position*Math.PI/180;
    if(mode===1){
      if(active)for(const radius of [42,69,101,140]){
        const points=Array.from({length:97},(_,i)=>{
          const a=-direction*i*TAU/96;
          return [320+radius*Math.cos(a),175+radius*Math.sin(a)];
        });
        renderLines(c,[points],t,magneticLineColor,true,4);
      }
      dot(c,320,175,27,'#234743');ring(c,320,175,27,ink,1.7);
      label(c,active?(direction>0?'⊙':'⊗'):'○',320,175,gold,32);
      const description=active?(direction>0?'电流垂直纸面向外':'电流垂直纸面向里'):'直导线已断电';
      if(active)compass(c,320+101*Math.cos(angle),175+101*Math.sin(angle),direction*Math.sin(angle),-direction*Math.cos(angle));
      else label(c,'此处忽略地磁场',320,239,mutedInk,20);
      sceneCaption(c,description,'红色针端：N 极');
      return active?description+' · 磁感线'+(direction>0?'逆时针':'顺时针')+'环绕。':description+' · 无电流产生的磁场。';
    }
    if(active){
      const heights=[-130,-93,-57,57,93,130];
      for(const h of heights)path(c,magneticLoop(h,direction),magneticLineColor,1.6);
      for(const h of heights)arrow(c,320+20*direction,175-h,-40*direction,0,magneticLineColor,2);
      const sample=position/360;
      const half=sample<.5?1:-1;
      const a=(sample%0.5)*TAU;
      const x=320+194*Math.cos(a), y=175-half*93*Math.sin(a);
      compass(c,x,y,-direction*194*Math.sin(a),-direction*half*93*Math.cos(a));
    }
    if(mode===0)drawMagnet(c,320,175,268,64,direction>0);
    else{
      solenoid(c,225,175,16,active?gold:mutedInk);
      if(active){
        arrow(c,267,220,108*direction,0,mint,3);
        label(c,direction>0?'S':'N',192,175,blue,22);
        label(c,direction>0?'N':'S',448,175,pink,22);
      }
    }
    sceneCaption(c,active?'外部 N → S，内部 S → N':'螺线管已断电','红色针端：N 极');
    return active?'右端为 '+(direction>0?'N':'S')+' 极 · 小磁针 N 极沿所在点的磁感线切线。':'螺线管已断电 · 忽略地磁场。';
  },
  'magnetic-domains'(c,[demagnetize,power],t){
    const change=Math.floor(32*power/100*t), aligned=demagnetize?32-change:change;
    let sumX=0,sumY=0;
    rect(c,74,92,492,172,'#1a3331');
    for(let n=0;n<32;n++){
      const x=108+(n%8)*60, y=117+Math.floor(n/8)*40;
      const ordered=(n*13)%32<aligned;
      const angle=ordered?0:TAU*((n*21)%32)/32;
      const dx=Math.cos(angle),dy=Math.sin(angle);
      sumX+=dx;sumY+=dy;
      arrow(c,x-12*dx,y-12*dy,24*dx,24*dy,ordered?gold:blue,2);
    }
    arrow(c,320,292,66*sumX/32,66*sumY/32,mint,4);
    sceneCaption(c,'金色：已沿外场排齐的部分','绿箭头：合磁场示意');
    return '当前模型中有 '+aligned+' / 32 个小磁体在外场方向上排齐 · 合磁场相对强弱 '+Math.round(100*Math.hypot(sumX,sumY)/32)+'%';
  },
  'magnetic-force'(c,[b,i,l,theta],t,positive){
    const a=theta*Math.PI/180, force=b*i*l*Math.sin(a), center=[306,170];
    const h=69+l*67, dx=h*Math.cos(a),dy=-h*Math.sin(a);
    for(let row=0;row<7;row++){
      const y=65+row*35;
      for(let x=63;x<574;x+=118)arrow(c,x,y,87,0,magneticLineColor,1+b);
    }
    const starts=[center[0]-dx,center[1]-dy], ends=[center[0]+dx,center[1]+dy];
    path(c,[starts,ends],'#162828',18);
    path(c,[starts,ends],wireColor,8);
    currentDots(c,[starts,ends],t,Math.round(i)+3,positive);
    currentArrow(c,center[0]-42-43*Math.cos(a),center[1]+7+43*Math.sin(a),86*Math.cos(a),-86*Math.sin(a),positive);
    dot(c,507,276,24,'#142828');ring(c,507,276,24,force>1e-7?pink:mutedInk,2);
    label(c,force>1e-7?'⊗':'0',507,276,force>1e-7?pink:mutedInk,25);
    label(c,force>1e-7?'磁力向纸内':'磁力为零',477,278,ink,18,'right');
    sceneCaption(c,currentLegend(positive),'绿色：磁场 B');
    return 'B = '+fmt(b)+' T · F = '+fmt(force,3)+' N · '+(force>1e-7?'磁力垂直纸面向里':'导线与磁场平行或反平行');
  },
  'magnetic-flux'(c,[b,area,deg],t){
    const a=deg*Math.PI/180, cosine=deg===90?0:Math.cos(a), sine=Math.sin(a);
    const x=243, y=177, h=58*Math.sqrt(area), span=54*Math.sqrt(area);
    const outline=[[x-span*sine,y-h+span*cosine*.4],[x+span*sine,y-h-span*cosine*.4],
      [x+span*sine,y+h-span*cosine*.4],[x-span*sine,y+h+span*cosine*.4]];
    const projection=Math.abs(cosine)*span*2;
    label(c,'线圈转动示意',243,50,ink,20);
    const count=Math.round(3+b*6);
    for(let i=0;i<count;i++){
      const lineY=81+193*(i+.5)/count;
      arrow(c,62,lineY,346,0,magneticLineColor,1.4);
      dot(c,62+326*((t+i*.137)%1),lineY,2,mint);
    }
    path(c,outline.concat([outline[0]]),gold,3);
    arrow(c,x,y,75*cosine,75*sine,blue,3);
    label(c,'法线',x+96*cosine,y+96*sine,blue,17);
    label(c,'沿磁场方向看 · 投影',527,62,ink,17);
    c.save();
    c.globalAlpha=.48;
    rect(c,528-projection/2,111,projection,2*h,'#d27743');
    c.restore();
    path(c,[[528-projection/2,111],[528+projection/2,111],[528+projection/2,111+2*h],[528-projection/2,111+2*h],[528-projection/2,111]],gold,2);
    sceneCaption(c,'绿色：磁场 B · 蓝箭头：正法线','金色：线圈和投影');
    return '投影面积 '+fmt(area*Math.abs(cosine),3)+' m² · 有符号磁通量 Φ = '+signed(b*area*cosine)+' Wb';
  },
  'induction-conditions'(c,[mode,open,speed],t,positive){
    const cycle=TAU*t*speed;
    const move=mode===0?Math.cos(cycle):1;
    const step=Math.cos(cycle);
    const primary=limit(.5+step*2,0,1);
    const flux=mode===2?primary:Math.exp(-1+.8*move);
    const primaryChange=Math.abs(step)<.25?-2*speed*Math.sin(cycle):0;
    const derivative=mode===1?0:mode===0?-.8*speed*Math.sin(cycle)*flux:primaryChange;
    const induced=-derivative, current=open?0:induced;
    const magnetX=161+62*move;
    if(mode<2)drawMagnet(c,magnetX,175,135,62,true);
    else{
      solenoid(c,109,175,11,primary>.5?gold:mutedInk);
      const state=primary===1?'开关闭合':primary===0?'开关断开':primaryChange>0?'闭合瞬间':'断开瞬间';
      label(c,'原线圈 · '+state,173,106,ink,17);
    }
    for(let n=0;n<5;n++){
      const y=139+n*18;
      arrow(c,mode<2?magnetX+69:250,y,353-(mode<2?magnetX+69:250),0,magneticLineColor,1+flux);
    }
    const left=365,right=558,top=120,bottom=249;
    const feedback=[[left,top],[right,top],[right,bottom],[left,bottom],[left,top]];
    path(c,[[467,top],[left,top],[left,bottom],[right,bottom],[right,top],[493,top]],wireColor,3);
    path(c,[[467,top],[493,top-(open?18:0)]],mint,2);
    solenoid(c,left-16,175,4,gold);
    if(Math.abs(current)>.01){
      const points=current>0?feedback:feedback.slice().reverse();
      currentDots(c,points,t*speed,6,positive);
      currentArrow(c,440,157,58*Math.sign(current),0,positive);
    }
    circuitMeter(c,478,bottom,'G');
    const gauge=limit(current/2.1,-1,1);
    path(c,[[428,202],[528,202]],mutedInk,2);
    dot(c,478,202,3,ink);dot(c,478+48*gauge,202,5,Math.abs(current)>.01?gold:mutedInk);
    label(c,'感应电流',478,224,ink,15);
    sceneCaption(c,currentLegend(positive),open?'回路断开':'回路闭合');
    return '磁通量（相对值） '+fmt(flux)+' · 感应电动势 '+(Math.abs(induced)>.01?'出现':'近零')+' · '+(Math.abs(current)>.01?'感应电流方向 '+(current>0?'正向':'反向'):'感应电流近零');
  },
  'induction-apps'(c,[mode,off,speed],t){
    const cycle=(off?0:t)*TAU*speed, signal=off?0:Math.sin(cycle);
    if(mode===0){
      drawMagnet(c,89,165,75,52,true);drawMagnet(c,276,165,75,52,true);
      const w=63*Math.cos(cycle);
      for(const y of [139,165,191])arrow(c,111,y,131,0,magneticLineColor,1.8);
      path(c,[[180-w,121],[180+w,121],[180+w,208],[180-w,208],[180-w,121]],gold,4);
      path(c,[[180,93],[180,232]],mutedInk,1.5,[4,5]);
      label(c,'旋转线圈',180,273,ink,20);
    }else if(mode===1){
      path(c,[[72,105],[290,105],[290,227],[72,227],[72,105]],mutedInk,14);
      solenoid(c,75,166,6,blue);solenoid(c,163,166,10,gold);
      if(Math.abs(signal)>.05)arrow(c,145,105,64*Math.sign(signal),0,mint,3);
      label(c,'原线圈',114,265,blue,17);label(c,'副线圈',226,265,gold,17);
    }else{
      rect(c,70,128,215,42,off?'#38504e':'#825139');
      for(const [x,y] of [[109,153],[172,145],[235,153]]){
        ring(c,x,y,13,off?mutedInk:gold,2);
        if(!off)dot(c,x+13*Math.cos(cycle),y+13*Math.sin(cycle),3,mint);
      }
      path(c,[[64,200],[292,200]],wireColor,4);
      solenoid(c,88,224,14,blue);
      label(c,'锅底涡流',180,102,gold,19);
      label(c,'励磁线圈',180,279,blue,19);
    }
    const start=356,end=575,y=171;
    arrow(c,start,y,end-start+12,0,mutedInk,1.5);
    arrow(c,start,y+77,0,-157,mutedInk,1.5);
    const trace=Array.from({length:121},(_,n)=>[start+(end-start)*n/120,y-(off?0:Math.sin(TAU*speed*n/120))*56]);
    path(c,trace,mint,2.5);
    dot(c,start+(end-start)*t,y-signal*56,5,gold);
    label(c,mode===2?'锅底涡流（示意）':'感应电压（示意）',454,79,ink,19);
    label(c,'时间',579,197,mutedInk,16);
    sceneCaption(c,['机械能 → 电能','交流电改变铁芯中的磁场','涡流产生热量'][mode],off?'已停止（稳态）':'运行中');
    return off?'驱动停止 · 稳态感应电动势为零。':['线圈旋转 · 感应电压正负交替。','原线圈接交流电 · 副线圈有感应电压。','高频变化的磁场 · 锅底形成涡流并发热。'][mode];
  },
  'em-wave'(c,[freq,show],t){
    const x0=77,x1=572, y0=179, wavelength=3/freq, visibleLength=3;
    const functionAt=p=>Math.sin(TAU*(p*visibleLength/wavelength-t));
    arrow(c,x0,y0,x1-x0+18,0,ink,2);
    arrow(c,x0,y0,0,-96,pink,2);
    arrow(c,x0,y0,-41,43,blue,2);
    label(c,'传播',602,199,ink,16);
    label(c,'E',77,69,pink,20);label(c,'B',26,230,blue,20);
    for(const [component,color] of [[1,pink],[2,blue]]){
      if(show&&show!==component)continue;
      const wave=p=>{
        const x=x0+(x1-x0)*p, value=functionAt(p);
        return component===1?[x,y0-81*value]:[x-37*value,y0+39*value];
      };
      const points=Array.from({length:193},(_,i)=>wave(i/192));
      path(c,points,color,2.5);
      for(let i=1;i<=12;i++){
        const p=(i-.5)/12, x=x0+(x1-x0)*p,[u,v]=wave(p);
        arrow(c,x,y0,u-x,v-y0,color,1);
      }
    }
    sceneCaption(c,'同相振荡 · 两个分量方向垂直','视图为斜投影');
    return 'f = '+fmt(freq)+' ×10⁸ Hz · λ = '+fmt(wavelength,3)+' m · 真空波速约 3.00×10⁸ m/s';
  },
  'em-spectrum'(c,[band],t){
    const [name,frequency,use,color]=spectrumBands[band];
    const xFor=log=>89+(log-6)*31.7;
    arrow(c,61,199,521,0,ink,1.6);
    for(const [title,power,,shade] of spectrumBands){
      const x=xFor(power);
      const chosen=title===name;
      dot(c,x,199,chosen?9+1.5*Math.sin(TAU*t):4,shade);
      path(c,[[x,208],[x,224]],shade,1.6);
    }
    for(const exponent of [6,9,12,15,18,21])label(c,'10^'+exponent,xFor(exponent),247,mutedInk,16);
    label(c,name,320,89,color,32);
    label(c,use,320,130,ink,21);
    sceneCaption(c,'横轴使用对数刻度 · 各点为典型频率','频率 / Hz →');
    return name+' · 典型频率约 '+(frequency%1===0?'10^'+frequency:fmt(10**(frequency%1),1)+'×10^'+Math.floor(frequency))+' Hz · 真空波长约 '+(3e8/10**frequency).toExponential(1)+' m · '+use;
  },
  'thermal-radiation'(c,[kelvin]){
    const peak=2.8978e6/kelvin;
    const intensity=(nm,temp)=>(450/nm)**5/Math.expm1(1.43878e7/(nm*temp));
    const max=intensity(2.8978e6/6500,6500);
    const map=drawAxes(c,{x:70,y:259,w:510,h:167,xMax:2800,yMax:1,xLabel:'波长 λ / nm',yLabel:'相对谱强（开方）'});
    const x=map(380,0)[0],y=map(0,1)[1];
    rect(c,x,y,map(750,0)[0]-x,259-y,'#244143');
    const coords=nm=>map(nm,Math.sqrt(intensity(nm,kelvin)/max));
    path(c,Array.from({length:181},(_,i)=>coords(100+15*i)),gold,3);
    const point=coords(peak);
    path(c,[map(peak,0),point],mint,1.5,[4,5]);
    dot(c,...point,5,mint);
    label(c,'峰值 '+Math.round(peak)+' nm',limit(point[0]+27,137,531),limit(point[1]-30,112,232),mint,18);
    sceneCaption(c,'阴影：可见光范围','纵轴以 6500 K 峰值为基准');
    return 'T = '+kelvin+' K · 峰值波长约 '+Math.round(peak)+' nm · 单位面积总辐射功率与 T⁴ 成正比。';
  },
  'photon-energy'(c,[wave,count],t){
    const energy=1.98644586e-16/wave, color=visibleLightColor(wave);
    const scale=3.1e-18;
    label(c,'同频光子',320,64,ink,22);
    for(let i=0;i<count;i++){
      const x=320+(i-(count-1)/2)*55;
      const y=126+7*Math.sin(TAU*t-i*.8);
      dot(c,x,y,11,color);
    }
    label(c,'单个光子的能量',63,192,ink,17,'left');
    label(c,'这束光的总能量',63,244,ink,17,'left');
    for(const [y,value] of [[192,energy],[244,energy*count]]){
      rect(c,229,y-10,344,20,'#253b3c');
      rect(c,229,y-10,344*value/(scale*1.3),20,color);
    }
    sceneCaption(c,'能量条使用同一刻度','颜色对应所选波长');
    return 'λ = '+wave+' nm · 单个光子 '+fmt(energy*1e19,3)+'×10⁻¹⁹ J · 总能量 '+fmt(count*energy*1e19,3)+'×10⁻¹⁹ J';
  },
  'atomic-levels'(c,[transition],t){
    const [high,low]=levelTransitions[transition], level=n=>-13.6/n**2;
    const energy=level(high)-level(low), nm=1239.842/energy;
    const y=n=>62-17.2*level(n);
    for(let n=1;n<=5;n++){
      const selected=n===high||n===low;
      path(c,[[67,y(n)],[284,y(n)]],selected?mint:mutedInk,selected?2:1);
      const markerX=[96,96,138,190,241][n-1];
      label(c,'n='+n,markerX,y(n)+(n<3?-13:n===4?15:-13),selected?mint:mutedInk,13);
    }
    const dropped=t>.35, color=visibleLightColor(nm);
    if(dropped)arrow(c,215, y(high)+2,0, y(low)-y(high)-4,gold,2);
    dot(c,215,dropped?y(low):y(high),6,blue);
    if(dropped){
      const flight=(t-.35)/.65;
      const start=229+flight*148;
      const photon=Array.from({length:30},(_,i)=>[start+i*1.8,y(low)-11+7*Math.sin(TAU*i/14)]);
      path(c,photon,color,2.4);
    }
    label(c,'发射谱线',479,83,ink,21);
    rect(c,350,107,261,89,'#19282d');
    const min=100,max=2000, x=350+261*Math.log(nm/min)/Math.log(max/min);
    for(const [from,to,shade] of [[380,495,'#282554'],[495,570,'#234b3e'],[570,750,'#4c332c']]){
      rect(c,350+261*Math.log(from/min)/Math.log(max/min),107,261*Math.log(to/from)/Math.log(max/min),89,shade);
    }
    if(dropped)path(c,[[x,115],[x,186]],color,3);
    label(c,'紫外',367,211,mutedInk,15);label(c,'可见',498,211,mutedInk,15);label(c,'红外',580,211,mutedInk,15);
    label(c,'λ ≈ '+Math.round(nm)+' nm',480,260,dropped?color:mutedInk,21);
    sceneCaption(c,'左：氢原子能级','右：波长按对数标度');
    return 'n = '+high+' → '+low+' · ΔE ≈ '+fmt(energy,3)+' eV · λ ≈ '+Math.round(nm)+' nm · '+(nm<380?'紫外线':nm>750?'红外线':'可见光');
  }
};
