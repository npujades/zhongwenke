// Draw a fixed, seeded pixel landscape at the viewport's aspect ratio.
function landscape() {
  const canvas = document.querySelector('canvas');
  const g = canvas.getContext('2d');
  const H = 320, W = Math.round(H * innerWidth / innerHeight);
  canvas.width = W;
  canvas.height = H;
  let seed = 719;
  const rand = n => (seed = seed * 16807 % 2147483647) / 2147483647 * n;
  function box(x,y,w,h,c) {
    g.fillStyle = c;
    g.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
  }
  function sky(y,h,colors) {
    const grad = g.createLinearGradient(0,y,0,y+h);
    colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));
    box(0,y,W,h,grad);
  }
  function oval(x,y,w,h,c) {
    for(let a=-h;a<=h;a++){
      const r=Math.round(w*Math.sqrt(1-(a/h)**2));
      box(x-r,y+a,2*r+1,1,c);
    }
  }
  sky(0,234,['#6486de','#9798ef','#e6ace1','#ffb5b0','#ffe69d']);
  for(let i=0;i<W/2;i++){
    const x=rand(W),y=rand(145);
    box(x,y,1,1,'#fffad7aa');
    if(i%13===0){
      box(x-1,y,3,1,'#fff9cf');box(x,y-2,1,5,'#fff9cf');
    }
  }
  const sun=W*.777;
  oval(sun,188,42,42,'#ffda9870');
  oval(sun,188,35,35,'#fff0b950');
  oval(sun,188,29,29,'#fff5be');
  for(let i=0;i<6;i++)box(sun-30,191+i*5,61,1+i*.4,'#ffd8a8');
  function cloud(x,y,size) {
    const mounds=Array.from({length:16},(_,i)=>{
      const t=i/15;
      return [x+(t-.5)*size, size*(.04+Math.sin(t*3.14)*(.04+rand(.13)))];
    });
    for (const [offset,color] of [[0,'#fff1cd'],[2,'#ffd4c6'],[6,'#ffb9c3'],[11,'#e99fcd']]){
      for (const [a,r] of mounds) {
        if(r<offset) continue;
        for(let i=0;i<r-offset;i+=2){
          const d=Math.round(Math.sqrt(r*r-(i+offset)**2));
          box(a-d,y-i,2*d,2,color);
        }
      }
    }
    for(let i=0;i<10;i++)box(x+rand(size*1.4)-size*.8,y+rand(7),rand(size*.35),1,'#ffd0c6');
  }
  for(const [x,y,z] of [[.05,71,116],[.89,53,92],[.22,99,64],[.97,121,149],[.02,153,205],[.69,151,65],[.18,176,102],[1,180,130]]) cloud(W*x,y,z*Math.min(1,W/350));
  for(let i=0;i<38;i++)box(rand(W),145+rand(66),rand(48),1,'#ffdfb0aa');
  // Distant ridges followed by forested headlands
  const shore=231;
  for(const [k,c] of ['#cc88bb','#a675b6','#785da0','#514982','#393767'].entries()){
    let drift=0;
    for(let x=0;x<W;x++){
      drift=drift*.93+rand(2)-1;
      const edge=Math.abs(2*x/W-1);
      const y=Math.round(211+9*k-edge*(42+4*k)+Math.sin(x/27+4*k)*9+Math.sin(x/12+k)*4+drift);
      if(y>=shore)continue;
      box(x,y,1,shore-y,c);
      if(k>1 && rand(1)<.5){
        const h=rand((k-1)*6)*edge;
        for(let a=0;a<h;a++){
          const r=Math.floor(a*.18);
          box(x-r,y-h+a,r*2+1,2,c);
        }
      }
    }
  }
  sky(shore,89,['#ffbaaa','#c191cc','#797acc','#5a57a6']);
  for(let i=0;i<W*2;i++){
    const y=rand(88),x=rand(W);
    box(x,shore+y,rand(23),1,['#7560b04a','#ffc4bc73','#f6a7ca80'][i%3]);
    if(i%5===0)box(sun+(rand(2)-1)*(17+y*.35)-8,shore+y,rand(25),1,'#ffebae');
  }
  function branch(x,y,X,Y,w,color){
    const n=Math.ceil(Math.hypot(X-x,Y-y));
    for(let i=0;i<n;i++)box(x+(X-x)*i/n,y+(Y-y)*i/n,w,w,color);
  }
  // Dark trunks and tiered cherry blossom clusters
  for(const side of [0,1]){
    const dir=side?-1:1, origin=side?W:0, scale=Math.min(1,W/475);
    const X=a=>origin+dir*a*scale;
    const Y=side?34:0;
    for(const [a,b,c,d,w] of [[-8,290,19,204,17],[19,204,12,136,12],[15,185,53,147,8],[53,147,65,115,4],[24,177,93,162,4],[13,150,36,90,6],[47,153,107,128,3],[11,147,-6,110,7]]){
      branch(X(a),b+Y,X(c),d+Y,Math.ceil(w*scale),'#362853');
      branch(X(a)+1,b+Y,X(c)+1,d+Y,Math.ceil(w*.24*scale),'#694277');
    }
    for(const [a,b,r] of [[85,158,17],[104,124,22],[60,132,26],[0,158,32],[10,104,49],[64,101,26],[23,81,34]]){
      const x=X(a),y=b+Y;
      for(const [k,col] of ['#74356e','#b14981','#ed6693','#ff91ac','#ffc3bd'].entries()){
        for(let j=0;j<62;j++){
          const u=rand(2)-1,v=rand(1);
          const h=(1-u*u)*r;
          oval(x+u*r*scale*1.18,y+h*(.28-k*.21-v*.35),Math.ceil((2+rand(6))*scale),Math.ceil(rand(4)+1),col);
        }
      }
      for(let j=0;j<90;j++)box(x+(rand(3)-1.5)*r*scale,y+(rand(1)-.55)*r,rand(3),rand(2),j%2?'#ff96ab':'#ffe1bd');
    }
  }
  for(let i=0;i<W*.14;i++){
    const x=rand(W*.28);
    box(i%2?x:W-x,130+rand(134),2,1,'#ffacc0');
  }
  for(let x=0;x<W;x++){
    const edge=Math.abs(2*x/W-1);
    const y=293-39*edge**2+Math.sin(x/23)*4;
    box(x,y,1,70,'#29264f');
    box(x,y+rand(4),1,rand(11),'#45346a');
    for(let j=0;j<3;j++){
      const h=rand(11);
      branch(x,y+2,x+rand(7)-3,y-h,1,['#392857','#624180','#874482'][j]);
    }
    if(rand(1)<.22){
      const h=y+rand(18)-6;
      box(x-1,h,3,1,'#ff7899');box(x,h-1,1,3,'#ffaab3');box(x,h,1,1,'#ffe093');
    }
    if(rand(1)<.17)box(x,y+rand(30),2,1,'#fca681');
  }
}
landscape();
window.addEventListener('resize',landscape);
