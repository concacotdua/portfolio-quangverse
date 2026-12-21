export const strandVertex = /* glsl */ `
attribute vec3 world0,world1,world2,world3,world4,world5;
uniform vec2 scale,center,cursor,actor;
uniform float stage,phase,clockTime,lightMode,mobile,energy,warp,density,intro,orbitProgress,terrainProgress;
varying vec4 tint;
#ifdef DOTS
varying float bit;
#endif
vec3 sceneAt(float i){
 if(i<.5)return world0;
 if(i<1.5)return world1;
 if(i<2.5)return world2;
 if(i<3.5)return world3;
 if(i<4.5)return world4;
 return world5;
}
vec3 pigment(float i){
 if(i<.5)return vec3(.34,.96,.83);
 if(i<1.5)return vec3(.21,.85,.97);
 if(i<2.5)return vec3(1.,.68,.29);
 if(i<3.5)return vec3(.38,.73,1.);
 if(i<4.5)return vec3(.71,.57,1.);
 return vec3(1.,.64,.43);
}
void main(){
 float i=floor(stage), blend=fract(stage), t=position.x, lane=position.y,seed=position.z;
 float gap=4.*blend*(1.-blend);
 vec3 v=mix(sceneAt(i),sceneAt(i+1.),blend);
 vec2 p=v.xy;
 float hero=max(0.,1.-stage), map=max(0.,1.-abs(stage-1.));
 float network=max(0.,1.-abs(stage-2.)),chip=max(0.,1.-abs(stage-3.));
 float orbits=max(0.,1.-abs(stage-4.)),city=max(0.,stage-4.);
 float mainRing=step(2.9,mod(lane,4.));
 p=mix(p, p*mix(.225,.32,mobile)+mix(vec2(-.55,.4),vec2(-.86,.43),mobile),hero*(1.-mainRing));
 #ifdef DOTS
 p+=hero*mainRing*vec2(.21*sin(seed*122.+clockTime*.31),.25*cos(seed*85.+clockTime*.27));
 #endif
 p+=hero*(1.-intro)*vec2(cos(seed*63.),sin(seed*63.))*(.2+1.2*seed);
 p+=gap*.16*vec2(sin(6.*v.z+3.*t),cos(7.*t+8.*v.z));
 p.y+=map*.035*sin(p.x*6.+clockTime+terrainProgress*5.);
 p.y+=city*.012*sin(12.*p.x+clockTime*1.7);
 p.x+=orbits*.04*cos(clockTime*.45+orbitProgress*6.+v.z);
 p*=1.+.07*warp*(.4+v.z);
 vec2 mouse=cursor-p;
 float pull=exp(-dot(mouse,mouse)*5.);
 p+=mouse*pull*.46;
 float d=length(p-actor);
 float wake=energy*exp(-d*d*4.);
 float ring=energy*exp(-45.*pow(abs(d-1.8*smoothstep(.47,.94,phase)),2.));
 p.y+=(.075*wake+.04*ring)*map;
 float ping=fract(t-clockTime*.10-lane*.347-phase*1.8);
 float route=(network+chip)*smoothstep(.42,.7,phase)*(1.-smoothstep(.82,.91,phase))*smoothstep(.89,1.,ping);
 float planet=orbits*(1.-step(4.,lane))*(1.-smoothstep(.002,.026,abs(fract(t-lane*.251-orbitProgress*.43+.5)-.5)));
 float junction=(network+chip)*(step(.999,t)+1.-step(.001,t));
 float glow=wake+ring+.84*route+.4*pull;
 vec3 rgb=mix(pigment(i),pigment(i+1.),blend);
 rgb=mix(rgb,vec3(1.,.93,.72),min(1.,route+planet+.32*ring));
 rgb=mix(rgb, rgb*vec3(.36,.38,.48),lightMode);
 float a=.25+.24*v.z+.52*glow;
 #ifdef DOTS
   float dust=step(.92,seed);
   a=(dust*.62+.82*junction+planet+route+glow*.38+gap*.36);
   a+=hero*mix(.44+.46*seed,.09+.43*seed,mainRing);
   a+=orbits*.12;
   bit=chip*route>.58 && lane>=8. && ping>mix(.9874,.9788,mobile) ? 1.+mod(lane,2.) : 0.;
   gl_PointSize=density*(bit>0.?10.:0.)+density*(1.6+dust*1.4+junction*4.+planet*13.+hero*mainRing*seed*2.+glow*3.+warp*seed);
 #else
   a*=1.-.92*gap;
   a*=1.-.60*orbits;
   a*=1.-hero*(1.-intro*.11);
   a*=1.-city*.44;
 #endif
 tint=vec4(rgb,min(1.,a));
 gl_Position=vec4(p*scale+center,0.,1.);
}`;
export const strandFragment = /* glsl */ `
varying vec4 tint;
#ifdef DOTS
varying float bit;
#endif
void main(){
 float alpha=tint.a;
 #ifdef DOTS
 vec2 q=abs(gl_PointCoord-.5);
 if(bit>.5){
   float d=bit>1.5?max(q.x-.055,q.y-.34):abs(max(q.x-.17,q.y-.29))-.05;
   alpha*=1.-smoothstep(0.,.07,d);
 }else alpha*=1.-smoothstep(.23,.5,length(q));
 #endif
 gl_FragColor=vec4(tint.rgb,alpha);
}`;
export const skyVertex = /* glsl */ `
varying vec2 pos;
void main(){pos=position.xy;gl_Position=vec4(pos,0.,1.);}
`;
export const skyFragment = /* glsl */ `
varying vec2 pos;
uniform vec2 scale,center,actor;
uniform float stage,sunProgress,energy,lightMode;
uniform sampler2D skylineMap;
void main(){
 vec2 p=(pos-center)/scale;
 float city=smoothstep(4.,5.,stage);
 float aura=.22*exp(-1.32*dot(p,p))+.26*energy*exp(-4.*dot(p-actor,p-actor));
 vec3 col=mix(vec3(.02,.56,.61),vec3(.24,.33,.78),smoothstep(1.,3.,stage));
 col=mix(col,vec3(1.,.49,.18),max(0.,1.-abs(stage-2.)));
 float opacity=aura*(1.-.42*lightMode);
 if(city>.001){
   float y=p.y;
   vec2 uv=vec2(.5+p.x*.25,.5+p.y*.5);
   float sunset=exp(-abs(y+.24)*2.25);
   vec3 dusk=mix(vec3(.14,.16,.36),vec3(.96,.41,.23),sunset);
   dusk=mix(dusk,vec3(1.,.78,.52),.37*lightMode);
   float sun=length(p-vec2(-.32,.19-.21*sunProgress));
   dusk+=vec3(.58,.39,.16)*(1.-smoothstep(.185,.192,sun)+.56*exp(-sun*4.));
   vec2 tower=texture2D(skylineMap,uv).rg;
   float lights=smoothstep(.47,1.,tower.g+sunProgress*.43);
   vec3 facade=mix(vec3(.53,.29,.35),vec3(.04,.07,.15),tower.r);
   facade+=lights*vec3(1.,.69,.31);
   dusk=mix(dusk,facade,smoothstep(.01,.22,tower.r));
   if(y<-.427)dusk=vec3(.045,.12,.23)+vec3(.52,.23,.14)*exp(-abs(p.x+.32)*4.);
   col=mix(col,dusk,city);
   opacity=mix(opacity,.96*(1.-smoothstep(.58,1.23,abs(y))),city);
 }
 gl_FragColor=vec4(col,opacity);
}`;
