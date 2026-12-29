#include <cmath>
#include <vector>
#include <cstdio>
#include <algorithm>
#include <string>
#include <random>
using namespace std;
struct Ball {float x,y,z,a,b,c;};
vector<Ball> bs;
float grid[128*128*128];
float sat(float f){return min(1.f,max(0.f,f));}
float mix(float a,float b,float f){return a+(b-a)*f;}
float smooth(float f){return f*f*(3-2*f);}
float n(int x,int y,int z){return grid[(x&127)+((y&127)<<7)+((z&127)<<14)];}
float noise(float x,float y,float z){
int i=floor(x),j=floor(y),k=floor(z);
x=smooth(x-i);y=smooth(y-j);z=smooth(z-k);
auto t=[&](int h){return mix(mix(n(i,j,h),n(i+1,j,h),x),mix(n(i,j+1,h),n(i+1,j+1,h),x),y);};
return mix(t(k),t(k+1),z);
}
float fb(float x,float y,float z,int oct=6){
float r=0,a=.55;
for(int i=0;i<oct;i++){r+=a*noise(x,y,z);float u=x;x=z*2.06+15;y=y*2.06-4;z=-u*2.06;a*=.54;}return r;
}
float join(float a,float b,float r){float h=sat(.5f+.5f*(b-a)/r);return mix(b,a,h)-r*h*(1-h);}
float sq(float a){return a*a;}
int mode;
float density(float x,float y,float z){
 if(mode==5){
 float q=fb(6*x,y*12,z*6);
 return sat((.25-y+.06*q)*36)*sat((y-.09+.035*q)*40)*sat((.3-abs(z)+q*.12)*12);
 }
 if(mode==4){
 float q=fb(x*6,y*24,z*8);
 float d=10;
 for(int i=0;i<3;i++){
 float a=.90-i*.19,b=.13-i*.012;
 float v=y-.18-i*.126+.042*x*x+.04*x+.016*q;
 d=min(d, sq((x+.075*i)/a)+sq(v/b)+sq(z/(a*.52f))-1);
 }return sat(-d*4+.32*q);
 }
 float u=x+noise(x*5,y*5,z*5)*.043;
 float v=y+noise(y*5,8+x*5,z*5)*.038;
 float w=z+noise(12+x*5,y*5,z*5)*.042;
 float d=5;
 for(auto &b:bs){
 float r=sq((u-b.x)/b.a)+sq((v-b.y)/b.b)+sq((w-b.z)/b.c);
 if(r<6)d=join(d,(sqrt(r)-1)*min(b.a,b.b),.038);
 }
 if(d>.135)return 0;
 float f=fb(x*10,y*10,z*10);
 d+=.107*f+.022*fb(29*u,29*v,29*w,4);
 d=max(d,.104f-y+.032f*f+.009f*noise(x*6,2,z*6));
 return sat(-d*25+.17);
}
int main(int argc,char**argv){
 mode=atoi(argv[1]);mt19937 rand(150+mode);
 for(auto &x:grid)x=2.f*rand()/rand.max()-1;
 int N=atoi(argv[2]);
 float H=1.12;
 if(mode==7||mode==8){
 H=1.25;
 bs={{-.25,.21,0,.633,.145,.23},{.33,.19,.05,.49,.13,.165},{-.175,.35,.01,.3,.28,.2},{-.04,.57,0,.207,.25,.17}};
 for(int i=0;i<=16;i++){
 float a=i/16.f,ang=a*3.45-3.32;
 float R=.188-.164*a;
 bs.push_back({.325f+cos(ang)*(.352f-.16f*a),.635f-sin(ang)*(.361f-.22f*a),.018f,R,R,R*.85f});
 }}
 if(mode==0)bs={{-.45,.21,0,.39,.15,.23},{.36,.21,0,.47,.17,.21},{-.10,.39,.04,.46,.34,.31},{-.064,.62,0,.305,.327,.25},{-.22,.55,.1,.21,.23,.24},{.30,.434,.05,.214,.20,.19},{-.5,.375,.045,.17,.19,.19},{.51,.323,0,.183,.19,.21},{.226,.345,.236,.245,.22,.17},{-.23,.33,.26,.17,.2,.18},{-.54,.20,.19,.21,.13,.14}};
 if(mode==1){bs={{-.32,.19,0,.54,.15,.20},{.34,.18,0,.5,.14,.21},{-.23,.31,0,.31,.24,.24},{-.45,.297,.15,.21,.14,.18},{.04,.28,.1,.26,.177,.15},{.42,.227,.06,.236,.166,.16}};H=.72;}
 if(mode==2||mode==3){
 bs={{-.29,.272,0,.49,.248,.34},{.26,.23,0,.46,.20,.28},{-.28,.62,.02,.323,.456,.27},{.047,.89,-.04,.407,.475,.316},{.05,1.286,0,.275,.289,.23},{-.17,1.137,.07,.23,.345,.26},{.249,.555,.125,.306,.288,.267},{-.13,.55,.264,.288,.33,.18},{.135,.96,.235,.177,.266,.23}};
 H=1.82;
 if(mode==3){bs.push_back({.19,1.49,-.085,.724,.146,.28});bs.push_back({-.066,1.35,.021,.4,.22,.26});}
 }
 if(mode==4)H=.68;
 if(mode==5)H=.39;
 if(mode==6){H=.69;bs={{0,.185,0,.83,.128,.19},{-.15,.268,.1,.51,.145,.16},{.33,.215,0,.38,.163,.2},{-.32,.31,-.03,.27,.195,.17}};}
 int W=N*2,B=N*H,Z=N*.96;
 vector<float> D(W*B*Z);
 auto id=[&](int x,int y,int z){return (y*Z+z)*W+x;};
 for(int y=0;y<B;y++)for(int z=0;z<Z;z++)for(int x=0;x<W;x++){
 D[id(x,y,z)]=density((x-N)*1.f/N,y*1.f/N,(z-Z*.5f)/N);
 }
 vector<unsigned char> out(W*B*4);
 for(int y=B-1;y>=0;y--)for(int x=0;x<W;x++){
 float a=0,r=0,g=0,b=0;
 for(int z=Z-1;z>=0;z--){
 float f=D[id(x,y,z)];
 if(f==0)continue;
 float occ=0;
 for(int i=1;i<=6;i++){
 float light=0;
 float dx=-.6f+(i%3-1)*.27f,dz=.29f+(i%2-.5f)*.57f;
 for(float j=1;j<.73*N;j+=1+j*.152f){
 int X=x+int(dx*j),Y=y+int(j),T=z+int(j*dz);
 if(X<0||X>=W||Y>=B||T>=Z||T<0)break;
 light+=D[id(X,Y,T)]*(1+j*.152f)/N;
 }
 occ+=(.64*exp(-10*light)+.36*exp(-2.75*light))/6;
 }
 float v=y*1.f/B;
 float lum=sat(occ*1.09f-.034f+v*.173f-.124f*exp(-max(0.f,(y*1.f/N-.10f))*11));
 float c=1-exp(-f*(mode==4?19:37)/N);
 float aa=(1-a)*c;
 r+=aa*mix(112,268,lum);g+=aa*mix(137,263,lum);b+=aa*mix(171,254,lum);
 a+=aa;if(a>.995)break;
 }
 int o=(x+(B-y-1)*W)*4;if(a>0){
 out[o]=min(255.f,r/a);out[o+1]=min(255.f,g/a);out[o+2]=min(255.f,b/a);out[o+3]=255*sat(a)*(mode==5?smooth(sat(min(x,W-x)*5.f/W)):1);}
 }
 fprintf(stderr,"%d %d %d\n",mode,W,B);
 fwrite(out.data(),1,out.size(),stdout);
}
