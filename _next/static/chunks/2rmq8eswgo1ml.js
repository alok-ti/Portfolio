(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,98792,a=>{var b=a.i(43476),c=a.i(71645);let d=`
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
  // Un-premultiply to recover the vibrant hue, then composite over pure
  // white with a density boost — lush and saturated, never muddy/greyish.
  vec3 vibrantColor = clamp(c.rgb / max(c.a, 0.0001), 0.0, 1.0);
  float density = clamp(c.a * 1.6, 0.0, 0.92);
  gl_FragColor = vec4(mix(vec3(1.0), vibrantColor, density), 1.0);
}
`;function o(a,b,c){let d=a.createShader(b);return d?(a.shaderSource(d,c),a.compileShader(d),a.getShaderParameter(d,a.COMPILE_STATUS))?d:(a.deleteShader(d),null):null}function p(a,b,c){let d=o(a,a.VERTEX_SHADER,b),e=o(a,a.FRAGMENT_SHADER,c);if(!d||!e)return null;let f=a.createProgram();if(!f)return null;if(a.attachShader(f,d),a.attachShader(f,e),a.linkProgram(f),!a.getProgramParameter(f,a.LINK_STATUS))return a.deleteProgram(f),null;let g={},h=a.getProgramParameter(f,a.ACTIVE_UNIFORMS);for(let b=0;b<h;b+=1){let c=a.getActiveUniform(f,b);c&&(g[c.name]=a.getUniformLocation(f,c.name))}return{program:f,uniforms:g}}function q(a,b){let c=a.drawingBufferWidth/Math.max(a.drawingBufferHeight,1);return c>=1?{width:Math.round(b*c),height:b}:{width:b,height:Math.round(b/c)}}let r=[[.024,.714,.831],[.145,.388,.922],[.31,.275,.898],[.486,.227,.929],[.753,.149,.827],[.925,.286,.6],[.984,.447,.522],[.976,.451,.086],[.961,.62,.043],[.518,.8,.086],[.063,.725,.506],[.078,.722,.651]];a.s(["default",0,function(){let a=(0,c.useRef)(null);return(0,c.useEffect)(()=>{let b=a.current;if(!b||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;let c=function(a){let b,c,o,r,s,t={alpha:!0,depth:!1,stencil:!1,antialias:!1,preserveDrawingBuffer:!1,premultipliedAlpha:!0},u=a.getContext("webgl2",t),v=null!==u,w=u??a.getContext("webgl",t);if(!w)return null;let x=null;if(v)w.getExtension("EXT_color_buffer_float"),w.getExtension("EXT_float_blend"),x=w.HALF_FLOAT;else{let a=w.getExtension("OES_texture_half_float");w.getExtension("OES_texture_half_float_linear"),w.getExtension("EXT_color_buffer_half_float"),x=a?a.HALF_FLOAT_OES:null}let y=v?w.RGBA16F:w.RGBA,z=w.RGBA;function A(a,b,c){if(null===c)return!1;let d=w.createTexture();if(!d)return!1;w.bindTexture(w.TEXTURE_2D,d),w.texParameteri(w.TEXTURE_2D,w.TEXTURE_MIN_FILTER,w.NEAREST),w.texParameteri(w.TEXTURE_2D,w.TEXTURE_MAG_FILTER,w.NEAREST),w.texParameteri(w.TEXTURE_2D,w.TEXTURE_WRAP_S,w.CLAMP_TO_EDGE),w.texParameteri(w.TEXTURE_2D,w.TEXTURE_WRAP_T,w.CLAMP_TO_EDGE),w.texImage2D(w.TEXTURE_2D,0,a,4,4,0,b,c,null);let e=w.createFramebuffer();if(!e)return!1;w.bindFramebuffer(w.FRAMEBUFFER,e),w.framebufferTexture2D(w.FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_2D,d,0);let f=w.checkFramebufferStatus(w.FRAMEBUFFER)===w.FRAMEBUFFER_COMPLETE;return w.bindFramebuffer(w.FRAMEBUFFER,null),w.deleteFramebuffer(e),w.deleteTexture(d),f}let B=y,C=x;if(!A(B,z,C)&&(B=z,C=w.UNSIGNED_BYTE,!A(B,z,C)))return null;let D=p(w,d,e),E=p(w,d,f),F=p(w,d,g),G=p(w,d,h),H=p(w,d,i),I=p(w,d,j),J=p(w,d,k),K=p(w,d,l),L=p(w,d,m),M=p(w,d,n);if([D,E,F,G,H,I,J,K,L,M].some(a=>null===a))return null;let N=w.createBuffer();if(!N)return null;w.bindBuffer(w.ARRAY_BUFFER,N),w.bufferData(w.ARRAY_BUFFER,new Float32Array([-1,-1,-1,1,1,1,1,-1]),w.STATIC_DRAW);let O=w.createBuffer();if(!O)return null;function P(a,b,c){let d=w.createTexture();w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,d),w.texParameteri(w.TEXTURE_2D,w.TEXTURE_MIN_FILTER,c),w.texParameteri(w.TEXTURE_2D,w.TEXTURE_MAG_FILTER,c),w.texParameteri(w.TEXTURE_2D,w.TEXTURE_WRAP_S,w.CLAMP_TO_EDGE),w.texParameteri(w.TEXTURE_2D,w.TEXTURE_WRAP_T,w.CLAMP_TO_EDGE),w.texImage2D(w.TEXTURE_2D,0,B,a,b,0,z,C,null);let e=w.createFramebuffer();return w.bindFramebuffer(w.FRAMEBUFFER,e),w.framebufferTexture2D(w.FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_2D,d,0),w.viewport(0,0,a,b),w.clearColor(0,0,0,0),w.clear(w.COLOR_BUFFER_BIT),{texture:d,framebuffer:e,width:a,height:b,texelSizeX:1/a,texelSizeY:1/b}}function Q(a,b,c){let d=P(a,b,c),e=P(a,b,c);return{get read(){return d},get write(){return e},swap(){let a=d;d=e,e=a}}}function R(a){a?(w.viewport(0,0,a.width,a.height),w.bindFramebuffer(w.FRAMEBUFFER,a.framebuffer)):(w.viewport(0,0,w.drawingBufferWidth,w.drawingBufferHeight),w.bindFramebuffer(w.FRAMEBUFFER,null)),w.drawElements(w.TRIANGLES,6,w.UNSIGNED_SHORT,0)}function S(){let a=q(w,160),d=q(w,720),e=w.LINEAR;b=Q(d.width,d.height,e),c=Q(a.width,a.height,e),o=P(a.width,a.height,w.NEAREST),r=P(a.width,a.height,w.NEAREST),s=Q(a.width,a.height,w.NEAREST)}function T(a){w.useProgram(a.program),w.uniform2f(a.uniforms.texelSize??null,1/w.drawingBufferWidth,1/w.drawingBufferHeight)}w.bindBuffer(w.ELEMENT_ARRAY_BUFFER,O),w.bufferData(w.ELEMENT_ARRAY_BUFFER,new Uint16Array([0,1,2,0,2,3]),w.STATIC_DRAW),w.vertexAttribPointer(0,2,w.FLOAT,!1,0,0),w.enableVertexAttribArray(0),S();let U=0;return{splat:function(d,e,f,g,h,i,j=1){T(F),w.uniform1i(F.uniforms.uTarget??null,0),w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,c.read.texture),w.uniform1f(F.uniforms.aspectRatio??null,a.width/Math.max(a.height,1)),w.uniform2f(F.uniforms.point??null,d,e),w.uniform4f(F.uniforms.color??null,f,g,0,0),w.uniform1f(F.uniforms.radius??null,72e-5*j),R(c.write),c.swap(),w.uniform4f(F.uniforms.color??null,h[0]*i,h[1]*i,h[2]*i,i),w.uniform1f(F.uniforms.radius??null,.00198*j),w.bindTexture(w.TEXTURE_2D,b.read.texture),R(b.write),b.swap()},setTurbulence:function(a){U=Math.max(0,Math.min(a,1.2))},step:function(a){w.disable(w.BLEND),T(I),w.uniform2f(I.uniforms.texelSize??null,c.read.texelSizeX,c.read.texelSizeY),w.uniform1i(I.uniforms.uVelocity??null,0),w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,c.read.texture),R(r),T(J),w.uniform2f(J.uniforms.texelSize??null,c.read.texelSizeX,c.read.texelSizeY),w.uniform1i(J.uniforms.uVelocity??null,0),w.uniform1i(J.uniforms.uCurl??null,1),w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,c.read.texture),w.activeTexture(w.TEXTURE1),w.bindTexture(w.TEXTURE_2D,r.texture),w.uniform1f(J.uniforms.curl??null,28*(1+U)),w.uniform1f(J.uniforms.dt??null,a),R(c.write),c.swap(),T(H),w.uniform2f(H.uniforms.texelSize??null,c.read.texelSizeX,c.read.texelSizeY),w.uniform1i(H.uniforms.uVelocity??null,0),w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,c.read.texture),R(o),T(E),w.uniform1i(E.uniforms.uTexture??null,0),w.uniform1f(E.uniforms.value??null,.8),w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,s.read.texture),R(s.write),s.swap(),T(K),w.uniform2f(K.uniforms.texelSize??null,c.read.texelSizeX,c.read.texelSizeY),w.uniform1i(K.uniforms.uDivergence??null,0),w.uniform1i(K.uniforms.uPressure??null,1),w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,o.texture);for(let a=0;a<18;a+=1)w.activeTexture(w.TEXTURE1),w.bindTexture(w.TEXTURE_2D,s.read.texture),R(s.write),s.swap();T(L),w.uniform2f(L.uniforms.texelSize??null,c.read.texelSizeX,c.read.texelSizeY),w.uniform1i(L.uniforms.uPressure??null,0),w.uniform1i(L.uniforms.uVelocity??null,1),w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,s.read.texture),w.activeTexture(w.TEXTURE1),w.bindTexture(w.TEXTURE_2D,c.read.texture),R(c.write),c.swap(),T(G),w.uniform2f(G.uniforms.texelSize??null,c.read.texelSizeX,c.read.texelSizeY),w.uniform1i(G.uniforms.uVelocity??null,0),w.uniform1i(G.uniforms.uSource??null,1),w.uniform1f(G.uniforms.dt??null,a),w.uniform1f(G.uniforms.dissipation??null,.35),w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,c.read.texture),w.activeTexture(w.TEXTURE1),w.bindTexture(w.TEXTURE_2D,c.read.texture),R(c.write),c.swap(),w.uniform1f(G.uniforms.dissipation??null,.95),w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,c.read.texture),w.activeTexture(w.TEXTURE1),w.bindTexture(w.TEXTURE_2D,b.read.texture),R(b.write),b.swap()},render:function(){w.disable(w.BLEND),w.viewport(0,0,w.drawingBufferWidth,w.drawingBufferHeight),w.bindFramebuffer(w.FRAMEBUFFER,null),w.clearColor(0,0,0,0),w.clear(w.COLOR_BUFFER_BIT),T(M),w.uniform1i(M.uniforms.uTexture??null,0),w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,b.read.texture),R(null)},resize:function(){a.width=Math.floor(a.clientWidth*Math.min(window.devicePixelRatio||1,2)),a.height=Math.floor(a.clientHeight*Math.min(window.devicePixelRatio||1,2)),S()},dispose:function(){w.getExtension("WEBGL_lose_context")?.loseContext()}}}(b)??function(a){let b=a.getContext("2d");if(!b)return null;let c=[];function d(){a.width=Math.floor(a.clientWidth*Math.min(window.devicePixelRatio||1,2)),a.height=Math.floor(a.clientHeight*Math.min(window.devicePixelRatio||1,2)),b.fillStyle="#ffffff",b.fillRect(0,0,a.width,a.height)}return d(),{splat(b,d,e,f,g,h,i=1){c.length>=48&&c.shift(),c.push({x:b*a.width,y:(1-d)*a.height,vx:e*a.width*.02,vy:-f*a.height*.02,radius:.06*Math.min(a.width,a.height)*i,color:g,alpha:.9*h})},setTurbulence(){},step(a){for(let b of c)b.x+=b.vx*a,b.y+=b.vy*a,b.vx*=.985,b.vy*=.985,b.radius*=1+.25*a,b.alpha*=Math.exp(-.95*a);for(;c.length>0&&(c[0]?.alpha??0)<.01;)c.shift()},render(){for(let d of(b.globalCompositeOperation="source-over",b.fillStyle="rgba(255, 255, 255, 0.12)",b.fillRect(0,0,a.width,a.height),c)){let a=b.createRadialGradient(d.x,d.y,0,d.x,d.y,d.radius),[c,e,f]=d.color,g=`${Math.round(255*c)}, ${Math.round(255*e)}, ${Math.round(255*f)}`;a.addColorStop(0,`rgba(${g}, ${d.alpha})`),a.addColorStop(1,`rgba(${g}, 0)`),b.fillStyle=a,b.fillRect(d.x-d.radius,d.y-d.radius,2*d.radius,2*d.radius)}},resize:d,dispose(){c.length=0}}}(b);if(!c)return;let o=Math.min(window.devicePixelRatio||1,2);b.width=Math.floor(b.clientWidth*o),b.height=Math.floor(b.clientHeight*o),c.resize();let s=0,t=0,u=a=>{let b=((Math.floor(s)+a)%r.length+r.length)%r.length;return r[b]??[.024,.714,.831]},v=.5,w=.5,x=!1,y=(a,b)=>{let d=a/Math.max(window.innerWidth,1),e=1-b/Math.max(window.innerHeight,1),f=d-v,g=e-w,h=Math.hypot(f,g);if(v=d,w=e,!x){x=!0;return}h<8e-4||(s+=.55+6*h+(Math.atan2(g,f)+Math.PI)*.25,t=.82*t+.18*h,((a,b,d,e,f)=>{let g=Math.min(5*f,1.2),h=.003+.1*f,i=Math.hypot(d,e)||1,j=-e/i,k=d/i,l=1+.9*g,m=Math.min(.3+1.8*f,.52);for(let f=0;f<3;f+=1){let g=0===f?0:1===f?1:6,i=(f-1)*h;c.splat(a+j*i,b+k*i,d*(1+.12*f),e*(1+.12*f),u(g),m*(0===f?1:.62),l)}c.setTurbulence(g)})(d,e,5200*f,5200*g,h))},z=(a,b)=>{let d=a/Math.max(window.innerWidth,1),e=1-b/Math.max(window.innerHeight,1);s+=3.5;for(let a=0;a<6;a+=1){let b=a/6*Math.PI*2;c.splat(d,e,460*Math.cos(b),460*Math.sin(b),u(2*a),.5,2.4)}c.splat(d,e,0,0,u(0),.55,3),c.setTurbulence(1.1)},A=a=>y(a.clientX,a.clientY),B=a=>{let b=a.touches[0];b&&y(b.clientX,b.clientY)},C=a=>z(a.clientX,a.clientY),D=a=>{let b=a.touches[0];b&&z(b.clientX,b.clientY)};window.addEventListener("mousemove",A,{passive:!0}),window.addEventListener("touchmove",B,{passive:!0}),window.addEventListener("mousedown",C,{passive:!0}),window.addEventListener("touchstart",D,{passive:!0});let E=performance.now(),F=0,G=performance.now(),H=!0,I=a=>{if(!H)return;let b=Math.min((a-G)/1e3,1/30);G=a,(a=>{let b=(a-E)/1e3;if(b>=2.2)return;let d=2.2*b,e=1-b/2.2,f=.5+.19*Math.sin(1.3*d)*e,g=.52+.15*Math.sin(2*d+1.2)*e,h=320*Math.cos(1.3*d)*e,i=250*Math.cos(2*d+1.2)*e;s+=.9;for(let a=0;a<3;a+=1)c.splat(f+(a-1)*.008,g+(a-1)*.006,h*(1+.14*a),i*(1+.14*a),u(2*a),.19*e+.07,1.7)})(a),s+=.35*b,t*=.97,c.setTurbulence(Math.min(5*t,1.1)),c.step(b),c.render(),F=requestAnimationFrame(I)};F=requestAnimationFrame(I);let J=()=>{document.hidden?(H=!1,cancelAnimationFrame(F)):H||(H=!0,G=performance.now(),F=requestAnimationFrame(I))};document.addEventListener("visibilitychange",J);let K=()=>c.resize();return window.addEventListener("resize",K),()=>{H=!1,cancelAnimationFrame(F),window.removeEventListener("mousemove",A),window.removeEventListener("touchmove",B),window.removeEventListener("mousedown",C),window.removeEventListener("touchstart",D),window.removeEventListener("resize",K),document.removeEventListener("visibilitychange",J),c.dispose()}},[]),(0,b.jsx)("canvas",{ref:a,"aria-hidden":"true",className:"pointer-events-none fixed inset-0 z-0",style:{width:"100vw",height:"100dvh"}})}],98792)},64978,a=>{var b=a.i(71645),c=a.i(21476);a.s(["f",0,function(a=!0){let d=(0,b.useContext)(c.f);if(null===d)return[!0,null];let{isPresent:e,onExitComplete:f,register:g}=d,h=(0,b.useId)();(0,b.useEffect)(()=>{if(a)return g(h)},[a]);let i=(0,b.useCallback)(()=>a&&f&&f(h),[h,f,a]);return!e&&f?[!1,i]:[!0]}])},31178,a=>{let b=(0,a.i(71645).createContext)({});a.s(["f",0,b])},21476,a=>{let b=(0,a.i(71645).createContext)(null);a.s(["f",0,b])},4035,a=>{let b=(0,a.i(71645).createContext)({});a.s(["f",0,b])},63187,a=>{let b;var c=a.i(41327);let d=()=>{b=void 0},e={pointerdown:a=>{b=(0,c.f)(a)?a:void 0},pointerup:d,pointercancel:d},f=a=>{for(let b in e)window[a](b,e[b],!0)};a.s(["V",0,function(){return"u"<typeof window?d:(f("addEventListener"),()=>{f("removeEventListener"),d()})},"j",()=>b])},16896,35043,a=>{let b="data-framer-appear-id";a.s(["f",0,b],35043),a.s(["f",0,function(a){return a.props[b]}],16896)},84015,a=>{a.i(65566);var b=a.i(72590),c=a.i(19928);let d=/^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;a.s(["f",0,function a(e,f,g=1){let[h,i]=function(a){let b=d.exec(a);if(!b)return[,];let[,c,e,f]=b;return[`--${c??e}`,f]}(e);if(!h)return;let j=window.getComputedStyle(f).getPropertyValue(h);if(j){let a=j.trim();return(0,b.f)(a)?parseFloat(a):a}return(0,c.u)(i)?a(i,f,g+1):i}])},13337,41327,a=>{let b=a=>"mouse"===a.pointerType?"number"!=typeof a.button||a.button<=0:!1!==a.isPrimary;function c(a){return{point:{x:a.pageX,y:a.pageY}}}a.s(["f",0,b],41327),a.s(["X",0,a=>d=>b(d)&&a(d,c(d)),"j",0,c],13337)},60140,a=>{let b=(0,a.i(51571).f)(queueMicrotask,!1).schedule;a.s(["f",0,b])},33180,a=>{a.s(["f",0,{current:void 0}])},24463,a=>{a.i(19928),a.s(["f",0,{}])},42098,a=>{a.s(["f",0,class{constructor(a){this.isMounted=!1,this.node=a}update(){}}])},89026,a=>{var b=a.i(42824);a.s(["f",0,function(a){return(0,b.f)(a)&&"ownerSVGElement"in a}])},86427,a=>{let b;var c=a.i(70596),d=a.i(96173),e=a.i(87022);class f{constructor(a,b={}){this.canTrackVelocity=null,this.hasAnimated=!1,this.setCurrent(a),this.owner=b.owner}setCurrent(a){this.current=a,this.updatedAt=d.f.now(),null===this.canTrackVelocity&&void 0!==a&&(this.canTrackVelocity=!isNaN(parseFloat(this.current)))}setPrevFrameValue(a=this.current){this.prevFrameValue=a,this.prevUpdatedAt=this.updatedAt}onChange(a){return this.on("change",a)}on(a,b){var d;return"change"===a?(this.addChangeSubscriber(b),()=>this.removeChangeSubscriber(b)):((d=this.events||(this.events={}))[a]||(d[a]=new c.f)).add(b)}addChangeSubscriber(a){var b;let d=this.events;if(d?.change||this.changeSubscriber){let d=(b=this.events||(this.events={})).change||(b.change=new c.f);this.changeSubscriber&&(d.add(this.changeSubscriber),this.changeSubscriber=void 0),d.add(a)}else this.changeSubscriber=a}removeChangeSubscriber(a){this.changeSubscriber===a?this.changeSubscriber=void 0:this.events?.change?.remove(a),this.stopIfUnobserved()}stopIfUnobserved(){e.y.read(()=>{this.changeSubscriber||this.events?.change?.getSize()||this.stop()})}clearListeners(){for(let a in this.changeSubscriber=void 0,this.events)this.events[a].clear()}attach(a,b){this.passiveEffect=a,this.stopPassiveEffect=b}set(a){this.passiveEffect?this.passiveEffect(a,this.boundUpdateAndNotify||(this.boundUpdateAndNotify=a=>this.updateAndNotify(a))):this.updateAndNotify(a)}setWithVelocity(a,b,c){this.set(b),this.prev=void 0,this.prevFrameValue=a,this.prevUpdatedAt=this.updatedAt-c}jump(a,b=!0){b&&(this.updatedAt=d.f.now(),this.stop()),this.updateAndNotify(a),this.prev=a,this.prevUpdatedAt=this.prevFrameValue=void 0,this.stopPassiveEffect?.()}dirty(){let{current:a,changeSubscriber:b}=this;b?b(a):this.events?.change?.notify(a)}addDependent(a){(this.dependents||(this.dependents=new Set)).add(a)}removeDependent(a){this.dependents?.delete(a)}updateAndNotify(a){let b=d.f.now(),c=this.prev=this.current;if(this.updatedAt!==b&&(this.prevFrameValue=c,this.prevUpdatedAt=this.updatedAt),this.current=a,this.updatedAt=b,null===this.canTrackVelocity&&void 0!==a&&(this.canTrackVelocity=!isNaN(parseFloat(a))),a!==c&&(this.dirty(),this.dependents))for(let a of this.dependents)a.dirty()}get(){b?.push(this);let a=this.animation?.liveValue?.();return void 0===a?this.current:a}getCurrent(){return this.current}getPrevious(){return this.prev}getVelocity(){let a,b=d.f.now();if(!this.canTrackVelocity||void 0===this.prevFrameValue||b-this.updatedAt>30)return 0;let c=Math.min(this.updatedAt-this.prevUpdatedAt,30),{current:e,prevFrameValue:f}=this;return a="number"==typeof e&&"number"==typeof f?e-f:parseFloat(e)-parseFloat(f),c?1e3/c*a:0}start(a){return new Promise(b=>this.run(a,b))}run(a,b){let c;this.stop(),this.hasAnimated=!0;let d=!1;c=a(()=>{d=!0,this.events?.animationComplete?.notify(),this.animation===c&&(this.animation=void 0),b?.()}),d||(this.animation=c),this.events?.animationStart?.notify()}stop(){this.animation&&(this.animation.stop(),this.events?.animationCancel?.notify()),this.animation=void 0}isAnimating(){return!!this.animation}destroy(){this.dependents?.clear(),this.events?.destroy?.notify(),this.clearListeners(),this.stop(),this.stopPassiveEffect?.()}}a.s(["f",0,function(a,b){return new f(a,b)}],86427)},33871,a=>{var b=a.i(83411);a.s(["f",0,function(a){return(0,b.f)(a)?a.get():a}])},80538,39676,a=>{var b=a.i(46791),c=a.i(83411);a.s(["f",0,function(a,d){let e=a.getValue("willChange");if((0,c.f)(e)&&e.add)return e.add(d);if(!e&&b.f.WillChange){let c=new b.f.WillChange("auto");a.addValue("willChange",c),c.add(d)}}],80538);let d={x:!1,y:!1};a.s(["E",0,function(){return d.x||d.y},"x",0,d],39676)},42824,a=>{a.s(["f",0,a=>"object"==typeof a&&null!==a])}]);})()