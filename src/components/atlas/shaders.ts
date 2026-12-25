// Todos os pontos passam por aqui: campo da abertura, nome, céu e formas das seções.
export const POINTS_VERTEX = /* glsl */ `
precision highp float;
attribute vec2 aScatter,aName;attribute vec3 aEq,aInf;attribute vec4 aA,aB,aCA,aCB;
uniform vec2 uRes,uTilt;uniform float uP,uIn,uMix,uScroll,uDpr,uTime,uSpin,uAmb,uDot,uName,uDark,uFlight,uSize;
uniform vec3 uInk,uAcc,uChart,uMouse;uniform mat3 uSky;uniform vec4 uStA,uStB;
varying float vA,vS,vH,vF;varying vec3 vC;
float ez(float t){t=clamp(t,0.,1.);return t*t*(3.-2.*t);}
mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
/* w diz o papel do ponto: 0 órbita, 1 corpo que vira imagem, 2 curva viva, 3 planeta, 4 onda de sinal, 5 traço fixo, 6 galáxia, 7 carta, 8 órbita da carta */
/* O anel passa na frente do objeto: desfaz a inclinação e apaga o que estiver embaixo da metade da frente. */
float behindRing(vec2 p,vec2 band){
 float z=-.5;vec2 q;
 for(int n=0;n<2;n++){q=p+uTilt*z*.2;q=vec2(.9553*q.x+.2955*q.y,-.2955*q.x+.9553*q.y);z=-q.y*2.2393;}
 float r=length(vec2(q.x,q.y*2.4524));
 return q.y>0.?1.-smoothstep(band.x-.05,band.x-.01,r)*(1.-smoothstep(band.y+.01,band.y+.05,r)):1.;
}
vec4 shape(vec4 a,vec4 st,out float al){
 vec3 v=a.xyz;float k=a.w;al=.95;
 bool ball=k>2.5&&k<3.5,wing=k>5.5&&k<6.5,ring=k<.5||k>7.5;
 if(wing){v.xz*=R(uSpin*.16);v.yz*=R(.95);v.xy*=R(-.35);al=mix(.95,.45,v.z*.5+.5);}
 else if(ring||ball){v.xz*=R(uSpin*(ring?.35:.22));v.yz*=R(.42);v.xy*=R(.3);
  if(ring)al=mix(.95,.35,v.z*.5+.5);else al=v.z>.05?0.:mix(.12,1.,ez(dot(v,vec3(-.8,-.7,-.9))*.9+.45));}
 else if(k>6.5)al=.95;
 else if(k<1.5)al=.95*(1.-st.w);
 else if(k<2.5)v.y+=.07*sin(v.x*5.+uSpin*1.1+v.z*9.)+.035*sin(v.x*13.-uSpin*1.7+v.z*4.);
 else if(k>4.5&&v.z>.5)al=.38;
 else if(k<4.5)al=.25+.7*pow(.5+.5*sin(length(v.xy-vec2(0.,-.3))*16.-uSpin*2.4),2.);
 float d=wing||ring||ball?v.z:-.18*(1.-dot(v.xy,v.xy));
 v.xy+=uTilt*d*-.2;
 if(ring&&v.z>0.&&(k<.5?length(v.xy)<.58:abs(v.x)<.7&&abs(v.y)<.46))al=0.;
 if(ball)al*=behindRing(v.xy,vec2(.72,1.06));
 if(k>6.5&&k<7.5)al*=behindRing(v.xy,vec2(.86,1.02));
 return vec4(st.xy+v.xy*st.z,d,k);
}
/* Abertura em 3D: uns pontos vêm do fundo, outros entram por trás da câmera; todos fazem curva e freiam no nome. */
vec2 flight(vec2 n,float r,out float near,out float i){
 i=1.;near=1.;if(uFlight>=1.)return n;
 vec2 mid=uRes*.5;float f=max(uRes.x,uRes.y)*.8,left=1.-uFlight;
 float a=fract(r*13.7),b=fract(r*31.3),c=fract(r*57.1),e=fract(r*7.9);
 float behind=step(.52,a),z0=mix(1.1+b*2.8,-.92-e*sqrt(e)*2.3,behind),z1=mix(-.1+c*.7,-.45+c*.75,behind);
 vec3 p=vec3((aScatter-.5)*uRes*mix(1.2+z0*.42,.85,behind),(z1+(z0-z1)*pow(left,1.6))*f);
 p.xy+=vec2(sin(left*(5.+b*6.)+r*40.),cos(left*(4.+c*7.)+r*70.))*uRes.y*(.08+.22*fract(r*23.9));
 p.z-=.45*f;p.xz*=R(left*(b-.42)*2.4);p.yz*=R(left*(c-.5)*1.8);p.z+=.45*f;p.xy*=R(left*(e-.35)*2.6);
 float x=clamp((uFlight-.61-.11*b)/.23,0.,1.);i=ez(1.-pow(1.-x,1.7));
 p=mix(p,vec3(n-mid,0.),i);
 float depth=f+p.z;if(depth<.1*f){near=20.;return vec2(-99.);}
 near=f/depth;return mid+p.xy*near;
}
vec3 tint(vec4 c){return c.w<.5?c.rgb:c.w<1.5?uInk:uAcc;}
void main(){
 float r=aInf.y;
 vec2 n=aName-vec2(0.,uScroll);float near,i;vec2 home=flight(n,r,near,i);
 vec3 h=uSky*aEq;vec2 k=vec2(-h.x,-h.y)/max(1.+h.z,.2);
 float l=length(k);if(l>1.2)k*=1.2/l;
 vec2 c=uChart.xy+k*uChart.z;
 float q=ez(uP*1.7-fract(r*7.3)*.7);
 vec2 e=c-home;vec2 p=mix(home,c,q)+vec2(-e.y,e.x)*.2*sin(3.1416*q);
 float up=smoothstep(0.,.02,h.z),tw=1.+uDark*uAmb*.3*sin(uTime*(1.+r*2.)+r*40.);
 float blur=smoothstep(2.,4.,near)*(1.-i);
 float field=clamp((1.15+pow(fract(r*43.3),3.)*2.2)*near,1.,34.);
 float born=smoothstep(0.,.05,uFlight-.54*mix(pow(fract(r*71.1),.85),0.,step(.52,fract(r*13.7))))*(1.-smoothstep(7.,10.,near));
 float sz=mix(mix(field,uDot*(.8+r*.5),i),aInf.x*mix(1.15,1.2,uDark)*tw,q);
 float al=mix(mix(mix(mix(.5,.95,clamp(near*1.2,0.,1.)),.45,blur)*born,.92,i)*uName,up*mix(mix(.5,1.,smoothstep(1.3,3.6,aInf.x)),mix(.8,.55,uDark),aInf.z),q);
 vC=mix(uInk,uAcc,step(.5,aInf.z*q));vH=1.;vF=blur*(1.-q);
 if(uIn>0.){
  float la,lb,w=ez(uIn*1.8-fract(r*5.1)*.8),x=ez(uMix*1.8-fract(r*3.7)*.8);
  vec4 A=shape(aA,uStA,la),B=shape(aB,uStB,lb);
  vec2 g=B.xy-A.xy;vec2 t=mix(A.xy,B.xy,x)+vec2(-g.y,g.x)*(r-.5)*.7*sin(3.1416*x);
  vec2 f=t-p;p=mix(p,t,w)+vec2(-f.y,f.x)*(r-.5)*.6*sin(3.1416*w);
  float zz=mix(A.z,B.z,x),big=mix(uStA.z,uStB.z,x)*uSize*(.75+r*.5)*(1.-zz*.35);
  float vis=mix(la,lb,x);vis=max(vis,.7*sin(3.1416*x));
  sz=mix(sz,big,w);al=mix(al,vis,w);al=max(al,.6*sin(3.1416*w));
  vC=mix(vC,mix(tint(aCA),tint(aCB),x),w);vH=1.-w;
 }
 vec2 m=p-uMouse.xy;p+=normalize(m+.001)*exp(-dot(m,m)/9000.)*uMouse.z*24.;
 vA=al;vS=sz;
 gl_Position=vec4(p/uRes*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
 gl_PointSize=max(sz*mix(1.,1.9,uDark*q*vH),1.)*uDpr;
}
`;

