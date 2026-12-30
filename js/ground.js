// The ground, painted in pieces as you reach them. Every pixel gets a colour and a slope, so light can catch it.
const TS=64,H2=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const VN=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return(H2(i,j)*(1-u)+H2(i+1,j)*u)*(1-v)+(H2(i,j+1)*(1-u)+H2(i+1,j+1)*u)*v};
const h3=s=>s.split(' ').map(c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)));
/* g grass or earth, p path, f flagstones, b blades from root to tip, s small stones, x flowers */
const LAND=[
 {g:h3('#2c4a35 #3a6040 #4b774a #5f8f55'),p:h3('#5f4130 #7d583d #966d4a #b08a60'),f:h3('#5f566f #7a708a #938aa3'),b:h3('#2f5a38 #4f8a48 #79b45c #b7df84'),s:h3('#8f8796 #b0a8b4 #6f677b'),x:h3('#f7b8d4 #ffe08a #f4f6ff #b9a5ff')},
 {g:h3('#2b3143 #3b4356 #4e586b #667284'),p:h3('#474459 #5d596f #767288 #928ea3'),f:h3('#4f4c62 #6b677f #858299'),b:h3('#333c4e #55637a #7f8fa0 #b9c7cc'),s:h3('#8a879c #aba8ba #636077'),x:h3('#cbd6e8 #a8ffb6 #a897c5 #dfe6f2')},
 {g:h3('#2a161f #3c212a #513038 #6a4246'),p:h3('#46292c #5f3a39 #7b4d46 #96645a'),f:h3('#3f2a37 #573c49 #705060'),b:h3('#3f2028 #703a35 #a8604c #e09a68'),s:h3('#4a3a44 #6d5560 #2f222b'),x:h3('#ff8a3c #ffc04a #e8583a #ffb07a')}];
