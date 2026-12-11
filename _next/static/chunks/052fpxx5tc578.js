(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,(()=>{"use strict";return[98792,a=>{var b=a.i(43476),c=a.i(71645);let d=`
precision highp float;
attribute vec2 aPosition;
varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform vec2 texelSize;
void main () {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`,e=`
precision mediump float;
precision mediump sampler2D;
varying highp vec2 vUv;
uniform sampler2D uTexture;
void main () {
  gl_FragColor = texture2D(uTexture, vUv);
}
`,f=`
precision mediump float;
precision mediump sampler2D;
varying highp vec2 vUv;
uniform sampler2D uTexture;
uniform float value;
void main () {
  gl_FragColor = value * texture2D(uTexture, vUv);
}
`,g=`
precision highp float;
precision highp sampler2D;
varying vec2 vUv;
uniform sampler2D uTarget;
uniform float aspectRatio;
uniform vec4 color;
uniform vec2 point;
uniform float radius;
void main () {
  vec2 p = vUv - point.xy;
  p.x *= aspectRatio;
  vec4 splat = exp(-dot(p, p) / radius) * color;
  vec4 base = texture2D(uTarget, vUv);
  gl_FragColor = base + splat;
}
`,h=`
precision highp float;
precision highp sampler2D;
varying vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 texelSize;
uniform float dt;
uniform float dissipation;
void main () {
  vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
  vec4 result = texture2D(uSource, coord);
  float decay = exp(-dissipation * dt);
  gl_FragColor = result * decay;
}
`,i=`
precision mediump float;
precision mediump sampler2D;
varying highp vec2 vUv;
varying highp vec2 vL;
varying highp vec2 vR;
varying highp vec2 vT;
varying highp vec2 vB;
uniform sampler2D uVelocity;
void main () {
  float L = texture2D(uVelocity, vL).x;
  float R = texture2D(uVelocity, vR).x;
  float T = texture2D(uVelocity, vT).y;
  float B = texture2D(uVelocity, vB).y;
  vec2 C = texture2D(uVelocity, vUv).xy;
  if (vL.x < 0.0) { L = -C.x; }
  if (vR.x > 1.0) { R = -C.x; }
  if (vT.y > 1.0) { T = -C.y; }
  if (vB.y < 0.0) { B = -C.y; }
  float div = 0.5 * (R - L + T - B);
  gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
}
`,j=`
precision mediump float;
precision mediump sampler2D;
varying highp vec2 vUv;
varying highp vec2 vL;
varying highp vec2 vR;
varying highp vec2 vT;
varying highp vec2 vB;
uniform sampler2D uVelocity;
void main () {
  float L = texture2D(uVelocity, vL).y;
  float R = texture2D(uVelocity, vR).y;
  float T = texture2D(uVelocity, vT).x;
  float B = texture2D(uVelocity, vB).x;
  float vorticity = R - L - T + B;
  gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
}
`,k=`
precision highp float;
precision highp sampler2D;
varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float curl;
uniform float dt;
void main () {
  float L = texture2D(uCurl, vL).x;
  float R = texture2D(uCurl, vR).x;
  float T = texture2D(uCurl, vT).x;
  float B = texture2D(uCurl, vB).x;
  float C = texture2D(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curl * C;
  force.y *= -1.0;
  vec2 velocity = texture2D(uVelocity, vUv).xy;
  velocity += force * dt;
  velocity = clamp(velocity, -1000.0, 1000.0);
  gl_FragColor = vec4(velocity, 0.0, 1.0);
}
`,l=`
precision mediump float;
precision mediump sampler2D;
varying highp vec2 vUv;
varying highp vec2 vL;
varying highp vec2 vR;
varying highp vec2 vT;
varying highp vec2 vB;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
void main () {
  float L = texture2D(uPressure, vL).x;
  float R = texture2D(uPressure, vR).x;
  float T = texture2D(uPressure, vT).x;
  float B = texture2D(uPressure, vB).x;
  float divergence = texture2D(uDivergence, vUv).x;
  float pressure = (L + R + B + T - divergence) * 0.25;
  gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
}
`,m=`
precision mediump float;
precision mediump sampler2D;
varying highp vec2 vUv;
varying highp vec2 vL;
varying highp vec2 vR;
varying highp vec2 vT;
varying highp vec2 vB;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
void main () {
  float L = texture2D(uPressure, vL).x;
  float R = texture2D(uPressure, vR).x;
  float T = texture2D(uPressure, vT).x;
  float B = texture2D(uPressure, vB).x;
  vec2 velocity = texture2D(uVelocity, vUv).xy;
  velocity -= vec2(R - L, T - B);
  gl_FragColor = vec4(velocity, 0.0, 1.0);
}
`,n=`
precision highp float;
precision highp sampler2D;
varying vec2 vUv;
uniform sampler2D uTexture;
void main () {
  vec4 c = texture2D(uTexture, vUv);
  float a = min(c.a, 1.0);
  // Dye is stored premultiplied — clamp rgb to keep the canvas composite
  // clean over the pure white page (no dark fringes, no muddy blends).
  gl_FragColor = vec4(min(c.rgb, vec3(a)), a);
}
`;function o(a,b,c){let d=a.createShader(b);return d?(a.shaderSource(d,c),a.compileShader(d),a.getShaderParameter(d,a.COMPILE_STATUS))?d:(a.deleteShader(d),null):null}function p(a,b,c){let d=o(a,a.VERTEX_SHADER,b),e=o(a,a.FRAGMENT_SHADER,c);if(!d||!e)return null;let f=a.createProgram();if(!f)return null;if(a.attachShader(f,d),a.attachShader(f,e),a.linkProgram(f),!a.getProgramParameter(f,a.LINK_STATUS))return a.deleteProgram(f),null;let g={},h=a.getProgramParameter(f,a.ACTIVE_UNIFORMS);for(let b=0;b<h;b+=1){let c=a.getActiveUniform(f,b);c&&(g[c.name]=a.getUniformLocation(f,c.name))}return{program:f,uniforms:g}}function q(a,b){let c=a.drawingBufferWidth/Math.max(a.drawingBufferHeight,1);return c>=1?{width:Math.round(b*c),height:b}:{width:b,height:Math.round(b/c)}}let r=[[.13,.83,.93],[.23,.51,.96],[.65,.55,.98],[.96,.45,.71],[.98,.45,.45],[.2,.83,.6]];a.s(["default",0,function(){let a=(0,c.useRef)(null);return(0,c.useEffect)(()=>{let b=a.current;if(!b||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;let c=function(a){let b,c,o,r,s,t={alpha:!0,depth:!1,stencil:!1,antialias:!1,preserveDrawingBuffer:!1,premultipliedAlpha:!0},u=a.getContext("webgl2",t),v=null!==u,w=u??a.getContext("webgl",t);if(!w)return null;let x=null;if(v)w.getExtension("EXT_color_buffer_float"),w.getExtension("EXT_float_blend"),x=w.HALF_FLOAT;else{let a=w.getExtension("OES_texture_half_float");w.getExtension("OES_texture_half_float_linear"),w.getExtension("EXT_color_buffer_half_float"),x=a?a.HALF_FLOAT_OES:null}let y=v?w.RGBA16F:w.RGBA,z=w.RGBA;function A(a,b,c){if(null===c)return!1;let d=w.createTexture();if(!d)return!1;w.bindTexture(w.TEXTURE_2D,d),w.texParameteri(w.TEXTURE_2D,w.TEXTURE_MIN_FILTER,w.NEAREST),w.texParameteri(w.TEXTURE_2D,w.TEXTURE_MAG_FILTER,w.NEAREST),w.texParameteri(w.TEXTURE_2D,w.TEXTURE_WRAP_S,w.CLAMP_TO_EDGE),w.texParameteri(w.TEXTURE_2D,w.TEXTURE_WRAP_T,w.CLAMP_TO_EDGE),w.texImage2D(w.TEXTURE_2D,0,a,4,4,0,b,c,null);let e=w.createFramebuffer();if(!e)return!1;w.bindFramebuffer(w.FRAMEBUFFER,e),w.framebufferTexture2D(w.FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_2D,d,0);let f=w.checkFramebufferStatus(w.FRAMEBUFFER)===w.FRAMEBUFFER_COMPLETE;return w.bindFramebuffer(w.FRAMEBUFFER,null),w.deleteFramebuffer(e),w.deleteTexture(d),f}let B=y,C=x;if(!A(B,z,C)&&(B=z,C=w.UNSIGNED_BYTE,!A(B,z,C)))return null;let D=p(w,d,e),E=p(w,d,f),F=p(w,d,g),G=p(w,d,h),H=p(w,d,i),I=p(w,d,j),J=p(w,d,k),K=p(w,d,l),L=p(w,d,m),M=p(w,d,n);if([D,E,F,G,H,I,J,K,L,M].some(a=>null===a))return null;let N=w.createBuffer();if(!N)return null;w.bindBuffer(w.ARRAY_BUFFER,N),w.bufferData(w.ARRAY_BUFFER,new Float32Array([-1,-1,-1,1,1,1,1,-1]),w.STATIC_DRAW);let O=w.createBuffer();if(!O)return null;function P(a,b,c){let d=w.createTexture();w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,d),w.texParameteri(w.TEXTURE_2D,w.TEXTURE_MIN_FILTER,c),w.texParameteri(w.TEXTURE_2D,w.TEXTURE_MAG_FILTER,c),w.texParameteri(w.TEXTURE_2D,w.TEXTURE_WRAP_S,w.CLAMP_TO_EDGE),w.texParameteri(w.TEXTURE_2D,w.TEXTURE_WRAP_T,w.CLAMP_TO_EDGE),w.texImage2D(w.TEXTURE_2D,0,B,a,b,0,z,C,null);let e=w.createFramebuffer();return w.bindFramebuffer(w.FRAMEBUFFER,e),w.framebufferTexture2D(w.FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_2D,d,0),w.viewport(0,0,a,b),w.clearColor(0,0,0,0),w.clear(w.COLOR_BUFFER_BIT),{texture:d,framebuffer:e,width:a,height:b,texelSizeX:1/a,texelSizeY:1/b}}function Q(a,b,c){let d=P(a,b,c),e=P(a,b,c);return{get read(){return d},get write(){return e},swap(){let a=d;d=e,e=a}}}function R(a){a?(w.viewport(0,0,a.width,a.height),w.bindFramebuffer(w.FRAMEBUFFER,a.framebuffer)):(w.viewport(0,0,w.drawingBufferWidth,w.drawingBufferHeight),w.bindFramebuffer(w.FRAMEBUFFER,null)),w.drawElements(w.TRIANGLES,6,w.UNSIGNED_SHORT,0)}function S(){let a=q(w,160),d=q(w,720),e=w.LINEAR;b=Q(d.width,d.height,e),c=Q(a.width,a.height,e),o=P(a.width,a.height,w.NEAREST),r=P(a.width,a.height,w.NEAREST),s=Q(a.width,a.height,w.NEAREST)}function T(a){w.useProgram(a.program),w.uniform2f(a.uniforms.texelSize??null,1/w.drawingBufferWidth,1/w.drawingBufferHeight)}return w.bindBuffer(w.ELEMENT_ARRAY_BUFFER,O),w.bufferData(w.ELEMENT_ARRAY_BUFFER,new Uint16Array([0,1,2,0,2,3]),w.STATIC_DRAW),w.vertexAttribPointer(0,2,w.FLOAT,!1,0,0),w.enableVertexAttribArray(0),S(),{splat:function(d,e,f,g,h,i){T(F),w.uniform1i(F.uniforms.uTarget??null,0),w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,c.read.texture),w.uniform1f(F.uniforms.aspectRatio??null,a.width/Math.max(a.height,1)),w.uniform2f(F.uniforms.point??null,d,e),w.uniform4f(F.uniforms.color??null,f,g,0,0),w.uniform1f(F.uniforms.radius??null,4e-4),R(c.write),c.swap(),w.uniform4f(F.uniforms.color??null,h[0]*i,h[1]*i,h[2]*i,i),w.uniform1f(F.uniforms.radius??null,.0011),w.bindTexture(w.TEXTURE_2D,b.read.texture),R(b.write),b.swap()},step:function(a){w.disable(w.BLEND),T(I),w.uniform2f(I.uniforms.texelSize??null,c.read.texelSizeX,c.read.texelSizeY),w.uniform1i(I.uniforms.uVelocity??null,0),w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,c.read.texture),R(r),T(J),w.uniform2f(J.uniforms.texelSize??null,c.read.texelSizeX,c.read.texelSizeY),w.uniform1i(J.uniforms.uVelocity??null,0),w.uniform1i(J.uniforms.uCurl??null,1),w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,c.read.texture),w.activeTexture(w.TEXTURE1),w.bindTexture(w.TEXTURE_2D,r.texture),w.uniform1f(J.uniforms.curl??null,26),w.uniform1f(J.uniforms.dt??null,a),R(c.write),c.swap(),T(H),w.uniform2f(H.uniforms.texelSize??null,c.read.texelSizeX,c.read.texelSizeY),w.uniform1i(H.uniforms.uVelocity??null,0),w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,c.read.texture),R(o),T(E),w.uniform1i(E.uniforms.uTexture??null,0),w.uniform1f(E.uniforms.value??null,.8),w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,s.read.texture),R(s.write),s.swap(),T(K),w.uniform2f(K.uniforms.texelSize??null,c.read.texelSizeX,c.read.texelSizeY),w.uniform1i(K.uniforms.uDivergence??null,0),w.uniform1i(K.uniforms.uPressure??null,1),w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,o.texture);for(let a=0;a<18;a+=1)w.activeTexture(w.TEXTURE1),w.bindTexture(w.TEXTURE_2D,s.read.texture),R(s.write),s.swap();T(L),w.uniform2f(L.uniforms.texelSize??null,c.read.texelSizeX,c.read.texelSizeY),w.uniform1i(L.uniforms.uPressure??null,0),w.uniform1i(L.uniforms.uVelocity??null,1),w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,s.read.texture),w.activeTexture(w.TEXTURE1),w.bindTexture(w.TEXTURE_2D,c.read.texture),R(c.write),c.swap(),T(G),w.uniform2f(G.uniforms.texelSize??null,c.read.texelSizeX,c.read.texelSizeY),w.uniform1i(G.uniforms.uVelocity??null,0),w.uniform1i(G.uniforms.uSource??null,1),w.uniform1f(G.uniforms.dt??null,a),w.uniform1f(G.uniforms.dissipation??null,.35),w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,c.read.texture),w.activeTexture(w.TEXTURE1),w.bindTexture(w.TEXTURE_2D,c.read.texture),R(c.write),c.swap(),w.uniform1f(G.uniforms.dissipation??null,1.8),w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,c.read.texture),w.activeTexture(w.TEXTURE1),w.bindTexture(w.TEXTURE_2D,b.read.texture),R(b.write),b.swap()},render:function(){w.disable(w.BLEND),w.viewport(0,0,w.drawingBufferWidth,w.drawingBufferHeight),w.bindFramebuffer(w.FRAMEBUFFER,null),w.clearColor(0,0,0,0),w.clear(w.COLOR_BUFFER_BIT),T(M),w.uniform1i(M.uniforms.uTexture??null,0),w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,b.read.texture),R(null)},resize:function(){a.width=Math.floor(a.clientWidth*Math.min(window.devicePixelRatio||1,2)),a.height=Math.floor(a.clientHeight*Math.min(window.devicePixelRatio||1,2)),S()},dispose:function(){w.getExtension("WEBGL_lose_context")?.loseContext()}}}(b)??function(a){let b=a.getContext("2d");if(!b)return null;let c=[];function d(){a.width=Math.floor(a.clientWidth*Math.min(window.devicePixelRatio||1,2)),a.height=Math.floor(a.clientHeight*Math.min(window.devicePixelRatio||1,2)),b.fillStyle="#ffffff",b.fillRect(0,0,a.width,a.height)}return d(),{splat(b,d,e,f,g,h){c.length>=48&&c.shift(),c.push({x:b*a.width,y:(1-d)*a.height,vx:e*a.width*.02,vy:-f*a.height*.02,radius:.06*Math.min(a.width,a.height),color:g,alpha:.8*h})},step(a){for(let b of c)b.x+=b.vx*a,b.y+=b.vy*a,b.vx*=.985,b.vy*=.985,b.radius*=1+.25*a,b.alpha*=Math.exp(-1.8*a);for(;c.length>0&&(c[0]?.alpha??0)<.01;)c.shift()},render(){for(let d of(b.globalCompositeOperation="source-over",b.fillStyle="rgba(255, 255, 255, 0.12)",b.fillRect(0,0,a.width,a.height),c)){let a=b.createRadialGradient(d.x,d.y,0,d.x,d.y,d.radius),[c,e,f]=d.color,g=`${Math.round(255*c)}, ${Math.round(255*e)}, ${Math.round(255*f)}`;a.addColorStop(0,`rgba(${g}, ${d.alpha})`),a.addColorStop(1,`rgba(${g}, 0)`),b.fillStyle=a,b.fillRect(d.x-d.radius,d.y-d.radius,2*d.radius,2*d.radius)}},resize:d,dispose(){c.length=0}}}(b);if(!c)return;let o=Math.min(window.devicePixelRatio||1,2);b.width=Math.floor(b.clientWidth*o),b.height=Math.floor(b.clientHeight*o),c.resize();let s=0,t=()=>(s=(s+1)%r.length,r[s]??[.13,.83,.93]),u=.5,v=.5,w=!1,x=(a,b)=>{let d=a/Math.max(window.innerWidth,1),e=1-b/Math.max(window.innerHeight,1),f=(d-u)*5200,g=(e-v)*5200,h=Math.hypot(d-u,e-v);if(u=d,v=e,!w){w=!0;return}if(h<.001)return;let i=Math.min(.16+2.2*h,.4);c.splat(d,e,f,g,t(),i)},y=a=>x(a.clientX,a.clientY),z=a=>{let b=a.touches[0];b&&x(b.clientX,b.clientY)};window.addEventListener("mousemove",y,{passive:!0}),window.addEventListener("touchmove",z,{passive:!0});let A=performance.now(),B=0,C=performance.now(),D=!0,E=a=>{if(!D)return;let b=Math.min((a-C)/1e3,1/30);C=a,(a=>{let b=(a-A)/1e3;if(b>=1.9)return;let d=2.1*b,e=1-b/1.9,f=.5+.17*Math.sin(1.35*d)*e,g=.52+.13*Math.sin(2.1*d+1.2)*e,h=260*Math.cos(1.35*d)*e,i=200*Math.cos(2.1*d+1.2)*e;c.splat(f,g,h,i,t(),.14*e+.05)})(a),c.step(b),c.render(),B=requestAnimationFrame(E)};B=requestAnimationFrame(E);let F=()=>{document.hidden?(D=!1,cancelAnimationFrame(B)):D||(D=!0,C=performance.now(),B=requestAnimationFrame(E))};document.addEventListener("visibilitychange",F);let G=()=>c.resize();return window.addEventListener("resize",G),()=>{D=!1,cancelAnimationFrame(B),window.removeEventListener("mousemove",y),window.removeEventListener("touchmove",z),window.removeEventListener("resize",G),document.removeEventListener("visibilitychange",F),c.dispose()}},[]),(0,b.jsx)("canvas",{ref:a,"aria-hidden":"true",className:"pointer-events-none fixed inset-0 z-0",style:{width:"100vw",height:"100dvh"}})}],98792)},64978,a=>{var b=a.i(71645),c=a.i(21476);a.s(["f",0,function(a=!0){let d=(0,b.useContext)(c.f);if(null===d)return[!0,null];let{isPresent:e,onExitComplete:f,register:g}=d,h=(0,b.useId)();(0,b.useEffect)(()=>{if(a)return g(h)},[a]);let i=(0,b.useCallback)(()=>a&&f&&f(h),[h,f,a]);return!e&&f?[!1,i]:[!0]}])},31178,a=>{let b=(0,a.i(71645).createContext)({});a.s(["f",0,b])},21476,a=>{let b=(0,a.i(71645).createContext)(null);a.s(["f",0,b])},4035,a=>{let b=(0,a.i(71645).createContext)({});a.s(["f",0,b])},63187,a=>{let b;var c=a.i(41327);let d=()=>{b=void 0},e={pointerdown:a=>{b=(0,c.f)(a)?a:void 0},pointerup:d,pointercancel:d},f=a=>{for(let b in e)window[a](b,e[b],!0)};a.s(["V",0,function(){return"u"<typeof window?d:(f("addEventListener"),()=>{f("removeEventListener"),d()})},"j",()=>b])},16896,35043,a=>{let b="data-framer-appear-id";a.s(["f",0,b],35043),a.s(["f",0,function(a){return a.props[b]}],16896)},84015,a=>{a.i(65566);var b=a.i(72590),c=a.i(19928);let d=/^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;a.s(["f",0,function a(e,f,g=1){let[h,i]=function(a){let b=d.exec(a);if(!b)return[,];let[,c,e,f]=b;return[`--${c??e}`,f]}(e);if(!h)return;let j=window.getComputedStyle(f).getPropertyValue(h);if(j){let a=j.trim();return(0,b.f)(a)?parseFloat(a):a}return(0,c.u)(i)?a(i,f,g+1):i}])},13337,41327,a=>{let b=a=>"mouse"===a.pointerType?"number"!=typeof a.button||a.button<=0:!1!==a.isPrimary;function c(a){return{point:{x:a.pageX,y:a.pageY}}}a.s(["f",0,b],41327),a.s(["X",0,a=>d=>b(d)&&a(d,c(d)),"j",0,c],13337)},60140,a=>{let b=(0,a.i(51571).f)(queueMicrotask,!1).schedule;a.s(["f",0,b])},33180,a=>{a.s(["f",0,{current:void 0}])},24463,a=>{a.i(19928),a.s(["f",0,{}])},42098,a=>{a.s(["f",0,class{constructor(a){this.isMounted=!1,this.node=a}update(){}}])},89026,a=>{var b=a.i(42824);a.s(["f",0,function(a){return(0,b.f)(a)&&"ownerSVGElement"in a}])},86427,a=>{let b;var c=a.i(70596),d=a.i(96173),e=a.i(87022);class f{constructor(a,b={}){this.canTrackVelocity=null,this.hasAnimated=!1,this.setCurrent(a),this.owner=b.owner}setCurrent(a){this.current=a,this.updatedAt=d.f.now(),null===this.canTrackVelocity&&void 0!==a&&(this.canTrackVelocity=!isNaN(parseFloat(this.current)))}setPrevFrameValue(a=this.current){this.prevFrameValue=a,this.prevUpdatedAt=this.updatedAt}onChange(a){return this.on("change",a)}on(a,b){var d;return"change"===a?(this.addChangeSubscriber(b),()=>this.removeChangeSubscriber(b)):((d=this.events||(this.events={}))[a]||(d[a]=new c.f)).add(b)}addChangeSubscriber(a){var b;let d=this.events;if(d?.change||this.changeSubscriber){let d=(b=this.events||(this.events={})).change||(b.change=new c.f);this.changeSubscriber&&(d.add(this.changeSubscriber),this.changeSubscriber=void 0),d.add(a)}else this.changeSubscriber=a}removeChangeSubscriber(a){this.changeSubscriber===a?this.changeSubscriber=void 0:this.events?.change?.remove(a),this.stopIfUnobserved()}stopIfUnobserved(){e.y.read(()=>{this.changeSubscriber||this.events?.change?.getSize()||this.stop()})}clearListeners(){for(let a in this.changeSubscriber=void 0,this.events)this.events[a].clear()}attach(a,b){this.passiveEffect=a,this.stopPassiveEffect=b}set(a){this.passiveEffect?this.passiveEffect(a,this.boundUpdateAndNotify||(this.boundUpdateAndNotify=a=>this.updateAndNotify(a))):this.updateAndNotify(a)}setWithVelocity(a,b,c){this.set(b),this.prev=void 0,this.prevFrameValue=a,this.prevUpdatedAt=this.updatedAt-c}jump(a,b=!0){b&&(this.updatedAt=d.f.now(),this.stop()),this.updateAndNotify(a),this.prev=a,this.prevUpdatedAt=this.prevFrameValue=void 0,this.stopPassiveEffect?.()}dirty(){let{current:a,changeSubscriber:b}=this;b?b(a):this.events?.change?.notify(a)}addDependent(a){(this.dependents||(this.dependents=new Set)).add(a)}removeDependent(a){this.dependents?.delete(a)}updateAndNotify(a){let b=d.f.now(),c=this.prev=this.current;if(this.updatedAt!==b&&(this.prevFrameValue=c,this.prevUpdatedAt=this.updatedAt),this.current=a,this.updatedAt=b,null===this.canTrackVelocity&&void 0!==a&&(this.canTrackVelocity=!isNaN(parseFloat(a))),a!==c&&(this.dirty(),this.dependents))for(let a of this.dependents)a.dirty()}get(){b?.push(this);let a=this.animation?.liveValue?.();return void 0===a?this.current:a}getCurrent(){return this.current}getPrevious(){return this.prev}getVelocity(){let a,b=d.f.now();if(!this.canTrackVelocity||void 0===this.prevFrameValue||b-this.updatedAt>30)return 0;let c=Math.min(this.updatedAt-this.prevUpdatedAt,30),{current:e,prevFrameValue:f}=this;return a="number"==typeof e&&"number"==typeof f?e-f:parseFloat(e)-parseFloat(f),c?1e3/c*a:0}start(a){return new Promise(b=>this.run(a,b))}run(a,b){let c;this.stop(),this.hasAnimated=!0;let d=!1;c=a(()=>{d=!0,this.events?.animationComplete?.notify(),this.animation===c&&(this.animation=void 0),b?.()}),d||(this.animation=c),this.events?.animationStart?.notify()}stop(){this.animation&&(this.animation.stop(),this.events?.animationCancel?.notify()),this.animation=void 0}isAnimating(){return!!this.animation}destroy(){this.dependents?.clear(),this.events?.destroy?.notify(),this.clearListeners(),this.stop(),this.stopPassiveEffect?.()}}a.s(["f",0,function(a,b){return new f(a,b)}],86427)},33871,a=>{var b=a.i(83411);a.s(["f",0,function(a){return(0,b.f)(a)?a.get():a}])},80538,39676,a=>{var b=a.i(46791),c=a.i(83411);a.s(["f",0,function(a,d){let e=a.getValue("willChange");if((0,c.f)(e)&&e.add)return e.add(d);if(!e&&b.f.WillChange){let c=new b.f.WillChange("auto");a.addValue("willChange",c),c.add(d)}}],80538);let d={x:!1,y:!1};a.s(["E",0,function(){return d.x||d.y},"x",0,d],39676)},42824,a=>{a.s(["f",0,a=>"object"==typeof a&&null!==a])},28298,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"useRouterBFCache",{enumerable:!0,get:function(){return e}});let d=a.r(71645);function e(a,b,c){let[e,f]=(0,d.useState)(()=>({tree:a,renderTree:b,stateKey:c,next:null}));if(e.tree===a)return e;let g={tree:a,renderTree:b,stateKey:c,next:null},h=1,i=e,j=g;for(;null!==i&&h<1;){if(i.stateKey===c){j.next=i.next;break}{h++;let a={tree:i.tree,renderTree:i.renderTree,stateKey:i.stateKey,next:null};j.next=a,j=a}i=i.next}return f(g),g}("function"==typeof c.default||"object"==typeof c.default&&null!==c.default)&&void 0===c.default.__esModule&&(Object.defineProperty(c.default,"__esModule",{value:!0}),Object.assign(c.default,c),b.exports=c.default)},42903,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0});var d={createClientParams:function(){return f.createRenderParamsFromClient},createClientSearchParams:function(){return g.createRenderSearchParamsFromClient}};for(var e in d)Object.defineProperty(c,e,{enumerable:!0,get:d[e]});let f=a.r(97689),g=a.r(66996);("function"==typeof c.default||"object"==typeof c.default&&null!==c.default)&&void 0===c.default.__esModule&&(Object.defineProperty(c.default,"__esModule",{value:!0}),Object.assign(c.default,c),b.exports=c.default)},47257,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"ClientPageRoot",{enumerable:!0,get:function(){return j}});let d=a.r(43476),e=a.r(8372),f=a.r(71645),g=a.r(33906),h=a.r(61994),i=a.r(42903);function j({Component:a,serverProvidedParams:b}){let c,k;if(null!==b)c=b.searchParams,k=b.params;else{let a=(0,f.use)(e.LayoutRouterContext);k=null!==a?a.parentParams:{},c=(0,g.urlSearchParamsToParsedUrlQuery)((0,f.use)(h.SearchParamsContext))}let l=(0,i.createClientSearchParams)(c),m=(0,i.createClientParams)(k);return(0,d.jsx)(a,{params:m,searchParams:l})}("function"==typeof c.default||"object"==typeof c.default&&null!==c.default)&&void 0===c.default.__esModule&&(Object.defineProperty(c.default,"__esModule",{value:!0}),Object.assign(c.default,c),b.exports=c.default)},92825,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"ClientSegmentRoot",{enumerable:!0,get:function(){return h}});let d=a.r(43476),e=a.r(8372),f=a.r(71645),g=a.r(42903);function h({Component:a,slots:b,serverProvidedParams:c}){let i;if(null!==c)i=c.params;else{let a=(0,f.use)(e.LayoutRouterContext);i=null!==a?a.parentParams:{}}let j=(0,g.createClientParams)(i);return(0,d.jsx)(a,{...b,params:j})}("function"==typeof c.default||"object"==typeof c.default&&null!==c.default)&&void 0===c.default.__esModule&&(Object.defineProperty(c.default,"__esModule",{value:!0}),Object.assign(c.default,c),b.exports=c.default)},68017,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"HTTPAccessFallbackBoundary",{enumerable:!0,get:function(){return k}});let d=a.r(90809),e=a.r(43476),f=d._(a.r(71645)),g=a.r(90373),h=a.r(54394),i=a.r(8372);class j extends f.default.Component{constructor(a){super(a),this.state={triggeredStatus:void 0,previousPathname:a.pathname}}componentDidCatch(){}static getDerivedStateFromError(a){if((0,h.isHTTPAccessFallbackError)(a))return{triggeredStatus:(0,h.getAccessFallbackHTTPStatus)(a)};throw a}static getDerivedStateFromProps(a,b){return a.pathname!==b.previousPathname&&b.triggeredStatus?{triggeredStatus:void 0,previousPathname:a.pathname}:{triggeredStatus:b.triggeredStatus,previousPathname:a.pathname}}render(){let{notFound:a,forbidden:b,unauthorized:c,children:d}=this.props,{triggeredStatus:f}=this.state,g={[h.HTTPAccessErrorStatus.NOT_FOUND]:a,[h.HTTPAccessErrorStatus.FORBIDDEN]:b,[h.HTTPAccessErrorStatus.UNAUTHORIZED]:c};if(f){let i=f===h.HTTPAccessErrorStatus.NOT_FOUND&&a,j=f===h.HTTPAccessErrorStatus.FORBIDDEN&&b,k=f===h.HTTPAccessErrorStatus.UNAUTHORIZED&&c;return i||j||k?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("meta",{name:"robots",content:"noindex"}),!1,g[f]]}):d}return d}}function k({notFound:a,forbidden:b,unauthorized:c,children:d}){let h=(0,g.useUntrackedPathname)(),l=(0,f.useContext)(i.MissingSlotContext);return a||b||c?(0,e.jsx)(j,{pathname:h,notFound:a,forbidden:b,unauthorized:c,missingSlots:l,children:d}):(0,e.jsx)(e.Fragment,{children:d})}("function"==typeof c.default||"object"==typeof c.default&&null!==c.default)&&void 0===c.default.__esModule&&(Object.defineProperty(c.default,"__esModule",{value:!0}),Object.assign(c.default,c),b.exports=c.default)},77694,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0});var d={InstantValidationBoundaryContext:function(){return f.InstantValidationBoundaryContext},PlaceValidationBoundaryBelowThisLevel:function(){return f.PlaceValidationBoundaryBelowThisLevel},RenderValidationBoundaryAtThisLevel:function(){return f.RenderValidationBoundaryAtThisLevel},SlotMarker:function(){return f.SlotMarker}};for(var e in d)Object.defineProperty(c,e,{enumerable:!0,get:d[e]});let f=a.r(22976);("function"==typeof c.default||"object"==typeof c.default&&null!==c.default)&&void 0===c.default.__esModule&&(Object.defineProperty(c.default,"__esModule",{value:!0}),Object.assign(c.default,c),b.exports=c.default)},22976,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0});var d={InstantValidationBoundaryContext:function(){return f},PlaceValidationBoundaryBelowThisLevel:function(){return g},RenderValidationBoundaryAtThisLevel:function(){return h},SlotMarker:function(){return i}};for(var e in d)Object.defineProperty(c,e,{enumerable:!0,get:d[e]});let f=null,g=null,h=null,i=null;("function"==typeof c.default||"object"==typeof c.default&&null!==c.default)&&void 0===c.default.__esModule&&(Object.defineProperty(c.default,"__esModule",{value:!0}),Object.assign(c.default,c),b.exports=c.default)},39756,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0});var d={LoadingBoundaryProvider:function(){return x},default:function(){return z}};for(var e in d)Object.defineProperty(c,e,{enumerable:!0,get:d[e]});let f=a.r(90809),g=a.r(43476),h=f._(a.r(71645)),i=a.r(8372),j=a.r(1244),k=a.r(72383),l=a.r(91915),m=a.r(58442),n=a.r(68017);a.r(77694);let o=a.r(27828),p=a.r(28298);a.r(74180);let q=a.r(61994),r=a.r(33906),s=a.r(24988);function t(a,b,c){let d=a.getClientRects();if(0===d.length)return 0;let e=1/0;for(let a=0;a<d.length;a++){let b=d[a];b.top<e&&(e=b.top)}return e>=c()&&e<=b?1:2}function u(a){let b=h.default.useRef(null);return(0,h.useLayoutEffect)(()=>{let{scrollRef:c,renderTree:d}=a,e=c.forceScroll?c.scrollRef:d.data.scrollRef;if(null===e||!e.current)return;let f=null,g=c.hashFragment;if(g){if(null===(f="top"===g?document.body:document.getElementById(g)??document.getElementsByName(g)[0]??null)){e.current=!1,c.onlyHashChange=!1,c.hashFragment=null;return}}else f=b.current;if(null===f)return;let h=!1;(0,l.disableSmoothScrollDuringRouteTransition)(()=>{let a=document.documentElement,b=null,c=null,d=null,i=()=>{var c;let e,f;return null===d&&(c=b,d=!Number.isFinite(f=Number.parseFloat(e=getComputedStyle(a).scrollPaddingTop))||f<0?0:e.endsWith("px")?f:e.endsWith("%")?f/100*c:0),d};(g||(b=a.clientHeight,0!==(c=t(f,b,i))))&&((h=!0,e.current=!1,g)?f.scrollIntoView():1!==c&&(a.scrollTop=0,2===t(f,b,i)&&f.scrollIntoView()))},{dontForceLayout:!0,onlyHashChange:c.onlyHashChange}),h&&(c.onlyHashChange=!1,c.hashFragment=null)},void 0),(0,g.jsx)(h.Fragment,{ref:b,children:a.children})}function v({children:a,renderTree:b}){let c=(0,h.useContext)(i.GlobalLayoutRouterContext);if(!c)throw Error("invariant global layout router not mounted");return(0,g.jsx)(u,{scrollRef:c.scrollRef,renderTree:b,children:a})}function w({tree:a,segmentPath:b,debugNameContext:c,renderTree:d,params:e,url:f,isActive:k}){let l,m=(0,h.useContext)(i.GlobalLayoutRouterContext);if((0,h.useContext)(q.NavigationPromisesContext),!m)throw Error("invariant global layout router not mounted");let n=null!==d.data.prefetchRsc?d.data.prefetchRsc:d.data.rsc,o=(0,h.useDeferredValue)(d.data.rsc,n);if((0,s.isDeferredRsc)(o)){let a=(0,h.use)(o);null===a&&(0,h.use)(j.unresolvedThenable),l=a}else null===o&&(0,h.use)(j.unresolvedThenable),l=o;let p=l;return(0,g.jsx)(i.LayoutRouterContext.Provider,{value:{parentTree:a,parentRenderTree:d,parentSegmentPath:b,parentParams:e,parentLoadingData:null,debugNameContext:c,url:f,isActive:k},children:p})}function x({loading:a,children:b}){let c=(0,h.use)(i.LayoutRouterContext);return null===c?b:(0,g.jsx)(i.LayoutRouterContext.Provider,{value:{parentTree:c.parentTree,parentRenderTree:c.parentRenderTree,parentSegmentPath:c.parentSegmentPath,parentParams:c.parentParams,parentLoadingData:a,debugNameContext:c.debugNameContext,url:c.url,isActive:c.isActive},children:b})}function y({name:a,loading:b,children:c}){if(null!==b){let d=b[0],e=b[1],f=b[2];return(0,g.jsx)(h.Suspense,{name:a,fallback:(0,g.jsxs)(g.Fragment,{children:[e,f,d]}),children:c})}return(0,g.jsx)(g.Fragment,{children:c})}function z({parallelRouterKey:a,error:b,errorStyles:c,errorScripts:d,templateStyles:e,templateScripts:f,template:l,notFound:q,forbidden:s,unauthorized:t,segmentViewBoundaries:u}){let x=(0,h.useContext)(i.LayoutRouterContext);if(!x)throw Error("invariant expected layout router to be mounted");let{parentTree:A,parentRenderTree:B,parentSegmentPath:C,parentParams:D,parentLoadingData:E,url:F,isActive:G,debugNameContext:H}=x,I=A[0],J=null===C?[a]:C.concat([I,a]),K=A[1][a],L=B.slots?.get(a);(void 0===K||void 0===L)&&(0,h.use)(j.unresolvedThenable);let M=K[0],N=(0,o.createSegmentKey)(M),O=(0,p.useRouterBFCache)(K,L,N),P=[];do{let a=O.tree,h=O.renderTree,j=O.stateKey,o=a[0],p=D;if(Array.isArray(o)){let a=o[0],b=o[1],c=o[2],d=(0,r.getParamValueFromCacheKey)(b,c);null!==d&&(p={...D,[a]:d})}let u=function(a){if("/"===a)return"/";if("string"==typeof a)if("(__SLOT__)"===a)return;else return a+"/";return a[1]+"/"}(o),x=u??H,z=void 0===u?void 0:H,A=(0,g.jsxs)(v,{renderTree:h,children:[(0,g.jsx)(k.ErrorBoundary,{errorComponent:b,errorStyles:c,errorScripts:d,children:(0,g.jsx)(y,{name:z,loading:E,children:(0,g.jsx)(n.HTTPAccessFallbackBoundary,{notFound:q,forbidden:s,unauthorized:t,children:(0,g.jsxs)(m.RedirectBoundary,{children:[(0,g.jsx)(w,{url:F,tree:a,params:p,renderTree:h,segmentPath:J,debugNameContext:x,isActive:G&&j===N}),null]})})})}),null]}),B=(0,g.jsxs)(i.TemplateContext.Provider,{value:A,children:[e,f,l]},j);P.push(B),O=O.next}while(null!==O)return P}("function"==typeof c.default||"object"==typeof c.default&&null!==c.default)&&void 0===c.default.__esModule&&(Object.defineProperty(c.default,"__esModule",{value:!0}),Object.assign(c.default,c),b.exports=c.default)},37457,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"default",{enumerable:!0,get:function(){return h}});let d=a.r(90809),e=a.r(43476),f=d._(a.r(71645)),g=a.r(8372);function h(){let a=(0,f.useContext)(g.TemplateContext);return(0,e.jsx)(e.Fragment,{children:a})}("function"==typeof c.default||"object"==typeof c.default&&null!==c.default)&&void 0===c.default.__esModule&&(Object.defineProperty(c.default,"__esModule",{value:!0}),Object.assign(c.default,c),b.exports=c.default)},97689,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"createRenderParamsFromClient",{enumerable:!0,get:function(){return d}});let d=a.r(6831).createRenderParamsFromClient;("function"==typeof c.default||"object"==typeof c.default&&null!==c.default)&&void 0===c.default.__esModule&&(Object.defineProperty(c.default,"__esModule",{value:!0}),Object.assign(c.default,c),b.exports=c.default)},6831,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"createRenderParamsFromClient",{enumerable:!0,get:function(){return e}});let d=new WeakMap;function e(a){let b=d.get(a);if(b)return b;let c=Promise.resolve(a);return c.status="fulfilled",c.value=a,d.set(a,c),c}("function"==typeof c.default||"object"==typeof c.default&&null!==c.default)&&void 0===c.default.__esModule&&(Object.defineProperty(c.default,"__esModule",{value:!0}),Object.assign(c.default,c),b.exports=c.default)},66996,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"createRenderSearchParamsFromClient",{enumerable:!0,get:function(){return d}});let d=a.r(93504).createRenderSearchParamsFromClient;("function"==typeof c.default||"object"==typeof c.default&&null!==c.default)&&void 0===c.default.__esModule&&(Object.defineProperty(c.default,"__esModule",{value:!0}),Object.assign(c.default,c),b.exports=c.default)},93504,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"createRenderSearchParamsFromClient",{enumerable:!0,get:function(){return e}});let d=new WeakMap;function e(a){let b=d.get(a);if(b)return b;let c=Promise.resolve(a);return c.status="fulfilled",c.value=a,d.set(a,c),c}("function"==typeof c.default||"object"==typeof c.default&&null!==c.default)&&void 0===c.default.__esModule&&(Object.defineProperty(c.default,"__esModule",{value:!0}),Object.assign(c.default,c),b.exports=c.default)},27201,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"IconMark",{enumerable:!0,get:function(){return e}});let d=a.r(43476),e=()=>"u">typeof window?null:(0,d.jsx)("meta",{name:"«nxt-icon»"})},91915,(a,b,c)=>{function d(a,b={}){if(b.onlyHashChange)return void a();let c=document.documentElement;if("smooth"!==c.dataset.scrollBehavior)return void a();let e=c.style.scrollBehavior;c.style.scrollBehavior="auto",b.dontForceLayout||c.getClientRects(),a(),c.style.scrollBehavior=e}Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"disableSmoothScrollDuringRouteTransition",{enumerable:!0,get:function(){return d}})}]})(),67761,a=>{a.v(b=>Promise.all(["static/chunks/2i5u2s0pf2vfg.js"].map(b=>a.l(b))).then(()=>b(93413)))},97219,a=>{a.v(b=>Promise.all(["static/chunks/0xr5amrc41vwq.js","static/chunks/19ae2cskf6qhj.js"].map(b=>a.l(b))).then(()=>b(73728)))}]);