export const POINTS_FRAGMENT = /* glsl */ `
precision mediump float;varying float vA,vS,vH,vF;varying vec3 vC;uniform float uGlow;
void main(){float d=length(gl_PointCoord-.5)*2.;
 float hard=1.-smoothstep(.78,1.,d),soft=(1.-smoothstep(.3,.6,d))+.28*pow(max(1.-d,0.),2.);
 float a=mix(hard,min(soft,1.),uGlow*vH*step(1.8,vS));
 a=mix(a,pow(max(1.-d,0.),1.3),vF)*vA;
 gl_FragColor=vec4(vC*a,a);}
`;

// Linhas das constelações.
export const LINES_VERTEX = /* glsl */ `
precision highp float;attribute vec3 aEq;attribute vec2 aT;uniform mat3 uSky;uniform vec3 uChart;uniform vec2 uRes;uniform float uDraw;varying float vT,vZ,vD;
void main(){vec3 h=uSky*aEq;vec2 k=vec2(-h.x,-h.y)/max(1.+h.z,.2);vec2 p=uChart.xy+k*uChart.z;vZ=h.z;vT=aT.x;vD=uDraw*2.-aT.y;gl_Position=vec4(p/uRes*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}
`;

export const LINES_FRAGMENT = /* glsl */ `
precision mediump float;uniform vec3 uAcc;uniform float uDark;varying float vT,vZ,vD;void main(){if(vZ<0.||vT>vD)discard;float a=mix(.42,.5,uDark);gl_FragColor=vec4(uAcc*a,a);}
`;