/* cracks and cobbles: how far to the nearest and second nearest point, and which one */
let V1=0,V2=0,VI=0;function vor(x,y){const i=Math.floor(x),j=Math.floor(y);V1=V2=9;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const u=i+a,v=j+b,dx=u+.15+H2(u,v)*.7-x,dy=v+.15+H2(v+71,u)*.7-y,d=Math.sqrt(dx*dx+dy*dy);if(d<V1){V2=V1;V1=d;VI=H2(u+5,v+9)}else if(d<V2)V2=d}}
function tilePix(w,tx,ty){const S=TS*D,M=S+2,N=w.n,kind=w.kind,hub=w.hub,T=LAND[w.t]||LAND[0],kd=(i,j)=>i<0||j<0||i>=N||j>=N?0:kind[j*N+i];
 const hh=new Float32Array(M*M),R0=new Float32Array(M*M),G0=new Float32Array(M*M),B0=new Float32Array(M*M),E0=new Uint8Array(M*M),gw=new Float32Array(M*M);
 const ramp=(c,t)=>{const n=c.length-1,k=Math.max(0,Math.min(.999,t))*n,i=k|0,f=k-i,a=c[i],b=c[i+1];cr=a[0]+(b[0]-a[0])*f;cg=a[1]+(b[1]-a[1])*f;cb=a[2]+(b[2]-a[2])*f};let cr=0,cg=0,cb=0;
 const stone=(X,Y,sx,sy,n,hs)=>{/* square flagstones with worn edges */const ro=Math.floor(Y/sy),off=(ro&1)*sx*.5,cx=Math.floor((X+off)/sx),wob=(VN(X*.5,Y*.5)-.5)*1.1,u=((X+off)%sx+sx)%sx+wob,v=((Y%sy)+sy)%sy+wob,ed=Math.min(u,v,sx-u,sy-v),k=H2(cx+3,ro+7);let h=Math.min(1,Math.max(0,ed/1.5));h=h*h*(3-2*h);ramp(T.f,.2+k*.45+n*.5-.12+(H2(X*4|0,Y*4|0)-.5)*.07);let sh=.42+.58*h;const cr2=Math.abs(VN(X*.17+k*9,Y*.17+k*5)-.5);if(cr2<.008&&k>.9){sh*=.6;h-=.3}cr*=sh;cg*=sh;cb*=sh;if(hs!==0&&h<.5&&VN(X*.09+3,Y*.09)>.52){const m=(.5-h)*1.5;cr+=(T.b[1][0]-cr)*m;cg+=(T.b[1][1]-cg)*m;cb+=(T.b[1][2]-cb)*m}return h*1.3+n*.35+k*.35};
 for(let j=0;j<M;j++)for(let i=0;i<M;i++){const X=tx*TS+(i-1)/D,Y=ty*TS+(j-1)/D,q=j*M+i,fine=VN(X*1.7,Y*1.7),n=VN(X*.03,Y*.03)*.5+VN(X*.1+9,Y*.1)*.3+VN(X*.38,Y*.38+5)*.2,gr=H2(tx*S+i,ty*S+j)-.5;let h=0;
  if(hub){const k=kd(Math.floor(X/8),Math.floor(Y/8));
   if(!k){cr=22;cg=15;cb=30;h=0}
   else if(k==4){const ro=Math.floor(Y/6),off=(ro&1)*5,u=(X+off)%10,v=((Y%6)+6)%6,ed=Math.min(u,v,10-u,6-v)+(fine-.5)*.5,b=Math.max(0,Math.min(1,ed/.9)),t=.55+H2(Math.floor((X+off)/10),ro)*.24+n*.24;cr=128*t*(.45+.55*b);cg=108*t*(.45+.55*b);cb=146*t*(.45+.55*b);h=b*1.5+fine*.3}
   else{h=stone(X,Y,20,12,n,0);cr=cr*1.18+8;cg=cg*1.12+4;cb=cb*1.02;
    const rx=Math.abs(X-192);if(rx<21&&Y>107&&Y<307){const ye=Math.min(Y-107,307-Y);if(rx<20&&ye>1.4){const edge=rx>17.4||ye<4,line=Math.abs(rx-15.4)<.5||Math.abs(ye-6)<.5,z=.78+((X*2|0)+(Y*2|0))%2*.07+fine*.16+n*.14,dia=Math.abs(((Y+400)%26)-13)+rx,m=Math.abs(dia-11)<1||dia<3;[cr,cg,cb]=edge||line||m?[226,172,84]:dia<11?[116,30,48]:[158,42,62];cr*=z;cg*=z;cb*=z;h=2+Math.sin(X*6)*.12+Math.sin(Y*6)*.12+(m?.2:0)}else{cr*=.5;cg*=.5;cb*=.5}}}}
  else{const wx=X/8-.5+(VN(X*.12,Y*.12)-.5)*2.4,wy=Y/8-.5+(VN(X*.12+40,Y*.12)-.5)*2.4,a=Math.floor(wx),e=Math.floor(wy),u=wx-a,v=wy-e,P=((kd(a,e)==1)*(1-u)+(kd(a+1,e)==1)*u)*(1-v)+((kd(a,e+1)==1)*(1-u)+(kd(a+1,e+1)==1)*u)*v+(fine-.5)*.16;
   if(kd(Math.floor(X/8),Math.floor(Y/8))==2)h=stone(X,Y,11,10,n);
   else{const pw=Math.max(0,Math.min(1,(P-.4)*5));gw[q]=1-pw;let r=0,g=0,b=0,H=0;
    if(pw<1){ramp(T.g,n*1.5-.28+gr*.12);r=cr;g=cg;b=cb;H=n*2.2+fine*.55;
     if(w.t==1){const wet=.36-n;if(wet>0){const m=Math.min(1,wet*14);r+=(34-r)*m;g+=(48-g)*m;b+=(76-b)*m;H=H*(1-m)+.4*m;gw[q]*=1-m;const gl=Math.max(0,VN(X*.06+3,Y*.32)-.56)*m*m*2.4;r+=80*gl;g+=104*gl;b+=140*gl}}
     if(w.t==2){vor(X*.085+(fine-.5)*.09,Y*.085);const c=V2-V1,hot=n<.47;if(c<.055){H-=1.6;if(hot&&c<.034){const k=c/.034;r=255;g=214-120*k;b=120-90*k;E0[q]=1}else{r*=.35;g*=.3;b*=.35;if(hot){r+=90*(1-c/.055);g+=20*(1-c/.055)}}}else{const l=.82+VI*.32;r*=l;g*=l;b*=l;H+=Math.min(1,(c-.055)*6)*1.1;if(hot&&c<.16){r+=70*(1-c/.16);g+=14*(1-c/.16)}}}}
    if(pw>0){let r2,g2,b2,H2b;if(w.t==1){vor(X*.21,Y*.25);const c=Math.max(0,Math.min(1,(V2-V1)*3.2));ramp(T.p,.12+VI*.55+n*.4+gr*.08);const s=.4+.6*Math.sqrt(c);r2=cr*s;g2=cg*s;b2=cb*s;H2b=Math.sqrt(c)*1.7+fine*.25;if(c<.3&&VI>.4){r2=r2*.7+18;g2=g2*.7+26;b2=b2*.7+24}}
     else{ramp(T.p,n*1.35-.2+gr*.12+(fine-.5)*.18);r2=cr;g2=cg;b2=cb;H2b=n*2+fine*.8;vor(X*.33,Y*.4);if(VI>.7&&V1<.34){const d=1-V1/.34,s=T.s[(VI*30|0)%3];const k=.62+.5*d;r2=s[0]*k*.92;g2=s[1]*k*.92;b2=s[2]*k*.92;H2b+=Math.sqrt(d)*1.9}else if(VI>.7&&V1<.42){r2*=.7;g2*=.7;b2*=.7}if(w.t==2&&VN(X*.4,Y*.4)>.8){r2*=.7;g2*=.7;b2*=.72}}
     const rim=pw>0&&pw<1?1-.34*Math.sin(pw*3.14):1;r=(r*(1-pw)+r2*pw)*rim;g=(g*(1-pw)+g2*pw)*rim;b=(b*(1-pw)+b2*pw)*rim;H=H*(1-pw)+(H2b-.9)*pw;if(pw>.5)E0[q]=0}
    cr=r;cg=g;cb=b;h=H}}
  R0[q]=cr;G0[q]=cg;B0[q]=cb;hh[q]=h}
 /* slopes and sunlight */
 const NX0=new Float32Array(M*M),NY0=new Float32Array(M*M);for(let j=0;j<M;j++)for(let i=0;i<M;i++){const q=j*M+i,a=hh[j*M+Math.max(0,i-1)],b=hh[j*M+Math.min(M-1,i+1)],c=hh[Math.max(0,j-1)*M+i],d=hh[Math.min(M-1,j+1)*M+i];let x=(a-b)*.75,y=(c-d)*.75;const l=1/Math.sqrt(x*x+y*y+1);NX0[q]=x*l;NY0[q]=y*l;if(!E0[q]){const s=1+(x*l*LX+y*l*LY)*.95;R0[q]*=s;G0[q]*=s;B0[q]*=s}}
 /* one pixel of something standing or lying on the ground */
 const set=(i,j,c,k,nx,ny,e)=>{if(i<0||j<0||i>=M||j>=M)return;const q=j*M+i;R0[q]=c[0]*k;G0[q]=c[1]*k;B0[q]=c[2]*k;NX0[q]=nx;NY0[q]=ny;E0[q]=e||0};
 const px=X=>Math.round((X-tx*TS)*D)+1,py=Y=>Math.round((Y-ty*TS)*D)+1,at=(A,X,Y)=>{const i=px(X),j=py(Y);return i<0||j<0||i>=M||j>=M?null:A[j*M+i]};
 const dome=(X,Y,a,b,c,e)=>{const i0=px(X),j0=py(Y),A=a*D,B=b*D;for(let j=-Math.ceil(B)-1;j<=B+1;j++)for(let i=-Math.ceil(A)-1;i<=A+1;i++){const u=i/A,v=j/B,q=u*u+v*v;if(q<1){const nz=Math.sqrt(1-q);set(i0+i,j0+j,c,e?1:.5+.6*Math.max(0,u*LX+v*LY*1.3+nz*LZ),u*.9,v*.9,e)}else if(q<1.8&&i+j>0){const I=i0+i,J=j0+j;if(I>=0&&J>=0&&I<M&&J<M){const k=J*M+I;if(!E0[k]){R0[k]*=.62;G0[k]*=.6;B0[k]*=.68}}}}};
 if(!hub){/* the same scatter from every side of a seam, because it is worked out from the world position */
  const st=.92,c0=Math.floor((tx*TS-3)/st),c1=Math.ceil((tx*TS+TS+3)/st),r0=Math.floor((ty*TS-2)/st),r1=Math.ceil((ty*TS+TS+8)/st),thick=[.92,.62,.3][w.t];
  for(let j=r0;j<r1;j++)for(let i=c0;i<c1;i++){const a=H2(i,j),b=H2(i+911,j),X=(i+b)*st,Y=(j+H2(i,j+533))*st,cl0=VN(X*.07+5,Y*.07),dens=thick*(.35+cl0*1.1);if(a>dens)continue;
   const bi=Math.max(0,Math.min(M-1,px(X))),bj=py(Y),g0=gw[Math.max(0,Math.min(M-1,bj))*M+bi],k0=kd(Math.floor(X/8),Math.floor(Y/8));if(k0==2||(bj>=0&&bj<M&&g0<.35+a*.4)||(k0==1&&(bj<0||bj>=M)))continue;
   const len=(1.5+b*2.3+cl0*2)*D*[1,.85,.7][w.t],lean=(H2(i,j+77)-.5)*.9+(VN(X*.05,Y*.05)-.5)*1.1,t=.12+cl0*.5+H2(i+31,j+3)*.34;for(let k=0;k<len;k++){const f=k/len;ramp(T.b,t*.55+f*.52);const I=Math.round(bi+lean*k*f),J=bj-k,l=.72+f*.42;set(I,J,[cr,cg,cb],l,lean*.5,.3-.2*f);if(f<.45)set(I+1,J,[cr,cg,cb],l*.8,lean*.5+.35,.3)}}
  /* small things: flowers, stones, bones, embers, toadstools */
  const s2=6.4;for(let j=Math.floor((ty*TS-4)/s2);j<=(ty*TS+TS+4)/s2;j++)for(let i=Math.floor((tx*TS-4)/s2);i<=(tx*TS+TS+4)/s2;i++){const a=H2(i+17,j+5),X=(i+H2(i,j+1))*s2,Y=(j+H2(i+2,j))*s2,k=kd(Math.floor(X/8),Math.floor(Y/8));if(k==2)continue;const b=H2(i+3,j+8);
   if(k==0&&a<.17&&w.t<2){const c=T.x[b*4|0];for(let e=0;e<5;e++)dome(X+Math.cos(e*1.257)*.75,Y+Math.sin(e*1.257)*.7,.52,.46,c);dome(X,Y,.42,.4,[255,206,90])}
   else if(k==0&&a<.17){dome(X,Y,.42,.36,T.x[b*4|0],1)}
   else if(a<.25){dome(X,Y,1.1+b*.9,.8+b*.5,T.s[b*3|0]);if(b>.5)dome(X+1.6,Y+.7,.6,.5,T.s[(b*3|0)+1&1])}
   else if(a<.262){dome(X,Y,3.2+b*1.6,2.2+b,T.s[b*3|0]);dome(X-1.2,Y-.7,1.7,1,T.s[1])}
   else if(w.t==1&&a<.3&&k==0){const c=[214,208,184];for(let e=-4;e<=4;e++)dome(X+e*.3*Math.cos(b*6),Y+e*.3*Math.sin(b*6),Math.abs(e)==4?.55:.34,Math.abs(e)==4?.5:.32,c)}
   else if(w.t==0&&a<.28&&k==0){const c=b<.5?[200,70,62]:[196,150,96];dome(X,Y+.6,.35,.7,[238,226,200]);dome(X,Y-.3,1.1,.75,c);dome(X-.35,Y-.5,.22,.18,[255,240,225])}
   else if(k==1&&a<.36&&w.t==0){const c=[[190,120,60],[150,96,52],[204,160,74]][b*3|0];dome(X,Y,.8,.38,c)}}}
 const data=new Uint8ClampedArray(S*S*4),nrm=new Uint8ClampedArray(S*S*4);for(let j=0;j<S;j++)for(let i=0;i<S;i++){const p=(j+1)*M+i+1,q=(j*S+i)*4;data[q]=R0[p];data[q+1]=G0[p];data[q+2]=B0[p];data[q+3]=nrm[q+3]=255;if(E0[p])continue;const x=NX0[p],y=NY0[p];nrm[q]=128+x*127;nrm[q+1]=128+y*127;nrm[q+2]=128+127*Math.sqrt(Math.max(.05,1-x*x-y*y))}
 return{w:S,h:S,data,nrm}}
