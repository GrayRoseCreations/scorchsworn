// Light. The picture, its slopes and a small map of all light go to the graphics card, which lights the side of things that faces each fire.
const Lamp=(()=>{let gl=null,cv2=null,U={},tex=[],bad=false,sizeKey='';
const VS='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;varying vec2 v;uniform sampler2D A,N,L;uniform vec2 S,C;uniform float T,B,H;
float lum(vec3 c){return dot(c,vec3(.35,.45,.2));}
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 u=v;vec3 m=texture2D(L,u).rgb;
 /* air shimmers over fire */
 float hot=clamp((m.r-m.b*1.5-.22)*2.2,0.,1.);if(hot>0.){vec2 w=u*S+C;u+=hot*.42*vec2(sin(w.y*.55+T*9.)+sin(w.y*1.1-T*7.),cos(w.x*.6+T*8.))/S;}
 vec3 a=texture2D(A,u).rgb,q=texture2D(N,u).rgb;m=texture2D(L,u).rgb*2.;{float o=lum(m);m*=(o<.8?1.:(.8+(o-.8)*.42)/o);}
 vec2 e=9./S;vec2 g=vec2(lum(texture2D(L,u+vec2(e.x,0.)).rgb)-lum(texture2D(L,u-vec2(e.x,0.)).rgb),lum(texture2D(L,u+vec2(0.,e.y)).rgb)-lum(texture2D(L,u-vec2(0.,e.y)).rgb));
 float base=lum(m)*.5+.05;g/=base;float k=length(g);g*=1.9/(1.+k*1.3);
 vec3 n=q*2.-1.;float glow=1.-step(.02,dot(q,q));
 float d=dot(n.xy,g)*H;vec3 lit=m*(1.+clamp(d,-.62,1.7));
 /* a little shine on slopes that face the light */
 lit+=m*pow(clamp(d*.62,0.,1.),3.)*.55*H;
 vec3 c=mix(a*lit,a*1.12,glow);
 if(B<3.){vec2 w=(u*S+C);
  if(B<.5){float s=smoothstep(.52,.78,vn(w*.0075+vec2(T*.03,T*.012)));c*=1.-.2*s*(1.-hot);c*=vec3(1.03,1.02,.95);}
  else if(B<1.5){float f=vn(w*.017+vec2(T*.09,T*.03))*.6+vn(w*.043-vec2(T*.14,T*.05))*.4;f=smoothstep(.42,.85,f)*(1.-glow);c=mix(c,vec3(.40,.47,.62)*(.35+m*.62),f*.34);c*=vec3(.95,1.,1.08);}
  else{float f=vn(w*.02+vec2(T*.12,T*.2));c+=vec3(.10,.028,.008)*smoothstep(.45,.9,f);c*=vec3(1.07,.98,.94);}}
 float l=lum(c);c=mix(vec3(l),c,1.13);c=c*(1.+c*.16)/(1.+c*.24);c+=(1.-smoothstep(0.,.22,l))*vec3(.012,.006,.028);
 vec2 z=v-.5;c*=1.-dot(z,z)*.62;gl_FragColor=vec4(c,1.);}`;
function start(){cv2=document.createElement('canvas');gl=cv2.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});if(!gl)throw 0;cv2.addEventListener('webglcontextlost',e=>{e.preventDefault();bad=true});
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o},pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error('link');gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const p=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
 for(const n of['A','N','L','S','C','T','B','H'])U[n]=gl.getUniformLocation(pr,n);for(let i=0;i<3;i++){tex[i]=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[i]);for(const[k,x]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,x)}gl.uniform1i(U.A,0);gl.uniform1i(U.N,1);gl.uniform1i(U.L,2)}
return{ok(){if(bad)return false;if(!gl)try{start()}catch(e){bad=true;gl=null;if(window.console)console.warn('Plain light: '+(e&&e.message||'no graphics card'))}return!bad},off(){bad=true},
 run(pic,slopes,lights,vw,vh,cx,cy,t,biome,bump){try{if(cv2.width!=pic.width||cv2.height!=pic.height){cv2.width=pic.width;cv2.height=pic.height;gl.viewport(0,0,pic.width,pic.height)}[pic,slopes,lights].forEach((c,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)});gl.uniform2f(U.S,vw,vh);gl.uniform2f(U.C,cx,cy);gl.uniform1f(U.T,t%1000);gl.uniform1f(U.B,biome);gl.uniform1f(U.H,bump);gl.drawArrays(gl.TRIANGLES,0,3);return cv2}catch(e){bad=true;return null}}}})();
/* fire that is really burning: a looping picture made from rising noise, in any colours */
const Blaze=(()=>{const N=20,W=48,H=72,sets={},heat=[];const RAMP={fire:['#2a0806','#8f1f0c','#e0501a','#ffa02e','#ffe48a'],dark:['#0c0418','#331257','#6b32a8','#a86cf0','#f0dcff'],green:['#06200c','#1c6b2a','#52b83c','#a8f06a','#f4ffd0'],frost:['#0a1c3a','#1f5a9c','#4fb0e8','#a8ecff','#ffffff'],gold:['#3a2006','#a8691a','#f0b83c','#ffe88a','#ffffff'],blue:['#0a1440','#2448c8','#4f8cff','#a8d4ff','#ffffff']};
 const vn=(x,y,p)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b),m=k=>((k%p)+p)%p;return(H2(i,m(j))*(1-u)+H2(i+1,m(j))*u)*(1-v)+(H2(i,m(j+1))*(1-u)+H2(i+1,m(j+1))*u)*v};
 function cook(){for(let f=0;f<N;f++){const t=f/N,o=new Float32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const y=1-(j+.5)/H,x=(i+.5)/W*2-1,n=vn(x*2.6+7,y*-3+t*-6+60,6)*.55+vn(x*5+3,y*-6+t*-12+90,12)*.3+vn(x*9,y*-11+t*-12+30,12)*.15,s=x+(n-.5)*y*1.1,w=.62*Math.pow(1-y,.55)*(y<.12?.72+y*2.3:1);o[j*W+i]=Math.max(0,1-Math.abs(s)/Math.max(.02,w))*(1.25-y*.5)-(n*.95)*y*1.1}heat.push(o)}}
 return{N,get(k){if(sets[k])return sets[k];if(!heat.length)cook();const c=document.createElement('canvas');c.width=W*N;c.height=H;const x=c.getContext('2d'),im=x.createImageData(W*N,H),R=(RAMP[k]||RAMP.fire).map(rgb);for(let f=0;f<N;f++)for(let j=0;j<H;j++)for(let i=0;i<W;i++){const v=heat[f][j*W+i],q=(j*W*N+f*W+i)*4;if(v<=.03)continue;const p=Math.min(3.999,v*4.6),a=p|0,b=p-a;for(let e=0;e<3;e++)im.data[q+e]=R[a][e]+(R[a+1][e]-R[a][e])*b;im.data[q+3]=Math.min(255,(v-.03)*620)}x.putImageData(im,0,0);return sets[k]=c},
 /* x, y is the foot of the flame, w and h its size */
 put(k,x,y,w,h,seed,t){const c=this.get(k),f=Math.floor(t*17+seed*7)%N;g.drawImage(c,f*W,0,W,H,x-w/2,y-h,w,h)}}})();