export const WAVE_VERTEX = /* glsl */ `
attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}
`;

// Fundo: três ondas longas somadas, com grão fino para o degradê não formar faixas.
export const WAVE_FRAGMENT = /* glsl */ `
precision highp float;uniform vec2 uRes;uniform float uT,uY,uDark,uDpr,uReveal;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 px=gl_FragCoord.xy/uDpr,q=px/uRes;q.y=1.-q.y;float k=uRes.x/uRes.y;vec2 p=vec2(q.x*k,q.y);
 float t=uT*.11,y=uY*.55;
 float edge=.52+.2*sin(p.x*1.5+t*1.7+y)+.13*sin(p.x*2.7-t*1.1+y*1.7+1.3)+.1*sin(t*.8+y*.6);
 float w=smoothstep(-.34,.42,p.y-edge+.12*sin(p.x*3.1+p.y*2.3+t));
 float c=.5+.5*sin(p.x*1.2-p.y*1.6+t*1.3+y*1.2);
 vec3 night=mix(vec3(.0706,.0706,.1686),mix(vec3(.17,.15,.40),vec3(.09,.25,.33),c*.75),w);
 vec3 paper=mix(vec3(.988,.980,.871),mix(vec3(.984,.918,.800),vec3(.937,.941,.800),c),w*.85);
 vec3 o=mix(mix(vec3(.988,.980,.871),vec3(.0706,.0706,.1686),uDark),mix(paper,night,uDark),uReveal);
 o+=(h(gl_FragCoord.xy+fract(uT)*61.)-.5)*mix(.012,.026,uDark);
 gl_FragColor=vec4(o,1.);}
`;

// Estrelas em 3D: z vai de 1 (longe) a 0 (perto) e a perspectiva abre a posição para as bordas.
export const STARS_VERTEX = /* glsl */ `
precision highp float;attribute vec4 a;attribute vec2 b;uniform vec2 uRes,uTilt;uniform vec4 uHole;uniform float uFly,uT,uDpr,uDark,uReveal;varying float vA,vB,vK;
void main(){float z=fract(a.z-uFly),near=1.-z;vec2 c=.5-uTilt*vec2(.03,.03)*near;
 vec2 p=(c+(a.xy-.5)*1.12/(z+.1))*uRes;
 float big=step(.955,a.w),tw=.5+.5*sin(uT*(.6+b.x*1.8)+b.y*6.2832);tw=pow(tw,mix(1.4,4.,big));
 vA=(mix(.3+a.w*.4,.45,big)+tw*mix(.3,.55,big))*(1.-smoothstep(.78,1.,z))*smoothstep(.0,.1,z);vA*=mix(.5,1.,uDark)*smoothstep(0.,.1,uReveal-fract(b.y*7.3)*.9);
 float d=length(p-uHole.xy);vA*=1.-uHole.w*(1.-smoothstep(uHole.z,uHole.z*1.06,d));
 vB=big;vK=step(.72,b.x);gl_Position=vec4(p/uRes*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
 gl_PointSize=uDpr*mix(1.1+a.w*.7+near*near*1.9,mix(8.,11.,uDark)+near*9.,big);}
`;

export const STARS_FRAGMENT = /* glsl */ `
precision mediump float;uniform vec3 uA,uB;varying float vA,vB,vK;void main(){vec2 q=gl_PointCoord-.5;float d=length(q)*2.;
 float dotA=1.-smoothstep(.5,1.,d);
 float ray=max(0.,1.-abs(q.x)*2.)*exp(-abs(q.y)*34.)+max(0.,1.-abs(q.y)*2.)*exp(-abs(q.x)*34.);
 float a=mix(dotA,min(1.,ray*.8+1.-smoothstep(.1,.24,d)+.22*pow(max(1.-d,0.),2.)),vB)*vA;gl_FragColor=vec4(mix(uA,uB,vK)*a,a);}
`;