/* put the pieces on the screen. Missing ones show a rough picture until a worker has painted them */
function groundDraw(w,cx,cy,vw,vh){w.tiles=w.tiles||new Map();const n=Math.ceil(w.ws/TS),x0=Math.max(0,Math.floor(cx/TS)),y0=Math.max(0,Math.floor(cy/TS)),x1=Math.min(n-1,Math.floor((cx+vw)/TS)),y1=Math.min(n-1,Math.floor((cy+vh)/TS));
 const get=(i,j,late)=>{const k=j*n+i,t=w.tiles.get(k);if(t)return t;Art.tile(w,i,j,late,r=>{w.tiles.set(k,r);if(w.tiles.size>110)for(const o of w.tiles.keys()){const a=o%n,b=o/n|0;if(a<x0-2||a>x1+2||b<y0-2||b>y1+2){for(const c of[w.tiles.get(o).c,w.tiles.get(o).n])if(c)c.width=0;w.tiles.delete(o);break}}});return w.tiles.get(k)};
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const t=get(i,j);if(t){g.drawImage(t.c,i*TS,j*TS,TS,TS);if(NM&&t.n)ng.drawImage(t.n,i*TS,j*TS,TS,TS)}else if(w.ground){const q=TS/C;g.drawImage(w.ground,i*q,j*q,q,q,i*TS,j*TS,TS,TS);if(NM){ng.fillStyle='#8080ff';ng.fillRect(i*TS,j*TS,TS,TS)}}}
 for(let j=Math.max(0,y0-1);j<=Math.min(n-1,y1+1);j++)for(let i=Math.max(0,x0-1);i<=Math.min(n-1,x1+1);i++)if(!w.tiles.has(j*n+i))get(i,j,1)}
