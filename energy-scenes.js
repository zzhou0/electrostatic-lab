const energyScenes = {
  'electric-work'(c,[u,i,seconds],t,positive){
    const power=u*i, elapsed=seconds*t, work=power*elapsed;
    label(c,'每库仑转化 '+fmt(u)+' J',163,72,ink,20);
    label(c,'每秒通过 '+fmt(i)+' C',163,102,ink,20);
    resistorSymbol(c,166,164,84,gold);
    path(c,[[54,164],[124,164]],wireColor,3);
    path(c,[[208,164],[278,164]],wireColor,3);
    currentArrow(c,112,207,100,0,positive);
    currentDots(c,[[54,164],[278,164]],t,Math.round(i*3)+2,positive);
    const chart=drawAxes(c,{x:350,y:250,w:229,h:154,xMax:10,yMax:360,xLabel:'时间 / s',yLabel:'电功 / J'});
    path(c,[chart(0,0),chart(seconds,power*seconds)],mutedInk,2,[4,5]);
    path(c,[chart(0,0),chart(elapsed,work)],gold,3);
    dot(c,...chart(elapsed,work),5,gold);
    sceneCaption(c,currentLegend(positive),'斜率表示电功率');
    return '已通电 '+fmt(elapsed)+' s · 电功 '+fmt(work)+' J · 电功率 '+fmt(power)+' W';
  },
  'joule-heat'(c,[compare,multiple,seconds],t){
    const elapsed=seconds*t, current=compare?1:multiple, resistance=compare?2*multiple:2;
    const heatLeft=2*elapsed, heatRight=current**2*resistance*elapsed;
    for(const [x,i,r,heat] of [[177,1,2,heatLeft],[463,current,resistance,heatRight]]){
      label(c,'I = '+fmt(i)+' A   R = '+fmt(r)+' Ω',x,70,ink,21);
      const temperature=heat/180, color=temperature>.42?pink:temperature>.16?gold:blue;
      resistorSymbol(c,x,120,120,color);
      const maxHeight=105, y=267;
      rect(c,x-29,y-maxHeight,58,maxHeight,'#213938');
      rect(c,x-29,y-heat/180*maxHeight,58,heat/180*maxHeight,color);
      label(c,fmt(heat)+' J',x,292,color,22);
    }
    sceneCaption(c,'两侧热量柱共用刻度','左侧为对照');
    return '已通电 '+fmt(elapsed)+' s · 左侧 '+fmt(heatLeft)+' J · 右侧 '+fmt(heatRight)+' J · 发热量比 '+fmt(compare?multiple:multiple**2)+' 倍';
  },
  'energy-conversion'(c,[mode,i,motorR,batteryR],t){
    const input=8*i, heat=mode?i*i*(mode===1?motorR:batteryR):input;
    const output=input-heat, useful=mode===1?'机械能':'化学能';
    label(c,'电能',82,145,ink,23);
    label(c,fmt(input)+' W',82,174,mutedInk,18);
    rect(c,154,127,122,66,'#284443');
    label(c,['纯电阻','电动机','充电电池'][mode],215,160,ink,19);
    arrow(c,112,160,39,0,mint,4);
    const branches=[[heat,mode?232:160,'内能',pink],...(mode?[[output,95,useful,gold]]:[])];
    for(const [value,y,name,color] of branches){
      path(c,[[276,160],[323,160],[323,y],[463,y]],color,3+10*value/input);
      arrow(c,462,y,24,0,color,2);
      dot(c,323+134*t,y,4,color);
      label(c,name,548,y-13,color,23);
      label(c,fmt(value)+' W',548,y+15,ink,19);
    }
    sceneCaption(c,'箭带宽度表示功率分配','等效输入电压 8 V');
    return '输入 '+fmt(input)+' W · 发热 '+fmt(heat)+' W'+(mode?' · '+useful+'功率 '+fmt(output)+' W':'')+' · 经过 '+fmt(t*5)+' s 共转化 '+fmt(input*t*5)+' J';
  },
  'emf-energy'(c,[e,q],t,positive){
    const a=[102,253],b=[533,253-e*24], y=b[1];
    label(c,'理想电源内部',320,53,ink,23);
    path(c,[[102,270],[102,76]],mutedInk,1.5,[5,6]);
    path(c,[[102,y],[533,y]],mutedInk,1.5,[5,6]);
    path(c,[a,b],wireColor,4);
    currentDots(c,[a,b],t,Math.min(q+3,8),positive);
    currentArrow(c,259,240-e*10,111,-e*6,positive);
    label(c,'负极',102,289,blue,20);
    label(c,'正极',533,y-25,pink,20);
    label(c,'每 1 C 获得 '+fmt(e)+' J',314,105,mint,21);
    sceneCaption(c,currentLegend(positive),'斜线示意电势升高');
    return 'E = '+fmt(e)+' V · q = '+fmt(q)+' C · 非静电力做功 '+fmt(e*q)+' J（按转移电荷量的大小计算）';
  },
  'closed-ohm'(c,[mode,e,r,load],t,positive){
    const resistance=mode===2?0:load;
    const i=mode===1?0:e/(resistance+r), u=i?i*resistance:e;
    const left=62,right=304,top=111,bottom=254,mid=(left+right)/2;
    path(c,[[mid-21,top],[left,top],[left,bottom],[right,bottom],[right,top],[mid+21,top]],wireColor,3);
    cellSymbol(c,140,bottom);
    resistorSymbol(c,243,bottom,56,pink);
    label(c,'内阻 r',243,289,pink,17);
    label(c,'电源 E',140,289,ink,17);
    if(mode===1){
      dot(c,mid-21,top,4,mint);dot(c,mid+21,top,4,mint);path(c,[[mid-21,top],[mid+14,top-24]],mint,3);
    } else if(mode===2)path(c,[[mid-21,top],[mid+21,top]],wireColor,3);
    else resistorSymbol(c,mid,top,72,gold);
    label(c,['负载 R','断路','模拟短路'][mode],mid,top-33,ink,19);
    const loop=[[left,bottom],[left,top],[right,top],[right,bottom],[left,bottom]];
    if(i){
      currentDots(c,loop,t*Math.min(2,i+.25),8,positive);
      currentArrow(c,left+10,155,94,0,positive);
    }
    const shortI=e/r;
    // The sliders allow E up to 6 V and r down to 0.5 Ω, so the full range fits fixed axes.
    const chart=drawAxes(c,{x:373,y:254,w:212,h:164,xMax:12,yMax:6,xLabel:'I / A',yLabel:'U / V',divisions:6});
    const openPoint=chart(0,e), shortPoint=chart(shortI,0);
    path(c,[openPoint,shortPoint],mint,3);
    ring(c,...openPoint,4,mint);
    ring(c,...shortPoint,4,mint);
    path(c,[chart(i,0),chart(i,u),chart(0,u)],gold,1,[4,4]);
    dot(c,...chart(i,u),6,gold);
    sceneCaption(c,currentLegend(positive),'黄色：当前工作点');
    return 'I = '+fmt(i,2)+' A · U = '+fmt(u,2)+' V · 电源总功率 '+fmt(e*i)+' W · 外电路 '+fmt(u*i)+' W · 内阻发热 '+fmt(i*i*r)+' W'
      +' · 开路电压 '+fmt(e)+' V · 短路电流 '+fmt(shortI)+' A';
  },
  'battery-lab'(c,values,t,positive,points=[]){
    const reading=batteryReading(values);
    const loop=[[56,189],[56,102],[291,102],[291,189],[56,189]];
    path(c,loop,wireColor,3);
    path(c,[[56,189],[56,250],[291,250],[291,189]],wireColor,3);
    currentDots(c,loop,t,6,positive);
    if(values[1])currentDots(c,[[56,189],[56,250],[291,250],[291,189]],t,4,positive);
    cellSymbol(c,175,189);
    circuitMeter(c,109,102,'A');
    circuitMeter(c,175,250,'V');
    resistorSymbol(c,223,102,68,gold);
    arrow(c,243,69,-23,22,gold,2);
    label(c,'R',223,104,ink,15);
    label(c,'待测电池',175,218,ink,15);
    const chart=drawAxes(c,{x:364,y:254,w:218,h:164,xMax:.6,yMax:1.8,xLabel:'I / A',yLabel:'U / V'});
    for(const point of points)dot(c,...chart(point.i,point.u),5,gold);
    const fit=batteryFit(points);
    if(fit){
      const end=Math.min(.6,fit.e/fit.r);
      path(c,[chart(0,fit.e),chart(end,fit.e-fit.r*end)],mint,2.5);
    }
    ring(c,...chart(reading.i,reading.u),6,blue,2);
    sceneCaption(c,'蓝圈：当前读数','金点：已记录');
    return 'I = '+reading.i.toFixed(2)+' A · U = '+reading.u.toFixed(2)+' V'+(fit?' · 拟合 E ≈ '+fmt(fit.e)+' V，r ≈ '+fmt(fit.r)+' Ω':'');
  },
  'energy-sources'(c,[source,total,percent],t){
    const chains=[
      ['太阳辐射','光伏电池','电能'],['风的动能','叶轮／发电机','电能'],
      ['水的势能','水轮机／发电机','电能'],['煤的化学能','供热／汽轮机','电能'],['核燃料的核能','供热／汽轮机','电能']
    ];
    const delivered=total*percent/100, loss=total-delivered;
    const names=chains[source];
    const impact=['发电量受光照条件影响','发电量受风速影响','筑坝可能改变河流生态','燃烧排放二氧化碳和大气污染物','需要安全管理乏燃料'][source];
    label(c,impact,320,66,ink,20);
    for(const [i,x] of [106,320,534].entries()){
      rect(c,x-85,110,170,59,'#26423d');
      label(c,names[i],x,139,i===2?mint:ink,19);
    }
    arrow(c,193,139,39,0,ink,2);arrow(c,407,139,39,0,mint,2);
    dot(c,193+39*t,139,3,mint);dot(c,407+39*t,139,3,mint);
    arrow(c,320,171,0,48,pink,2.5);
    label(c,'其余能量最终多散入环境',320,245,pink,19);
    label(c,fmt(total)+' J',106,188,ink,20);
    label(c,fmt(delivered)+' J',534,188,mint,20);
    label(c,fmt(loss)+' J',320,273,pink,20);
    sceneCaption(c,source<3?'可再生能源':'不可再生能源','输入能量始终等于两项之和');
    return '输入 '+fmt(total)+' J · 转化为电能 '+fmt(delivered)+' J · 其余 '+fmt(loss)+' J · 效率 '+percent+'%';
  },
  'heat-dissipation'(c,[a,b],t){
    const equilibrium=(a+b)/2, remaining=(1-t)**2;
    const left=equilibrium+(a-equilibrium)*remaining, right=equilibrium+(b-equilibrium)*remaining;
    for(const [x,temp] of [[176,left],[464,right]]){
      rect(c,x-97,105,194,143,temp>equilibrium?'#573638':temp<equilibrium?'#224052':'#304642');
      label(c,x<320?'左侧':'右侧',x,139,ink,20);
      label(c,fmt(temp,1)+' °C',x,185,temp>equilibrium?pink:temp<equilibrium?blue:mint,28);
    }
    if(Math.abs(left-right)>.15){
      const direction=Math.sign(left-right);
      arrow(c,320-39*direction,175,78*direction,0,gold,2+Math.abs(left-right)/20);
      dot(c,320+direction*(t*70-35),175,4,gold);
    }else label(c,'平衡',320,175,mint,17);
    sceneCaption(c,'两边热容相同','系统与外界隔热');
    return '左侧 '+fmt(left,1)+' °C · 右侧 '+fmt(right,1)+' °C · 平衡温度 '+fmt(equilibrium,1)+' °C';
  }
};

function batteryReading([load,meter]){
  const emf=1.56, internal=.82, voltmeter=6;
  const equivalent=meter?load*voltmeter/(load+voltmeter):load;
  const voltage=emf*equivalent/(internal+equivalent);
  return {i:Number((voltage/load).toFixed(2)),u:Number(voltage.toFixed(2))};
}

function batteryFit(points){
  if(points.length<2)return null;
  const meanI=points.reduce((sum,point)=>sum+point.i,0)/points.length;
  const meanU=points.reduce((sum,point)=>sum+point.u,0)/points.length;
  let cross=0,squared=0;
  for(const {i,u} of points){
    cross+=(i-meanI)*(u-meanU);
    squared+=(i-meanI)**2;
  }
  if(squared===0)return null;
  const slope=cross/squared;
  return {e:meanU-slope*meanI,r:-slope};
}
