(function () {
var VERT_SRC="attribute vec2 a_pos;\nvarying vec2 v_uv;\nvoid main(){\nv_uv=a_pos*0.5+0.5;\ngl_Position=vec4(a_pos,0.0,1.0);\n}";
var FRAG_SRC="precision highp float;\nvarying vec2 v_uv;\nuniform vec2 u_res;\nuniform float u_time;\nuniform float u_split;\nuniform vec2 u_orbit;\nuniform vec2 u_light;\nuniform float u_mode;\nuniform float u_ivory;\nuniform float u_impulse;\nuniform float u_has_user_tex;\nuniform sampler2D u_tex_albedo;\nuniform sampler2D u_tex_nrm_thk;\nconst float PI=3.14159265359;\nmat2 rot2(float a){\nfloat c=cos(a),s=sin(a);\nreturn mat2(c,-s,s,c);\n}\nfloat smin(float a,float b,float k){\nfloat h=clamp(0.5+0.5*(b-a)/k,0.0,1.0);\nreturn mix(b,a,h)-k*h*(1.0-h);\n}\nfloat sdTorus(vec3 p,vec2 t){\nvec2 q=vec2(length(p.xz)-t.x,p.y);\nreturn length(q)-t.y;\n}\nvec3 toObj(vec3 p){\nvec3 q=p/(1.0+0.045*u_impulse);\nif (u_mode<0.5){q.xz=rot2(u_orbit.x+u_time*0.24)*q.xz;q.yz=rot2(u_orbit.y+0.20)*q.yz;}\nelse if (u_mode<1.5){q.xz=rot2(u_orbit.x+u_time*0.26)*q.xz;q.yz=rot2(u_orbit.y+0.14*sin(u_time*0.5))*q.yz;}\nelse{q.xz=rot2(u_orbit.x+u_time*0.18)*q.xz;q.yz=rot2(u_orbit.y-0.44)*q.yz;}\nreturn q;\n}\nvec2 sdJadeSculpture(vec3 p){\nvec3 q=toObj(p);\nvec3 qMain=q;\nqMain.xy=rot2(0.32+0.08*sin(u_time*0.65))*qMain.xy;\nvec2 tq=vec2(length(qMain.xz)-0.80,qMain.y);\nvec2 aq=abs(tq);\nfloat dBevel=max(aq.x*0.866+aq.y*0.5,aq.y)-0.165;\nfloat dRing=smin(length(tq)-0.175,dBevel+0.032,0.045);\nfloat hPulse=0.018*sin(q.x*8.0+u_time*1.6)*cos(q.y*8.0-u_time*1.3)*sin(q.z*8.0)*(0.55+abs(u_impulse)*1.2);\nfloat dCore=length(q)-(0.34+hPulse);\nfloat dJade=min(dRing,dCore);\nvec3 qGold=q;\nqGold.yz=rot2(1.08+u_time*0.19)*qGold.yz;\nqGold.xz=rot2(-u_time*0.14)*qGold.xz;\nfloat dGimbal=sdTorus(qGold,vec2(1.02,0.020));\nvec3 qPin=qGold;\nqPin.x=abs(qPin.x)-1.02;\nfloat dGold=min(dGimbal,length(qPin)-0.052);\nif (dGold<dJade) return vec2(dGold,2.0);\nreturn vec2(dJade,dCore<dRing?1.5:1.0);\n}\nvec2 sdCrystal(vec3 p){\nvec3 q=toObj(p);\nvec3 a=abs(vec3(q.x,q.y*0.86,q.z));\nfloat d1=(a.x+a.y+a.z-1.02)*0.57735027;\nvec3 b=abs(vec3(rot2(0.785398)*q.xz,q.y*0.86));\nfloat d2=(b.x+b.y+b.z-0.99)*0.57735027;\nvec3 c=abs(vec3(rot2(0.392699)*q.xz,q.y*1.05));\nfloat d3=(c.x+c.y+c.z-0.98)*0.57735027;\nfloat dCrys=max(max(max(d1,d2),d3),abs(q.y)-0.84)-0.015;\nvec3 qR1=q,qR2=q;\nqR1.xy=rot2(0.46-u_time*0.14)*qR1.xy;\nqR2.yz=rot2(1.12+u_time*0.11)*qR2.yz;\nfloat dGold=min(sdTorus(qR1,vec2(1.04,0.017)),sdTorus(qR2,vec2(0.92,0.012)));\nif (dGold<dCrys) return vec2(dGold,2.0);\nreturn vec2(dCrys,3.0);\n}\nvec2 sdWaveManifold(vec3 p){\nvec3 q=toObj(p);\nfloat r=length(q.xz);\nfloat env=exp(-r*r*0.72);\nfloat amp=0.165+0.065*abs(u_impulse);\nfloat h=amp*env*(cos(6.0*r-u_time*2.1)+0.30*cos(3.8*q.x-3.4*q.z+u_time*1.4));\nfloat thick=0.015+0.056*smoothstep(1.12,0.12,r);\nfloat dWave=(length(vec2(max(0.0,r-1.02),(q.y-h)*1.15))-thick)*0.46;\nvec3 qH1=q-vec3(0.0,0.34+0.04*sin(u_time*1.6),0.0);\nvec3 qH2=q-vec3(0.0,0.48-0.03*cos(u_time*1.3),0.0);\nfloat dHalo=min(sdTorus(qH1,vec2(0.62,0.015)),sdTorus(qH2,vec2(0.29,0.012)));\nif (dHalo<dWave) return vec2(dHalo,2.0);\nreturn vec2(dWave,4.0);\n}\nvec2 mapScene(vec3 p){\nif (u_mode<0.5) return sdJadeSculpture(p);\nif (u_mode<1.5) return sdCrystal(p);\nreturn sdWaveManifold(p);\n}\nfloat mapObj(vec3 p){return mapScene(p).x;}\nvec3 calcNormal(vec3 p){\nvec2 e=vec2(0.0018,-0.0018);\nreturn normalize(e.xyy*mapObj(p+e.xyy)+e.yyx*mapObj(p+e.yyx)+e.yxy*mapObj(p+e.yxy)+e.xxx*mapObj(p+e.xxx));\n}\nfloat calcAO(vec3 p,vec3 n){\nfloat occ=0.0,sca=1.0;\nfor (int i=1;i<=4;i++){\nfloat h=0.045+0.095*float(i);\nocc += (h-mapObj(p+h*n))*sca;\nsca *= 0.72;\n}\nreturn clamp(1.0-1.38*occ,0.0,1.0);\n}\nfloat calcSoftShadow(vec3 ro,vec3 rd){\nfloat res=1.0,t=0.04;\nfor (int i=0;i<16;i++){\nfloat h=mapObj(ro+rd*t);\nres=min(res,7.0*h/max(t,0.01));\nt += clamp(h*0.85,0.035,0.25);\nif (res<0.02||t>4.2) break;\n}\nreturn clamp(res,0.0,1.0);\n}\nfloat thk(vec3 p,vec3 dir){\nfloat acc=0.0;\nfor (int i=1;i<=6;i++) acc += max(0.0,-mapObj(p+dir*(0.095*float(i))))*1.55;\nreturn clamp(acc,0.03,2.6);\n}\nfloat jadeVein3D(vec3 p){\nfloat a=sin(p.x*5.2+cos(p.y*4.4-p.z*3.8)*1.6);\nfloat b=cos(p.z*6.8-sin(p.x*4.9+p.y*5.5)*1.4);\nreturn 0.5+0.5*(0.62*a+0.38*b);\n}\nfloat ggxNDF(float ndh,float alpha){\nfloat a2=alpha*alpha;\nfloat denom=ndh*ndh*(a2-1.0)+1.0;\nreturn a2/max(PI*denom*denom,1e-4);\n}\nvec4 sampleTriplanar(sampler2D tex,vec3 objPos,vec3 objNrm){\nvec3 w=pow(abs(objNrm),vec3(4.0));\nw /= max(w.x+w.y+w.z,1e-4);\nreturn texture2D(tex,fract(objPos.zy*0.62+0.5))*w.x+texture2D(tex,fract(objPos.xz*0.62+0.5))*w.y+texture2D(tex,fract(objPos.xy*0.62+0.5))*w.z;\n}\nvec3 envCol(vec3 rd){\nvec3 env=mix(mix(vec3(0.0014,0.0018,0.003),vec3(0.011,0.014,0.022),clamp(rd.y*0.5+0.5,0.0,1.0)),mix(vec3(0.56,0.53,0.47),vec3(0.92,0.90,0.85),clamp(rd.y*0.5+0.5,0.0,1.0)),u_ivory);\nfloat sb=smoothstep(0.76,0.95,rd.y)*smoothstep(0.46,0.08,abs(rd.x-0.12))*smoothstep(0.42,0.08,abs(rd.z+0.14));\nenv += vec3(3.40,3.22,2.94)*sb*mix(1.0,0.72,u_ivory);\nenv += vec3(2.60,1.98,1.18)*smoothstep(0.84,0.985,dot(rd,normalize(vec3(-0.80,0.32,-0.44))))*1.05;\nenv += vec3(0.44,1.68,1.62)*smoothstep(0.84,0.985,dot(rd,normalize(vec3(0.84,0.20,-0.42))))*0.88;\nenv += vec3(2.15,1.84,1.32)*smoothstep(0.86,0.985,dot(rd,normalize(vec3(0.18,0.54,-0.82))))*0.92;\nreturn env+mix(vec3(0.24,0.34,0.44),vec3(0.2,0.18,0.15),u_ivory)*exp(-abs(rd.y+0.04)*24.0)*0.22;\n}\nvec3 acesToneMap(vec3 x){\nreturn clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);\n}\nvec3 shadeWishMat(vec3 pos,vec3 n,vec3 rd,float matId,vec3 keyDir,vec3 backDir,bool isPhysicsRight){\nvec3 v=-rd;\nfloat ao=calcAO(pos,n);\nfloat sh=calcSoftShadow(pos+n*0.014,keyDir);\nfloat ndv=max(dot(n,v),0.001);\nfloat ndl=max(dot(n,keyDir),0.0);\nvec3 h=normalize(keyDir+v);\nfloat ndh=max(dot(n,h),0.0);\nif (u_has_user_tex>0.5&&matId<1.9){\nvec3 oP=toObj(pos),oN=normalize(toObj(pos+n*0.02)-oP);\nvec4 aR=sampleTriplanar(u_tex_albedo,oP,oN),nT=sampleTriplanar(u_tex_nrm_thk,oP,oN);\nvec3 baseLin=pow(clamp(aR.rgb,0.005,0.92),vec3(2.2));\nif (!isPhysicsRight) return baseLin*(0.18*ao+0.80*ndl*sh);\nfloat rough=clamp(aR.a,0.08,0.65);\nvec3 tang=normalize(cross(abs(n.y)<0.92?vec3(0.0,1.0,0.0):vec3(1.0,0.0,0.0),n));\nvec3 tsN=normalize(nT.rgb*2.0-1.0);\nvec3 nP=normalize(n+(tang*tsN.x+cross(n,tang)*tsN.y)*0.55);\nfloat ndvP=max(dot(nP,v),0.001),ndlP=max(dot(nP,keyDir),0.0),fres=0.048+0.952*pow(1.0-ndvP,5.0);\nvec3 trans=exp(-max(vec3(0.45),(vec3(1.0)-baseLin)*3.8+0.55)*(0.24+thk(pos-nP*0.03,normalize(backDir+nP*0.25))*(0.65+clamp(nT.a,0.06,0.96)*0.85)));\nvec3 body=baseLin*(0.22*ao+0.88*max(0.0,(dot(nP,keyDir)+0.38)/1.38)*sh)+(baseLin*0.72+vec3(0.08,0.16,0.12))*trans*(0.22+0.85*pow(clamp(dot(v,-backDir+nP*0.42),0.0,1.0),2.3));\nreturn body*(1.0-fres*0.48)+envCol(reflect(rd,nP))*(0.08+0.70*fres)*(1.0-rough*0.55)+vec3(1.0,0.96,0.88)*(ggxNDF(max(dot(nP,normalize(keyDir+v)),0.0),rough*rough)*fres*ndlP*0.36);\n}\nif (!isPhysicsRight){\nfloat sp=pow(ndh,18.0)*0.08;\nvec3 matte=matId>1.8&&matId<2.2?vec3(0.09,0.09,0.095):vec3(0.055,0.064,0.068);\nreturn matte*(0.14*ao+0.84*ndl*sh)+vec3(sp);\n}\nvec3 envRefl=envCol(reflect(rd,n));\nif (matId>1.8&&matId<2.2){\nvec3 f0G=mix(vec3(0.92,0.76,0.48),vec3(0.76,0.52,0.30),u_ivory);\nvec3 frG=f0G+(vec3(1.0)-f0G)*pow(1.0-ndv,5.0);\nreturn envRefl*frG*(0.48+0.52*ao)+frG*(ggxNDF(ndh,0.08)*ndl*0.42);\n}\nif (matId<1.8){\nfloat vein=jadeVein3D(toObj(pos)*1.75),fres=0.055+0.945*pow(1.0-ndv,5.0);\nvec3 sig=mix(vec3(6.2,1.95,2.85),vec3(4.2,1.35,2.15),vein);\nfloat wrap=max(0.0,(dot(n,keyDir)+0.36)/1.36);\nvec3 body=mix(vec3(0.002,0.018,0.015),vec3(0.009,0.044,0.034),vein)*(0.20*ao+0.85*wrap*sh)\n+ (matId>1.25?vec3(0.68,0.62,0.32):vec3(0.08,0.38,0.28))*exp(-sig*(0.20+thk(pos-n*0.025,rd)*1.45))*(0.30+0.62*wrap)*ao\n+ vec3(0.46,0.64,0.40)*exp(-sig*(0.26+thk(pos-n*0.025,normalize(backDir+n*0.28))*1.85))*(0.22+1.15*pow(clamp(dot(v,-backDir+n*0.42),0.0,1.0),2.8));\nreturn body*(1.0-fres*0.58)+envRefl*(0.07+0.88*fres)+vec3(1.0,0.96,0.88)*((ggxNDF(ndh,0.042)*0.56+ggxNDF(ndh,0.18)*0.18)*fres*ndl)+vec3(0.32,0.68,0.54)*pow(1.0-ndv,3.6)*0.28;\n}\nif (matId<3.5){\nfloat fres=0.055+0.945*pow(1.0-ndv,4.8);\nvec3 r1=refract(rd,n,0.685),r3=refract(rd,n,0.633),r5=refract(rd,n,0.582);\nvec3 refr=vec3(envCol(r1).r*1.45+envCol(reflect(r1,-n)).r*0.72,envCol(r3).g*1.25+envCol(reflect(r3,-n)).g*0.55,envCol(r5).b*1.50+envCol(reflect(r5,-n)).b*0.80);\nvec3 absorb=exp(-mix(vec3(0.42,0.24,0.16),vec3(1.85,0.72,0.42),u_ivory)*(0.28+thk(pos-n*0.02,rd)*1.15));\nvec3 fire=mix(vec3(0.28,0.68,0.78),vec3(0.92,0.72,0.38),smoothstep(-0.4,0.5,n.x))*pow(1.0-ndv,2.8)*mix(0.48,0.22,u_ivory);\nreturn refr*absorb*mix(1.0-fres*0.52,0.56,u_ivory)+envRefl*mix(0.06+0.92*fres,0.08+0.44*fres,u_ivory)+vec3(1.0,0.97,0.90)*(ggxNDF(ndh,0.036)*(0.24+fres)*ndl*0.52)+fire;\n}\nfloat fresW=0.14+0.86*pow(1.0-ndv,4.2);\nfloat specW=ggxNDF(ndh,0.048)*(0.34+0.66*fresW)*ndl*0.54;\nfloat crest=clamp(pos.y*4.8+0.48,0.0,1.0);\nvec3 waveBase=mix(vec3(0.003,0.007,0.012),vec3(0.022,0.14,0.13),crest);\nvec3 film=mix(vec3(0.24,0.68,0.62),vec3(0.88,0.72,0.42),smoothstep(0.15,0.85,ndv))*pow(1.0-ndv,2.6)*(0.22+0.26*crest);\nreturn waveBase*(0.18*ao+0.55*ndl*sh)+envRefl*(0.22+0.92*fresW)+vec3(0.96,0.86,0.64)*specW+film;\n}\nvec3 shadeRefl(vec3 n,vec3 rd,float m,vec3 kd){\nfloat ndv=max(dot(n,-rd),0.001),fr=0.06+0.94*pow(1.0-ndv,4.5);\nvec3 er=envCol(reflect(rd,n));\nvec3 bc=m>1.8&&m<2.2?vec3(0.88,0.72,0.44):(m<1.8?vec3(0.08,0.30,0.22):(m<3.5?vec3(0.45,0.40,0.32):vec3(0.05,0.18,0.17)));\nreturn bc*(0.35+0.65*max(dot(n,kd),0.0))+er*(0.18+0.68*fr);\n}\nvoid main(){\nvec2 frag=gl_FragCoord.xy;\nvec2 p=(frag-0.5*u_res)/min(u_res.x,u_res.y);\nbool isPhysicsRight=v_uv.x>=u_split;\nfloat aspect=u_res.x/max(u_res.y,1.0);\nfloat camDist=aspect<1.0?4.86:3.92;\nvec3 ro=vec3(0.0,0.56,camDist);\nvec3 target=vec3(0.0,-0.14,0.0);\nvec3 fwd=normalize(target-ro);\nvec3 right=normalize(cross(fwd,vec3(0.0,1.0,0.0)));\nvec3 up=cross(right,fwd);\nvec3 rd=normalize(fwd*1.88+right*p.x+up*p.y);\nvec3 keyDir=normalize(vec3(-0.50+u_light.x*0.58,0.80+u_light.y*0.24,0.58));\nvec3 backDir=normalize(vec3(0.54-u_light.x*0.36,0.34,-0.78));\nfloat rad2=dot(p,p);\nvec3 bgObs=mix(vec3(0.0020,0.0024,0.0038),vec3(0.011,0.013,0.020),exp(-rad2*1.48));\nvec3 bgIvo=mix(vec3(0.84,0.81,0.75),vec3(0.935,0.918,0.885),exp(-rad2*1.35));\nvec3 col=mix(bgObs,bgIvo,u_ivory);\nif (isPhysicsRight&&u_ivory<0.5){\nfloat beam=exp(-pow(p.x-u_light.x*0.22,2.0)*2.8)*exp(-max(0.0,0.45-p.y)*1.8);\ncol += vec3(0.044,0.038,0.028)*beam;\n}\nfloat bSph=dot(ro,rd);\nfloat cSph=dot(ro,ro)-2.78;\nfloat hSph=bSph*bSph-cSph;\nfloat t=0.0,hitMat=0.0,minD=10.0;\nbool hit=false;\nif (hSph>0.0){\nfloat sq=sqrt(hSph);\nt=max(0.0,-bSph-sq);\nfloat tEnd=-bSph+sq;\nfor (int i=0;i<48;i++){\nvec2 res=mapScene(ro+rd*t);\nminD=min(minD,res.x);\nif (res.x<0.0018){hit=true;hitMat=res.y;break;}\nt += res.x*0.88;\nif (t>tEnd) break;\n}\n} else{\nvec3 closest=ro-rd*bSph;\nminD=max(0.08,length(closest)-1.12);\n}\nfloat floorY=-1.14;\nfloat tFloor=(floorY-ro.y)/rd.y;\nbool hitFloor=tFloor>0.0&&tFloor<16.0&&(!hit||tFloor<t);\nif (hitFloor){\nvec3 fp=ro+rd*tFloor;\nfloat distFade=exp(-dot(fp.xz,fp.xz)*0.17);\nfloat sh=calcSoftShadow(fp+vec3(0.0,0.012,0.0),keyDir);\nvec3 fBase=mix(vec3(0.0040,0.0046,0.0072),vec3(0.82,0.79,0.73),u_ivory)*(0.40+0.60*sh);\nif (isPhysicsRight&&dot(fp.xz,fp.xz)<4.4){\nvec3 rRo=fp+vec3(0.0,0.014,0.0);\nvec3 rRd=normalize(reflect(rd,vec3(0.0,1.0,0.0)));\nfloat rb=dot(rRo,rRd);\nfloat rc=dot(rRo,rRo)-2.78;\nfloat rh=rb*rb-rc;\nvec3 reflCol=vec3(0.0);\nif (rh>0.0){\nfloat rsq=sqrt(rh);\nfloat rt=max(0.0,-rb-rsq);\nfloat rtEnd=min(5.0,-rb+rsq);\nfor (int j=0;j<22;j++){\nvec2 rr=mapScene(rRo+rRd*rt);\nif (rr.x<0.005){\nvec3 rPos=rRo+rRd*rt;\nreflCol=shadeRefl(calcNormal(rPos),rRd,rr.y,keyDir)*exp(-rt*0.36);\nbreak;\n}\nrt += rr.x*0.94;\nif (rt>rtEnd) break;\n}\n}\nfloat fFres=0.18+0.62*pow(1.0-max(dot(-rd,vec3(0.0,1.0,0.0)),0.0),4.0);\nfBase += reflCol*fFres*mix(0.60,0.25,u_ivory);\nfloat r2=dot(fp.xz-vec2(0.12,-0.05),fp.xz-vec2(0.12,-0.05));\nfloat rip=0.5+0.5*sin(8.8*fp.x+u_time*1.35)*cos(8.8*fp.z-u_time*1.05);\nfloat caustic=exp(-r2*1.75)*(0.28+0.72*rip);\nvec3 cTint=u_mode<0.5?vec3(0.12,0.42,0.32):(u_mode<1.5?vec3(0.68,0.58,0.38):vec3(0.18,0.46,0.44));\nfBase += cTint*caustic*mix(0.28,0.13,u_ivory);\n}\nfloat ring1=smoothstep(0.009,0.0,abs(length(fp.xz)-1.24))*0.16;\nfloat ring2=smoothstep(0.006,0.0,abs(length(fp.xz)-1.62))*0.07;\nfBase += mix(vec3(0.88,0.74,0.48),vec3(0.36,0.28,0.22),u_ivory)*(ring1+ring2);\ncol=mix(col,fBase,distFade);\n}\nif (hit&&!hitFloor){\nvec3 pos=ro+rd*t;\ncol=shadeWishMat(pos,calcNormal(pos),rd,hitMat,keyDir,backDir,isPhysicsRight);\n} else if (isPhysicsRight&&u_ivory<0.5){\nfloat halo=exp(-minD*7.5)*0.22;\nvec3 hTint=u_mode<0.5?vec3(0.16,0.42,0.34):(u_mode<1.5?vec3(0.68,0.56,0.36):vec3(0.18,0.48,0.46));\ncol += hTint*halo*(1.0+0.45*abs(u_impulse));\n}\nfloat pxDist=abs(v_uv.x-u_split)*u_res.x;\nif (pxDist<16.0) col += mix(vec3(0.88,0.74,0.48),vec3(0.72,0.24,0.16),u_ivory)*exp(-pxDist*0.26)*0.07;\ncol *= clamp(1.0-0.17*rad2,0.77,1.0);\ncol=pow(acesToneMap(col),vec3(1.0/2.2));\nfloat dither=fract(sin(dot(frag,vec2(12.9898,78.233)))*43758.5453)-0.5;\ncol += dither/255.0;\ngl_FragColor=vec4(clamp(col,0.0,1.0),1.0);\n}";
function compileShader(gl, type, src) {
var sh = gl.createShader(type);
gl.shaderSource(sh, src);
gl.compileShader(sh);
if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
gl.deleteShader(sh);
return null;
}
return sh;
}
function makeDummyTex(gl, rgba) {
var tex = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, tex);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(rgba));
return tex;
}
function uploadTexCanvas(gl, tex, srcCanvas) {
gl.bindTexture(gl.TEXTURE_2D, tex);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcCanvas);
}
function createOptics3DEngine(canvas) {
var gl = null;
var engineKind = "raytrace3d";
var adaptiveDpr = 1.0;
var hasUserTex = 0.0;
var texAlbedo = null;
var texNrmThk = null;
try {
gl = canvas.getContext("webgl2", { antialias: true, alpha: false, preserveDrawingBuffer: true })
|| canvas.getContext("webgl", { antialias: true, alpha: false, preserveDrawingBuffer: true });
} catch (e) {
gl = null;
}
var prog = null;
var loc = null;
if (gl) {
var vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
var fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
if (vs && fs) {
prog = gl.createProgram();
gl.attachShader(prog, vs);
gl.attachShader(prog, fs);
gl.linkProgram(prog);
if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
var buf = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, buf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
var aPos = gl.getAttribLocation(prog, "a_pos");
gl.enableVertexAttribArray(aPos);
gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
texAlbedo = makeDummyTex(gl, [128, 128, 128, 96]);
texNrmThk = makeDummyTex(gl, [128, 128, 255, 160]);
loc = {
res: gl.getUniformLocation(prog, "u_res"),
time: gl.getUniformLocation(prog, "u_time"),
split: gl.getUniformLocation(prog, "u_split"),
orbit: gl.getUniformLocation(prog, "u_orbit"),
light: gl.getUniformLocation(prog, "u_light"),
mode: gl.getUniformLocation(prog, "u_mode"),
ivory: gl.getUniformLocation(prog, "u_ivory"),
impulse: gl.getUniformLocation(prog, "u_impulse"),
hasUserTex: gl.getUniformLocation(prog, "u_has_user_tex"),
texAlbedo: gl.getUniformLocation(prog, "u_tex_albedo"),
texNrmThk: gl.getUniformLocation(prog, "u_tex_nrm_thk")
};
engineKind = (typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext) ? "webgl2" : "webgl1";
} else {
gl = null;
}
} else {
gl = null;
}
}
document.documentElement.setAttribute("data-3d-engine", engineKind);
document.documentElement.setAttribute("data-3d-user-tex", "false");
function renderFallback2D(st) {
var ctx = canvas.getContext("2d");
if (!ctx) return;
ctx.fillStyle = st.ivory ? "#EFEAE0" : "#08090D";
ctx.fillRect(0, 0, canvas.width, canvas.height);
}
var frameCount = 0;
return {
kind: engineKind,
setUserTextures: function (albedoCanvas, nrmThkCanvas) {
if (gl && texAlbedo && texNrmThk && albedoCanvas && nrmThkCanvas) {
uploadTexCanvas(gl, texAlbedo, albedoCanvas);
uploadTexCanvas(gl, texNrmThk, nrmThkCanvas);
hasUserTex = 1.0;
document.documentElement.setAttribute("data-3d-user-tex", "true");
return true;
}
return false;
},
clearUserTextures: function () {
hasUserTex = 0.0;
document.documentElement.setAttribute("data-3d-user-tex", "false");
},
hasUserTexture: function () { return hasUserTex > 0.5; },
render: function (st) {
var rect = canvas.getBoundingClientRect();
var maxDpr = Math.min(window.devicePixelRatio || 1, 1.75);
var w = Math.max(320, Math.round(rect.width * adaptiveDpr));
var h = Math.max(220, Math.round(rect.height * adaptiveDpr));
if (canvas.width !== w || canvas.height !== h) {
canvas.width = w;
canvas.height = h;
}
if (gl && prog && loc) {
var t0 = performance.now();
gl.viewport(0, 0, w, h);
gl.useProgram(prog);
gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_2D, texAlbedo);
gl.uniform1i(loc.texAlbedo, 0);
gl.activeTexture(gl.TEXTURE1);
gl.bindTexture(gl.TEXTURE_2D, texNrmThk);
gl.uniform1i(loc.texNrmThk, 1);
gl.uniform2f(loc.res, w, h);
gl.uniform1f(loc.time, st.timeSec);
gl.uniform1f(loc.split, st.split);
gl.uniform2f(loc.orbit, st.orbitX, st.orbitY);
gl.uniform2f(loc.light, st.lightX, st.lightY);
gl.uniform1f(loc.mode, st.mode);
gl.uniform1f(loc.ivory, st.ivory ? 1.0 : 0.0);
gl.uniform1f(loc.impulse, st.impulse || 0.0);
gl.uniform1f(loc.hasUserTex, hasUserTex);
gl.drawArrays(gl.TRIANGLES, 0, 6);
var dtMs = performance.now() - t0;
frameCount += 1;
if (frameCount > 3 && dtMs > 46 && adaptiveDpr > 0.68) {
adaptiveDpr = Math.max(0.68, adaptiveDpr - 0.12);
} else if (frameCount > 3 && dtMs < 15 && adaptiveDpr < maxDpr) {
adaptiveDpr = Math.min(maxDpr, adaptiveDpr + 0.08);
}
} else {
renderFallback2D(st);
}
}
};
}
window.__WISH_CREATE_3D__ = createOptics3DEngine;
})();

