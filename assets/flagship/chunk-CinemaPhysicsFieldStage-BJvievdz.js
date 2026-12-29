import{r as u,j as X}from"./chunk-FlagshipLayout-DLZQPCWr.js";const B={liquid:{id:"jade_sanctuary",atlas:"assets/cinema/atlas_jade_sanctuary.webp",poster:"assets/cinema/poster_jade_sanctuary.webp",modeIndex:0},gemsmoke:{id:"exactsynth_wafer",atlas:"assets/cinema/atlas_exactsynth_wafer.webp",poster:"assets/cinema/poster_exactsynth_wafer.webp",modeIndex:1},prism:{id:"optics_jade_prism",atlas:"assets/cinema/atlas_optics_jade_prism.webp",poster:"assets/cinema/poster_optics_jade_prism.webp",modeIndex:2},optics:{id:"jade_cathedral",atlas:"assets/cinema/atlas_jade_cathedral.webp",poster:"assets/cinema/poster_jade_cathedral.webp",modeIndex:3}},K=`
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`,J=`
precision mediump float;
varying vec2 v_uv;
uniform sampler2D u_atlas;
uniform float u_frame;
uniform vec2 u_light;
uniform vec2 u_probe;
uniform float u_probe_active;
uniform float u_depth;
uniform float u_mode;
uniform float u_ripple;
uniform vec2 u_ripple_pos;

const float COLS = 6.0;
const float ROWS = 6.0;
const float FRAMES = 36.0;

vec2 cellUv(vec2 uv, float idx) {
  float c = mod(idx, COLS);
  float r = floor(idx / COLS);
  vec2 clamped = clamp(uv, vec2(0.004), vec2(0.996));
  return vec2((c + clamped.x) / COLS, (r + (1.0 - clamped.y)) / ROWS);
}

vec3 sampleFrame(vec2 uv, float fIdx) {
  float f0 = mod(floor(fIdx + 0.5), FRAMES);
  return texture2D(u_atlas, cellUv(uv, f0)).rgb;
}

float luma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

void main() {
  vec2 uv = v_uv;

  // Capillary surface ripple displacement on click / finish switch
  if (u_ripple > 0.004) {
    vec2 dv = uv - u_ripple_pos;
    float dist = length(dv * vec2(1.777, 1.0));
    float ring = sin(dist * 34.0 - (1.0 - u_ripple) * 14.0) * exp(-dist * 4.5) * u_ripple * 0.011;
    uv += normalize(dv + vec2(1e-4)) * ring;
  }

  // Subtle thickness-coupled spectral dispersion along oblique grazing vector
  float dispAmt = (u_depth - 1.2) * 0.00055 * (0.35 + length(u_light) * 0.65);
  vec2 dispDir = (uv - 0.5) * dispAmt;
  vec3 baseCol;
  if (dispAmt > 0.0001) {
    float rCh = sampleFrame(uv + dispDir, u_frame).r;
    float gCh = sampleFrame(uv, u_frame).g;
    float bCh = sampleFrame(uv - dispDir, u_frame).b;
    baseCol = vec3(rCh, gCh, bCh);
  } else {
    baseCol = sampleFrame(uv, u_frame);
  }

  // Real-time 4-tap micro-surface normal estimation from mastered film luminance field
  vec2 texel = vec2(1.0 / 480.0, 1.0 / 270.0);
  float lL = luma(sampleFrame(uv - vec2(texel.x, 0.0), u_frame));
  float lR = luma(sampleFrame(uv + vec2(texel.x, 0.0), u_frame));
  float lD = luma(sampleFrame(uv - vec2(0.0, texel.y), u_frame));
  float lU = luma(sampleFrame(uv + vec2(0.0, texel.y), u_frame));
  vec3 n = normalize(vec3((lL - lR) * 2.8, (lD - lU) * 2.8, 0.42));

  // Cursor-driven darkroom studio spotlight relighting
  vec2 pUv = uv * 2.0 - 1.0;
  vec3 lightVec = normalize(vec3(u_light.x * 1.15 - pUv.x * 0.55, u_light.y * 0.9 - pUv.y * 0.55, 0.72));
  vec3 viewVec = vec3(0.0, 0.0, 1.0);
  vec3 halfVec = normalize(lightVec + viewVec);

  float spotFalloff = exp(-dot(pUv - u_light * 0.82, pUv - u_light * 0.82) * 1.45);
  float lum = luma(baseCol);
  float objMask = smoothstep(0.025, 0.14, lum);

  float spec = pow(max(dot(n, halfVec), 0.0), 28.0) * spotFalloff * objMask * 0.24;
  float rimGlow = pow(1.0 - max(n.z, 0.0), 2.2) * spotFalloff * objMask * (0.12 + 0.045 * u_depth);

  vec3 col = baseCol;

  if (u_mode > 0.5 && u_mode < 1.5) {
    // Mode 1 (7nm Silicon Wafer): Live Thermal Diffusion ECO Cooling Probe
    vec2 pd = (uv - u_probe) * vec2(1.777, 1.0);
    float d2 = dot(pd, pd);
    // Ambient leakage hotspot map on silicon die before probe sweep
    float h1 = exp(-dot((uv - vec2(0.45, 0.52)) * vec2(1.6, 1.0), (uv - vec2(0.45, 0.52)) * vec2(1.6, 1.0)) * 24.0);
    float h2 = exp(-dot((uv - vec2(0.58, 0.44)) * vec2(1.6, 1.0), (uv - vec2(0.58, 0.44)) * vec2(1.6, 1.0)) * 32.0);
    float coolKernel = exp(-d2 * 14.0) * u_probe_active;
    float residualHeat = clamp((h1 + h2 * 0.85) * (1.0 - coolKernel * 0.96), 0.0, 1.0) * objMask * u_probe_active;
    float coolHalo = exp(-d2 * 22.0) * objMask * u_probe_active;
    col += vec3(0.95, 0.28, 0.10) * residualHeat * 0.32;
    col += vec3(0.22, 0.88, 0.84) * coolHalo * 0.16;
    col += vec3(0.96, 0.90, 0.78) * spec * 1.15;
  } else {
    // Optical Modes: Depth-coupled directional subsurface radiance + neutral studio specular
    vec3 sssTint = u_mode > 2.5 ? vec3(0.96, 0.86, 0.68) : vec3(0.32, 0.94, 0.80);
    col += sssTint * rimGlow + vec3(1.0, 0.97, 0.92) * spec;
  }

  // Seamless pitch-black #000000 edge vignette so film plate melts invisibly into Apple void
  float edge = smoothstep(0.98, 0.52, length(pUv * vec2(0.86, 0.96)));
  col *= mix(0.25, 1.0, edge);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;function Z({mode:G,thicknessMm:T,inView:w}){const s=B[G]||B.liquid,M=u.useRef(null),[y,A]=u.useState(!1),n=u.useRef({reel:s,modeIndex:s.modeIndex,depth:T,inView:w,framePos:5,frameVel:0,autoCruise:6,lightX:.15,lightY:.12,targetLightX:.15,targetLightY:.12,probeX:.5,probeY:.5,probeActive:0,targetProbeActive:0,ripple:0,rippleX:.5,rippleY:.5,dragging:!1,lastX:0,lastScrollY:0}),f=u.useRef(new Map),_=u.useRef(null),d=u.useRef(null);return u.useEffect(()=>{const r=n.current;r.reel=s,r.modeIndex=s.modeIndex,r.ripple=.85,r.rippleX=.5,r.rippleY=.5,r.frameVel+=8},[s]),u.useEffect(()=>{n.current.depth=T},[T]),u.useEffect(()=>{n.current.inView=w},[w]),u.useEffect(()=>{let r=!1;const e=_.current;if(!e)return;const v=f.current.get(s.atlas);if(v){d.current=v,A(!0);return}return(async()=>{try{const h=await fetch(s.atlas);if(!h.ok||r)return;const g=await h.blob();if(r)return;const i=typeof createImageBitmap=="function"?await createImageBitmap(g):await new Promise((E,L)=>{const m=new Image;m.onload=()=>E(m),m.onerror=L,m.src=URL.createObjectURL(g)});if(r||!_.current)return;const p=e.createTexture();if(!p)return;e.bindTexture(e.TEXTURE_2D,p),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,i),"close"in i&&typeof i.close=="function"&&i.close(),f.current.set(s.atlas,p),n.current.reel.atlas===s.atlas&&(d.current=p,A(!0))}catch{}})(),()=>{r=!0}},[s.atlas]),u.useEffect(()=>{const r=M.current;if(!r)return;const e=r.getContext("webgl",{alpha:!1,antialias:!1,powerPreference:"high-performance"})||r.getContext("experimental-webgl");if(!e)return;_.current=e;function v(o,a){const t=e.createShader(o);return t?(e.shaderSource(t,a),e.compileShader(t),e.getShaderParameter(t,e.COMPILE_STATUS)?t:(e.deleteShader(t),null)):null}const h=v(e.VERTEX_SHADER,K),g=v(e.FRAGMENT_SHADER,J);if(!h||!g)return;const i=e.createProgram();if(!i||(e.attachShader(i,h),e.attachShader(i,g),e.linkProgram(i),!e.getProgramParameter(i,e.LINK_STATUS)))return;e.useProgram(i);const p=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,p),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW);const E=e.getAttribLocation(i,"a_pos");e.enableVertexAttribArray(E),e.vertexAttribPointer(E,2,e.FLOAT,!1,0,0);const L=e.getUniformLocation(i,"u_atlas"),m=e.getUniformLocation(i,"u_frame"),N=e.getUniformLocation(i,"u_light"),V=e.getUniformLocation(i,"u_probe"),k=e.getUniformLocation(i,"u_probe_active"),z=e.getUniformLocation(i,"u_depth"),W=e.getUniformLocation(i,"u_mode"),H=e.getUniformLocation(i,"u_ripple"),q=e.getUniformLocation(i,"u_ripple_pos");e.uniform1i(L,0);const P=n.current.reel.atlas;(async()=>{try{const o=await fetch(P);if(!o.ok)return;const a=await o.blob(),t=typeof createImageBitmap=="function"?await createImageBitmap(a):await new Promise((l,x)=>{const R=new Image;R.onload=()=>l(R),R.onerror=x,R.src=URL.createObjectURL(a)}),c=e.createTexture();if(!c)return;e.bindTexture(e.TEXTURE_2D,c),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,t),"close"in t&&typeof t.close=="function"&&t.close(),f.current.set(P,c),n.current.reel.atlas===P&&(d.current=c,A(!0))}catch{}})();const C=()=>{const o=r.getBoundingClientRect(),a=Math.min(window.devicePixelRatio||1,1.5),t=Math.max(320,Math.min(960,Math.round(o.width*a))),c=Math.max(180,Math.min(540,Math.round(o.height*a)));(r.width!==t||r.height!==c)&&(r.width=t,r.height=c,e.viewport(0,0,t,c))};C();const I=typeof ResizeObserver<"u"?new ResizeObserver(C):null;I?.observe(r),n.current.lastScrollY=window.scrollY||0;const S=()=>{const o=window.scrollY||0,a=o-n.current.lastScrollY;n.current.lastScrollY=o,n.current.inView&&Math.abs(a)<240&&(n.current.frameVel+=a*.085)};window.addEventListener("scroll",S,{passive:!0});const D=o=>{const a=r.getBoundingClientRect(),t=n.current;t.dragging=!0,t.lastX=o.clientX,t.ripple=1,t.rippleX=(o.clientX-a.left)/Math.max(a.width,1),t.rippleY=1-(o.clientY-a.top)/Math.max(a.height,1);try{r.setPointerCapture(o.pointerId)}catch{}},F=o=>{const a=r.getBoundingClientRect(),t=(o.clientX-a.left)/Math.max(a.width,1)*2-1,c=-((o.clientY-a.top)/Math.max(a.height,1)*2-1),l=n.current;if(l.targetLightX=Math.max(-1,Math.min(1,t)),l.targetLightY=Math.max(-1,Math.min(1,c)),l.probeX=(o.clientX-a.left)/Math.max(a.width,1),l.probeY=1-(o.clientY-a.top)/Math.max(a.height,1),l.targetProbeActive=1,l.dragging){const x=o.clientX-l.lastX;l.lastX=o.clientX,l.frameVel=x*.45,l.framePos=(l.framePos+x*.055+3600)%36}},b=o=>{n.current.dragging=!1;try{r.releasePointerCapture(o.pointerId)}catch{}},Y=()=>{n.current.dragging=!1,n.current.targetProbeActive=0,n.current.targetLightX=.15,n.current.targetLightY=.12};r.addEventListener("pointerdown",D),r.addEventListener("pointermove",F),r.addEventListener("pointerup",b),r.addEventListener("pointercancel",b),r.addEventListener("pointerleave",Y);let U=0,j=performance.now();const O=o=>{U=window.requestAnimationFrame(O);const a=Math.min(.05,Math.max(.001,(o-j)/1e3));j=o;const t=n.current;if(!t.inView||document.hidden||!d.current)return;t.dragging||(t.framePos=(t.framePos+(t.autoCruise+t.frameVel)*a+3600)%36,t.frameVel*=Math.exp(-3.4*a));const c=1-Math.exp(-7.5*a);t.lightX+=(t.targetLightX-t.lightX)*c,t.lightY+=(t.targetLightY-t.lightY)*c,t.probeActive+=(t.targetProbeActive-t.probeActive)*(1-Math.exp(-5*a)),t.ripple>.002?t.ripple*=Math.exp(-2.8*a):t.ripple=0,e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,d.current),e.uniform1f(m,t.framePos),e.uniform2f(N,t.lightX,t.lightY),e.uniform2f(V,t.probeX,t.probeY),e.uniform1f(k,t.probeActive),e.uniform1f(z,t.depth),e.uniform1f(W,t.modeIndex),e.uniform1f(H,t.ripple),e.uniform2f(q,t.rippleX,t.rippleY),e.drawArrays(e.TRIANGLE_STRIP,0,4)};return U=window.requestAnimationFrame(O),()=>{window.cancelAnimationFrame(U),window.removeEventListener("scroll",S),I?.disconnect(),r.removeEventListener("pointerdown",D),r.removeEventListener("pointermove",F),r.removeEventListener("pointerup",b),r.removeEventListener("pointercancel",b),r.removeEventListener("pointerleave",Y);for(const o of f.current.values())try{e.deleteTexture(o)}catch{}f.current.clear(),_.current=null}},[]),X.jsxs("div",{className:"relative h-full w-full select-none bg-[#060709]",children:[X.jsx("img",{src:s.poster,alt:s.id,fetchPriority:"high",className:"pointer-events-none absolute inset-0 h-full w-full object-cover object-center brightness-[1.06] contrast-[1.06] saturate-[1.08] transition-opacity duration-500",style:{opacity:y?0:1}}),X.jsx("canvas",{ref:M,className:"relative z-10 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing",style:{opacity:y?1:0,transition:"opacity 420ms ease"},"aria-label":"Interactive 60 FPS Cinema Physics Field Stage"})]})}export{B as CINEMA_REEL_MAP,Z as default};
