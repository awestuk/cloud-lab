#version 300 es
precision highp float;
precision highp sampler3D;
uniform sampler3D voxels;
uniform vec3 boxSize, eye, rightVec, upVec;
uniform vec2 screen;
uniform float optics, gain, evening, stride;
out vec4 pixel;
float density(vec3 uv){
 vec3 d=abs(uv-.5);
 if(max(max(d.x,d.y),d.z)>.5)return 0.;
 return texture(voxels,uv.xzy).r;
}
float lighting(vec3 p,vec3 light){
 float a=0.,dist=.009,stepSize=.012;
 for(int j=0;j<9;j++){
 a+=density(p+light*dist)*stepSize;
 dist+=stepSize;
 stepSize*=1.55;
 }
 return a;
}
void main(){
 vec2 uv=(2.*gl_FragCoord.xy-screen)/min(screen.x,screen.y);
 vec3 ray=normalize(-eye+optics*(uv.x*rightVec+uv.y*upVec));
 vec3 start=eye*3.4;
 vec3 sun=normalize(mix(vec3(-.8,1.,.55),vec3(-1.,.2,-.48),evening));
 float glare=max(dot(ray,sun),0.);
 float t=smoothstep(-.36,.56,ray.y);
 vec3 day=mix(vec3(.89,.955,.98),vec3(.08,.355,.67),pow(t,.53));
 vec3 dusk=mix(vec3(1.,.705,.38),vec3(.79,.342,.47),smoothstep(-.2,.12,ray.y));
 dusk=mix(dusk,vec3(.115,.114,.34),smoothstep(.08,.55,ray.y));
 vec3 sky=mix(day,dusk,evening)+vec3(1.,.85,.62)*(.46*pow(glare,12.)+.82*pow(glare,128.));
 vec3 a=(-.5*boxSize-start)/ray,b=(.5*boxSize-start)/ray;
 vec3 lo=min(a,b),hi=max(a,b);
 float front=max(max(lo.x,lo.y),lo.z),back=min(min(hi.x,hi.y),hi.z);
 float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 float trans=1.;
 vec3 sum=vec3(0.);
 float z=front+jitter*stride;
 vec3 stepSun=sun/boxSize;
 for(int i=0;i<360;i++){
 if(z>back||trans<.004)break;
 vec3 q=(start+ray*z)/boxSize+.5;
 float rho=density(q);
 if(rho>.005){
 float atten=lighting(q,stepSun)*pow(gain,.6);
 float direct=exp(-10.*atten);
 float soft=exp(-2.4*atten);
 float light=.58*direct+.42*soft;
 float alpha=1.-exp(-rho*stride*32.*gain);
 float fill=.14*(q.y-.47);
 vec3 neutral=mix(vec3(.365,.48,.62),vec3(1.10,1.071,1.00),light)+fill;
 vec3 sunset=mix(vec3(.205,.16,.35),vec3(.975,.41,.28),soft)+vec3(.275,.398,.22)*direct+fill*.56;
 vec3 rgb=mix(neutral,sunset,evening)+.35*pow(glare,6.)*direct;
 sum+=trans*rgb*alpha;trans*=1.-alpha;
 }
 z+=stride;
 }
 pixel=vec4(sum+trans*sky,1.);
}
