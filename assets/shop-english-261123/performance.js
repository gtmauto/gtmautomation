const theatre = (() => {
  const host=document.querySelector('.photo');
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  host.append(canvas);
  const ctx=canvas.getContext('2d');
  const cover=document.querySelector('.office-scene img');
  const paths={
    room:'/assets/shop-story-261123/office-media/counter-room.webp', action:'/assets/shop-story-261123/office-media/counter-action.webp',
    social:'/assets/shop-story-261123/office-media/act-social.webp', ads:'/assets/shop-story-261123/office-media/act-ads.webp',
    finance:'/assets/shop-story-261123/office-media/act-finance.webp', stock:'/assets/shop-story-261123/office-media/act-stock.webp',
    desk:'/assets/shop-story-261123/office-media/desk.webp', giver:'/assets/shop-story-261123/office-media/giver.webp',
    taker:'/assets/shop-story-261123/office-media/taker.webp', paper:'/assets/shop-story-261123/manager-art/slip-shirt-en.webp'
  };
  const art={};
  let last=0;
  function request(name){
    if(art[name])return;
    const image=new Image();
    art[name]=image;
    image.onload=()=>draw(last);
    image.onerror=()=>draw(last);
    image.src=paths[name];
  }
  const wideAssets=['room','action'];
  const insertAssets=['desk','giver','taker','paper'];
  function loaded(names){
    return names.every(name=>art[name]?.naturalWidth>0);
  }
  function fraction(p,a,b){
    return Math.max(0,Math.min(1,(p-a)/(b-a)));
  }
  function eased(p,a,b){
    const t=fraction(p,a,b);
    return t*t*(3-2*t);
  }
  const chapterStarts=[0,.70,1.69,2.70,3.73,4.80];
  function chapterAt(p){
    let i=chapterStarts.length-1;
    while(i>0&&p<chapterStarts[i])i--;
    return i;
  }

  // Cut on the moving wrist. The close-up starts partway through Sales's reach;
  // on returning to the room the slip is already in Stock's hand.
  function counterTime(p){
    if(p<.70)return .12*eased(p,0,.65);
    if(p<3.10)return .12+.15*fraction(p,2.70,3.10);
    if(p<3.73)return .27+.33*fraction(p,3.10,3.73);
    if(p<4.08)return .60+.22*fraction(p,3.73,4.08);
    return .82+.18*fraction(p,4.08,4.34);
  }
  function fallback(w,h){
    if(!cover.naturalWidth)return;
    // Leave the counter and rear chair in view while the corresponding sheet loads.
    const sw=cover.naturalWidth,sh=cover.naturalHeight;
    const scale=Math.max(w/sw,h/sh);
    const left=Math.max(w-sw*scale,Math.min(0,w/2-.62*sw*scale));
    const top=Math.max(h-sh*scale,Math.min(0,h/2-.44*sh*scale));
    ctx.drawImage(cover,left,top,sw*scale,sh*scale);
  }
  function single(name,t,w,h){
    const image=art[name],frame=Math.round(t*18);
    const fw=image.naturalWidth/5,fh=image.naturalHeight/4;
    if(name==='stock'){
      // Continue the seated receiver's action with a garment detail; the
      // reference's separate portrait and paper remain outside this crop.
      const sw=fw*.73,sh=fh*.32,scale=Math.max(w/sw,h/sh);
      const sourceW=w/scale,sourceH=h/scale;
      const left=(frame%5)*fw+fw*.57-sourceW/2;
      const top=Math.floor(frame/5)*fh+fh*.823-sourceH/2;
      ctx.drawImage(image,left,top,sourceW,sourceH,0,0,w,h);
      return;
    }
    const scale=Math.min(Math.max(w/fw,h/fh),w/fw*1.32);
    const width=fw*scale,height=fh*scale;
    ctx.fillStyle='#e9e5d9';ctx.fillRect(0,0,w,h);
    ctx.drawImage(image,(frame%5)*fw,Math.floor(frame/5)*fh,fw,fh,(w-width)/2,(h-height)/2,width,height);
  }
  function draw(p){
    last=Number.isFinite(p)?Math.max(0,Math.min(5.55,p)):0;
    p=last;
    if(!document.body.classList.contains('motion'))return;
    const bounds=host.getBoundingClientRect();
    const visible=Math.min(bounds.bottom,innerHeight)-Math.max(0,bounds.top);
    if(visible<Math.min(140,bounds.height*.25))return;
    const chapter=chapterAt(p);
    const roles=['','social','ads','','','finance'];
    const role=chapter===4&&p>=4.34?'stock':roles[chapter];
    const insert=p>=3.10&&p<4.08;
    const names=role?[role]:insert?insertAssets:wideAssets;
    names.forEach(request);
    if(p>.50&&p<.70)request('social');
    if(p>1.49&&p<1.69)request('ads');
    if(p>2.55&&p<2.70)wideAssets.forEach(request);
    if(p>2.92&&p<3.10)insertAssets.forEach(request);
    if(p>3.95&&p<4.08)wideAssets.forEach(request);
    if(p>4.20&&p<4.34)request('stock');
    if(p>4.58&&p<4.80)request('finance');
    const ready=loaded(names)&&Boolean(role||window.GTMCounter);
    host.dataset.shotReady=String(ready);
    const w=host.clientWidth,h=host.clientHeight,d=Math.min(devicePixelRatio,2);
    if(!w||!h)return;
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
      canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    }
    ctx.setTransform(d,0,0,d,0,0);
    if(!ready){
      if(cover.naturalWidth){host.classList.add('illustrated');fallback(w,h);}
      return;
    }
    host.classList.add('illustrated');
    if(role){
      const start=role==='stock'?4.34:chapterStarts[chapter];
      const end=role==='finance'?5.46:chapterStarts[chapter+1];
      single(role,eased(p,start,end),w,h);
    }else if(insert){
      GTMCounter.drawSlip(ctx,art.desk,art.giver,art.taker,art.paper,counterTime(p),w,h);
    }else{
      const focus=chapter===0?.57:.63,zoom=chapter===0?1:1.12;
      GTMCounter.draw(ctx,art.room,art.action,counterTime(p),0,0,w,h,focus,.44,zoom);
    }
  }
  cover.addEventListener('load',()=>draw(last));
  return {draw,chapterAt};
})();
