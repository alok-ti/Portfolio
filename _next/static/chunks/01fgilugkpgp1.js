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
uniform sampler2D uTarget;
uniform float aspectRatio;
uniform vec3 color;
uniform float density;
uniform vec2 point;
uniform float radius;
void main () {
  vec2 p = vUv - point.xy;
  p.x *= aspectRatio;
  float cover = clamp(exp(-dot(p, p) / radius) * density, 0.0, 1.0);
  vec4 base = texture2D(uTarget, vUv);
  // Premultiplied source-over — pigment mixing: new paint covers old
  // paint instead of averaging into grey/brown.
  gl_FragColor = vec4(color * cover, cover) + base * (1.0 - cover);
}
`,i=`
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
`,k=`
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
`,l=`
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
`,m=`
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
`,n=`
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
`,o=`
precision highp float;
precision highp sampler2D;
varying vec2 vUv;
uniform sampler2D uTexture;
uniform vec3 uBg;
void main () {
  vec4 c = texture2D(uTexture, vUv);
  // Un-premultiply to recover the vivid hue, then push saturation up
  // before compositing over the canvas background (white in light
  // mode): high density multiplier (2.4x), max opacity 0.94 —
  // maximum colour intensity with zero washout.
  vec3 vibrantColor = clamp(c.rgb / max(c.a, 0.0001), 0.0, 1.0);
  float luma = dot(vibrantColor, vec3(0.2126, 0.7152, 0.0722));
  vibrantColor = clamp(mix(vec3(luma), vibrantColor, 1.45), 0.0, 1.0);
  float density = clamp(c.a * 2.4, 0.0, 0.94);
  gl_FragColor = vec4(mix(uBg, vibrantColor, density), 1.0);
}
`;function p(a,b,c){let d=a.createShader(b);return d?(a.shaderSource(d,c),a.compileShader(d),a.getShaderParameter(d,a.COMPILE_STATUS))?d:(a.deleteShader(d),null):null}function q(a,b,c){let d=p(a,a.VERTEX_SHADER,b),e=p(a,a.FRAGMENT_SHADER,c);if(!d||!e)return null;let f=a.createProgram();if(!f)return null;if(a.attachShader(f,d),a.attachShader(f,e),a.linkProgram(f),!a.getProgramParameter(f,a.LINK_STATUS))return a.deleteProgram(f),null;let g={},h=a.getProgramParameter(f,a.ACTIVE_UNIFORMS);for(let b=0;b<h;b+=1){let c=a.getActiveUniform(f,b);c&&(g[c.name]=a.getUniformLocation(f,c.name))}return{program:f,uniforms:g}}function r(a,b){let c=a.drawingBufferWidth/Math.max(a.drawingBufferHeight,1);return c>=1?{width:Math.round(b*c),height:b}:{width:b,height:Math.round(b/c)}}let s=[[1,.09,.267],[1,.322,.322],[1,.427,0],[1,.569,0],[1,.839,0],[1,.933,.345],[.682,.918,0],[0,.902,.463],[.114,.914,.714],[0,.749,.647],[0,.898,1],[0,.69,1],[.161,.475,1],[.239,.353,.996],[.396,.122,1],[.667,0,1],[.835,0,.976],[.961,0,.341]],t=[0,4,9,13];a.s(["default",0,function(){let a=(0,c.useRef)(null);return(0,c.useEffect)(()=>{let b=a.current;if(!b||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;let c=function(a){let b,c,p,s,t,u={alpha:!0,depth:!1,stencil:!1,antialias:!1,preserveDrawingBuffer:!1,premultipliedAlpha:!0},v=a.getContext("webgl2",u),w=null!==v,x=v??a.getContext("webgl",u);if(!x)return null;let y=null;if(w)x.getExtension("EXT_color_buffer_float"),x.getExtension("EXT_float_blend"),y=x.HALF_FLOAT;else{let a=x.getExtension("OES_texture_half_float");x.getExtension("OES_texture_half_float_linear"),x.getExtension("EXT_color_buffer_half_float"),y=a?a.HALF_FLOAT_OES:null}let z=w?x.RGBA16F:x.RGBA,A=x.RGBA;function B(a,b,c){if(null===c)return!1;let d=x.createTexture();if(!d)return!1;x.bindTexture(x.TEXTURE_2D,d),x.texParameteri(x.TEXTURE_2D,x.TEXTURE_MIN_FILTER,x.NEAREST),x.texParameteri(x.TEXTURE_2D,x.TEXTURE_MAG_FILTER,x.NEAREST),x.texParameteri(x.TEXTURE_2D,x.TEXTURE_WRAP_S,x.CLAMP_TO_EDGE),x.texParameteri(x.TEXTURE_2D,x.TEXTURE_WRAP_T,x.CLAMP_TO_EDGE),x.texImage2D(x.TEXTURE_2D,0,a,4,4,0,b,c,null);let e=x.createFramebuffer();if(!e)return!1;x.bindFramebuffer(x.FRAMEBUFFER,e),x.framebufferTexture2D(x.FRAMEBUFFER,x.COLOR_ATTACHMENT0,x.TEXTURE_2D,d,0);let f=x.checkFramebufferStatus(x.FRAMEBUFFER)===x.FRAMEBUFFER_COMPLETE;return x.bindFramebuffer(x.FRAMEBUFFER,null),x.deleteFramebuffer(e),x.deleteTexture(d),f}let C=z,D=y;if(!B(C,A,D)&&(C=A,D=x.UNSIGNED_BYTE,!B(C,A,D)))return null;let E=q(x,d,e),F=q(x,d,f),G=q(x,d,g),H=q(x,d,h),I=q(x,d,i),J=q(x,d,j),K=q(x,d,k),L=q(x,d,l),M=q(x,d,m),N=q(x,d,n),O=q(x,d,o);if([E,F,G,H,I,J,K,L,M,N,O].some(a=>null===a))return null;let P=x.createBuffer();if(!P)return null;x.bindBuffer(x.ARRAY_BUFFER,P),x.bufferData(x.ARRAY_BUFFER,new Float32Array([-1,-1,-1,1,1,1,1,-1]),x.STATIC_DRAW);let Q=x.createBuffer();if(!Q)return null;function R(a,b,c){let d=x.createTexture();x.activeTexture(x.TEXTURE0),x.bindTexture(x.TEXTURE_2D,d),x.texParameteri(x.TEXTURE_2D,x.TEXTURE_MIN_FILTER,c),x.texParameteri(x.TEXTURE_2D,x.TEXTURE_MAG_FILTER,c),x.texParameteri(x.TEXTURE_2D,x.TEXTURE_WRAP_S,x.CLAMP_TO_EDGE),x.texParameteri(x.TEXTURE_2D,x.TEXTURE_WRAP_T,x.CLAMP_TO_EDGE),x.texImage2D(x.TEXTURE_2D,0,C,a,b,0,A,D,null);let e=x.createFramebuffer();return x.bindFramebuffer(x.FRAMEBUFFER,e),x.framebufferTexture2D(x.FRAMEBUFFER,x.COLOR_ATTACHMENT0,x.TEXTURE_2D,d,0),x.viewport(0,0,a,b),x.clearColor(0,0,0,0),x.clear(x.COLOR_BUFFER_BIT),{texture:d,framebuffer:e,width:a,height:b,texelSizeX:1/a,texelSizeY:1/b}}function S(a,b,c){let d=R(a,b,c),e=R(a,b,c);return{get read(){return d},get write(){return e},swap(){let a=d;d=e,e=a}}}function T(a){a?(x.viewport(0,0,a.width,a.height),x.bindFramebuffer(x.FRAMEBUFFER,a.framebuffer)):(x.viewport(0,0,x.drawingBufferWidth,x.drawingBufferHeight),x.bindFramebuffer(x.FRAMEBUFFER,null)),x.drawElements(x.TRIANGLES,6,x.UNSIGNED_SHORT,0)}function U(){let a=r(x,160),d=r(x,720),e=x.LINEAR;b=S(d.width,d.height,e),c=S(a.width,a.height,e),p=R(a.width,a.height,x.NEAREST),s=R(a.width,a.height,x.NEAREST),t=S(a.width,a.height,x.NEAREST)}function V(a){x.useProgram(a.program),x.uniform2f(a.uniforms.texelSize??null,1/x.drawingBufferWidth,1/x.drawingBufferHeight)}x.bindBuffer(x.ELEMENT_ARRAY_BUFFER,Q),x.bufferData(x.ELEMENT_ARRAY_BUFFER,new Uint16Array([0,1,2,0,2,3]),x.STATIC_DRAW),x.vertexAttribPointer(0,2,x.FLOAT,!1,0,0),x.enableVertexAttribArray(0),U();let W=0,X=[1,1,1];return{splat:function(d,e,f,g,h,i,j=1){V(G),x.uniform1i(G.uniforms.uTarget??null,0),x.activeTexture(x.TEXTURE0),x.bindTexture(x.TEXTURE_2D,c.read.texture),x.uniform1f(G.uniforms.aspectRatio??null,a.width/Math.max(a.height,1)),x.uniform2f(G.uniforms.point??null,d,e),x.uniform4f(G.uniforms.color??null,f,g,0,0),x.uniform1f(G.uniforms.radius??null,9e-4*j),T(c.write),c.swap(),V(H),x.uniform1i(H.uniforms.uTarget??null,0),x.activeTexture(x.TEXTURE0),x.bindTexture(x.TEXTURE_2D,b.read.texture),x.uniform1f(H.uniforms.aspectRatio??null,a.width/Math.max(a.height,1)),x.uniform2f(H.uniforms.point??null,d,e),x.uniform3f(H.uniforms.color??null,h[0],h[1],h[2]),x.uniform1f(H.uniforms.density??null,i),x.uniform1f(H.uniforms.radius??null,.0026*j),T(b.write),b.swap()},setTurbulence:function(a){W=Math.max(0,Math.min(a,1.2))},setTint:function(a){X=a},step:function(a){x.disable(x.BLEND),V(K),x.uniform2f(K.uniforms.texelSize??null,c.read.texelSizeX,c.read.texelSizeY),x.uniform1i(K.uniforms.uVelocity??null,0),x.activeTexture(x.TEXTURE0),x.bindTexture(x.TEXTURE_2D,c.read.texture),T(s),V(L),x.uniform2f(L.uniforms.texelSize??null,c.read.texelSizeX,c.read.texelSizeY),x.uniform1i(L.uniforms.uVelocity??null,0),x.uniform1i(L.uniforms.uCurl??null,1),x.activeTexture(x.TEXTURE0),x.bindTexture(x.TEXTURE_2D,c.read.texture),x.activeTexture(x.TEXTURE1),x.bindTexture(x.TEXTURE_2D,s.texture),x.uniform1f(L.uniforms.curl??null,34*(1+W)),x.uniform1f(L.uniforms.dt??null,a),T(c.write),c.swap(),V(J),x.uniform2f(J.uniforms.texelSize??null,c.read.texelSizeX,c.read.texelSizeY),x.uniform1i(J.uniforms.uVelocity??null,0),x.activeTexture(x.TEXTURE0),x.bindTexture(x.TEXTURE_2D,c.read.texture),T(p),V(F),x.uniform1i(F.uniforms.uTexture??null,0),x.uniform1f(F.uniforms.value??null,.8),x.activeTexture(x.TEXTURE0),x.bindTexture(x.TEXTURE_2D,t.read.texture),T(t.write),t.swap(),V(M),x.uniform2f(M.uniforms.texelSize??null,c.read.texelSizeX,c.read.texelSizeY),x.uniform1i(M.uniforms.uDivergence??null,0),x.uniform1i(M.uniforms.uPressure??null,1),x.activeTexture(x.TEXTURE0),x.bindTexture(x.TEXTURE_2D,p.texture);for(let a=0;a<18;a+=1)x.activeTexture(x.TEXTURE1),x.bindTexture(x.TEXTURE_2D,t.read.texture),T(t.write),t.swap();V(N),x.uniform2f(N.uniforms.texelSize??null,c.read.texelSizeX,c.read.texelSizeY),x.uniform1i(N.uniforms.uPressure??null,0),x.uniform1i(N.uniforms.uVelocity??null,1),x.activeTexture(x.TEXTURE0),x.bindTexture(x.TEXTURE_2D,t.read.texture),x.activeTexture(x.TEXTURE1),x.bindTexture(x.TEXTURE_2D,c.read.texture),T(c.write),c.swap(),V(I),x.uniform2f(I.uniforms.texelSize??null,c.read.texelSizeX,c.read.texelSizeY),x.uniform1i(I.uniforms.uVelocity??null,0),x.uniform1i(I.uniforms.uSource??null,1),x.uniform1f(I.uniforms.dt??null,a),x.uniform1f(I.uniforms.dissipation??null,.35),x.activeTexture(x.TEXTURE0),x.bindTexture(x.TEXTURE_2D,c.read.texture),x.activeTexture(x.TEXTURE1),x.bindTexture(x.TEXTURE_2D,c.read.texture),T(c.write),c.swap(),x.uniform1f(I.uniforms.dissipation??null,.75),x.activeTexture(x.TEXTURE0),x.bindTexture(x.TEXTURE_2D,c.read.texture),x.activeTexture(x.TEXTURE1),x.bindTexture(x.TEXTURE_2D,b.read.texture),T(b.write),b.swap()},render:function(){x.disable(x.BLEND),x.viewport(0,0,x.drawingBufferWidth,x.drawingBufferHeight),x.bindFramebuffer(x.FRAMEBUFFER,null),x.clearColor(0,0,0,0),x.clear(x.COLOR_BUFFER_BIT),V(O),x.uniform1i(O.uniforms.uTexture??null,0),x.uniform3f(O.uniforms.uBg??null,X[0],X[1],X[2]),x.activeTexture(x.TEXTURE0),x.bindTexture(x.TEXTURE_2D,b.read.texture),T(null)},resize:function(){a.width=Math.floor(a.clientWidth*Math.min(window.devicePixelRatio||1,2)),a.height=Math.floor(a.clientHeight*Math.min(window.devicePixelRatio||1,2)),U()},dispose:function(){x.getExtension("WEBGL_lose_context")?.loseContext()}}}(b)??function(a){let b=a.getContext("2d");if(!b)return null;let c=[],d=[1,1,1];function e(){a.width=Math.floor(a.clientWidth*Math.min(window.devicePixelRatio||1,2)),a.height=Math.floor(a.clientHeight*Math.min(window.devicePixelRatio||1,2)),b.fillStyle="#ffffff",b.fillRect(0,0,a.width,a.height)}return e(),{splat(b,d,e,f,g,h,i=1){c.length>=48&&c.shift(),c.push({x:b*a.width,y:(1-d)*a.height,vx:e*a.width*.02,vy:-f*a.height*.02,radius:.06*Math.min(a.width,a.height)*i,color:g,alpha:.9*h})},setTurbulence(){},setTint(a){d=a},step(a){for(let b of c)b.x+=b.vx*a,b.y+=b.vy*a,b.vx*=.985,b.vy*=.985,b.radius*=1+.25*a,b.alpha*=Math.exp(-.95*a);for(;c.length>0&&(c[0]?.alpha??0)<.01;)c.shift()},render(){let[e,f,g]=d,h=`${Math.round(255*e)}, ${Math.round(255*f)}, ${Math.round(255*g)}`;for(let d of(b.globalCompositeOperation="source-over",b.fillStyle=`rgba(${h}, 0.12)`,b.fillRect(0,0,a.width,a.height),c)){let a=b.createRadialGradient(d.x,d.y,0,d.x,d.y,d.radius),[c,e,f]=d.color,g=`${Math.round(255*c)}, ${Math.round(255*e)}, ${Math.round(255*f)}`;a.addColorStop(0,`rgba(${g}, ${d.alpha})`),a.addColorStop(1,`rgba(${g}, 0)`),b.fillStyle=a,b.fillRect(d.x-d.radius,d.y-d.radius,2*d.radius,2*d.radius)}},resize:e,dispose(){c.length=0}}}(b);if(!c)return;let p=Math.min(window.devicePixelRatio||1,2);b.width=Math.floor(b.clientWidth*p),b.height=Math.floor(b.clientHeight*p),c.resize();let u=[.043,.071,.125],v=[1,1,1],w=()=>{let a=document.documentElement.classList.contains("dark-theme");c.setTint(a?u:v)};w(),window.addEventListener("portfolio-theme",w);let x=0,y=0,z=a=>{let b=s.length;return s[((Math.floor(x)+a)%b+b)%b]??[1,.09,.267]},A=.5,B=.5,C=!1,D=performance.now(),E=0,F=(a,b)=>{let d=a/Math.max(window.innerWidth,1),e=1-b/Math.max(window.innerHeight,1),f=d-A,g=e-B,h=Math.hypot(f,g),i=h*Math.max(window.innerWidth,1);if(A=d,B=e,D=performance.now(),!C){C=!0;return}h<8e-4||(y=.82*y+.18*h,((a,b,d,e,f,g)=>{x+=g/18;let h=Math.min(5*f,1.2),i=.003+.1*f,j=Math.hypot(d,e)||1,k=-e/j,l=d/j,m=1+.9*h,n=Math.min(.42+1.6*f,.62);for(let f=0;f<4;f+=1){let g=(f-1.5)*i;c.splat(a+k*g,b+l*g,d*(1+.09*f),e*(1+.09*f),z(t[f]??0),n*(f%2==0?1:.82),m)}c.setTurbulence(h)})(d,e,5200*f,5200*g,h,i))},G=(a,b)=>{let d=a/Math.max(window.innerWidth,1),e=1-b/Math.max(window.innerHeight,1);x+=2;for(let a=0;a<6;a+=1){let b=a/6*Math.PI*2;c.splat(d,e,480*Math.cos(b),480*Math.sin(b),z(3*a),.55,2.6)}c.splat(d,e,0,0,z(0),.6,3.2),c.setTurbulence(1.15)},H=a=>F(a.clientX,a.clientY),I=a=>{let b=a.touches[0];b&&F(b.clientX,b.clientY)},J=a=>G(a.clientX,a.clientY),K=a=>{let b=a.touches[0];b&&G(b.clientX,b.clientY)};window.addEventListener("mousemove",H,{passive:!0}),window.addEventListener("touchmove",I,{passive:!0}),window.addEventListener("mousedown",J,{passive:!0}),window.addEventListener("touchstart",K,{passive:!0});let L=performance.now(),M=0,N=performance.now(),O=!0,P=a=>{if(!O)return;let b=Math.min((a-N)/1e3,1/30);N=a,(a=>{let b=(a-L)/1e3;if(b>=2)return;let d=1-b/2;x+=1.1;for(let a=0;a<3;a+=1){let e=1.7*b+2.1*a,f=.5+.38*Math.sin(1.6*e+a),g=.5+.27*Math.sin(2.5*e+1.7*a),h=260*Math.cos(1.6*e+a),i=210*Math.cos(2.5*e+1.7*a);for(let b=0;b<2;b+=1)c.splat(f+(b-.5)*.012,g+(b-.5)*.008,h*(1+.16*b),i*(1+.16*b),z(5*a+6*b),.22*d+.08,1.9)}})(a),(a=>{if(!(a-D<3e3)&&!(a-E<750)){E=a,x+=.8;for(let b=0;b<2;b+=1){let d=43758.5453*Math.sin((.001*a+7.31*b)*127.1+311.7),e=d-Math.floor(d),f=(Math.floor(4*e)+b)%4,g=e,h=.04,i=0,j=70;1===f?(g=.96,h=e,i=-70,j=0):2===f?(g=e,h=.96,i=0,j=-70):3===f&&(g=.04,h=e,i=70,j=0),c.splat(g,h,i,j,z(7*b),.19,2.4)}c.setTurbulence(.22)}})(a),x+=.35*b,y*=.97,c.setTurbulence(Math.min(5*y,1.1)),c.step(b),c.render(),M=requestAnimationFrame(P)};M=requestAnimationFrame(P);let Q=()=>{document.hidden?(O=!1,cancelAnimationFrame(M)):O||(O=!0,N=performance.now(),M=requestAnimationFrame(P))};document.addEventListener("visibilitychange",Q);let R=()=>c.resize();return window.addEventListener("resize",R),()=>{O=!1,cancelAnimationFrame(M),window.removeEventListener("mousemove",H),window.removeEventListener("touchmove",I),window.removeEventListener("mousedown",J),window.removeEventListener("touchstart",K),window.removeEventListener("resize",R),window.removeEventListener("portfolio-theme",w),document.removeEventListener("visibilitychange",Q),c.dispose()}},[]),(0,b.jsx)("canvas",{ref:a,"aria-hidden":"true",className:"pointer-events-none fixed inset-0 z-0",style:{width:"100vw",height:"100dvh"}})}],98792)},64978,a=>{var b=a.i(71645),c=a.i(21476);a.s(["f",0,function(a=!0){let d=(0,b.useContext)(c.f);if(null===d)return[!0,null];let{isPresent:e,onExitComplete:f,register:g}=d,h=(0,b.useId)();(0,b.useEffect)(()=>{if(a)return g(h)},[a]);let i=(0,b.useCallback)(()=>a&&f&&f(h),[h,f,a]);return!e&&f?[!1,i]:[!0]}])},31178,a=>{let b=(0,a.i(71645).createContext)({});a.s(["f",0,b])},21476,a=>{let b=(0,a.i(71645).createContext)(null);a.s(["f",0,b])},4035,a=>{let b=(0,a.i(71645).createContext)({});a.s(["f",0,b])},63187,a=>{let b;var c=a.i(41327);let d=()=>{b=void 0},e={pointerdown:a=>{b=(0,c.f)(a)?a:void 0},pointerup:d,pointercancel:d},f=a=>{for(let b in e)window[a](b,e[b],!0)};a.s(["V",0,function(){return"u"<typeof window?d:(f("addEventListener"),()=>{f("removeEventListener"),d()})},"j",()=>b])},16896,35043,a=>{let b="data-framer-appear-id";a.s(["f",0,b],35043),a.s(["f",0,function(a){return a.props[b]}],16896)},84015,a=>{a.i(65566);var b=a.i(72590),c=a.i(19928);let d=/^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;a.s(["f",0,function a(e,f,g=1){let[h,i]=function(a){let b=d.exec(a);if(!b)return[,];let[,c,e,f]=b;return[`--${c??e}`,f]}(e);if(!h)return;let j=window.getComputedStyle(f).getPropertyValue(h);if(j){let a=j.trim();return(0,b.f)(a)?parseFloat(a):a}return(0,c.u)(i)?a(i,f,g+1):i}])},13337,41327,a=>{let b=a=>"mouse"===a.pointerType?"number"!=typeof a.button||a.button<=0:!1!==a.isPrimary;function c(a){return{point:{x:a.pageX,y:a.pageY}}}a.s(["f",0,b],41327),a.s(["X",0,a=>d=>b(d)&&a(d,c(d)),"j",0,c],13337)},60140,a=>{let b=(0,a.i(51571).f)(queueMicrotask,!1).schedule;a.s(["f",0,b])},33180,a=>{a.s(["f",0,{current:void 0}])},24463,a=>{a.i(19928),a.s(["f",0,{}])},42098,a=>{a.s(["f",0,class{constructor(a){this.isMounted=!1,this.node=a}update(){}}])},89026,a=>{var b=a.i(42824);a.s(["f",0,function(a){return(0,b.f)(a)&&"ownerSVGElement"in a}])},86427,a=>{let b;var c=a.i(70596),d=a.i(96173),e=a.i(87022);class f{constructor(a,b={}){this.canTrackVelocity=null,this.hasAnimated=!1,this.setCurrent(a),this.owner=b.owner}setCurrent(a){this.current=a,this.updatedAt=d.f.now(),null===this.canTrackVelocity&&void 0!==a&&(this.canTrackVelocity=!isNaN(parseFloat(this.current)))}setPrevFrameValue(a=this.current){this.prevFrameValue=a,this.prevUpdatedAt=this.updatedAt}onChange(a){return this.on("change",a)}on(a,b){var d;return"change"===a?(this.addChangeSubscriber(b),()=>this.removeChangeSubscriber(b)):((d=this.events||(this.events={}))[a]||(d[a]=new c.f)).add(b)}addChangeSubscriber(a){var b;let d=this.events;if(d?.change||this.changeSubscriber){let d=(b=this.events||(this.events={})).change||(b.change=new c.f);this.changeSubscriber&&(d.add(this.changeSubscriber),this.changeSubscriber=void 0),d.add(a)}else this.changeSubscriber=a}removeChangeSubscriber(a){this.changeSubscriber===a?this.changeSubscriber=void 0:this.events?.change?.remove(a),this.stopIfUnobserved()}stopIfUnobserved(){e.y.read(()=>{this.changeSubscriber||this.events?.change?.getSize()||this.stop()})}clearListeners(){for(let a in this.changeSubscriber=void 0,this.events)this.events[a].clear()}attach(a,b){this.passiveEffect=a,this.stopPassiveEffect=b}set(a){this.passiveEffect?this.passiveEffect(a,this.boundUpdateAndNotify||(this.boundUpdateAndNotify=a=>this.updateAndNotify(a))):this.updateAndNotify(a)}setWithVelocity(a,b,c){this.set(b),this.prev=void 0,this.prevFrameValue=a,this.prevUpdatedAt=this.updatedAt-c}jump(a,b=!0){b&&(this.updatedAt=d.f.now(),this.stop()),this.updateAndNotify(a),this.prev=a,this.prevUpdatedAt=this.prevFrameValue=void 0,this.stopPassiveEffect?.()}dirty(){let{current:a,changeSubscriber:b}=this;b?b(a):this.events?.change?.notify(a)}addDependent(a){(this.dependents||(this.dependents=new Set)).add(a)}removeDependent(a){this.dependents?.delete(a)}updateAndNotify(a){let b=d.f.now(),c=this.prev=this.current;if(this.updatedAt!==b&&(this.prevFrameValue=c,this.prevUpdatedAt=this.updatedAt),this.current=a,this.updatedAt=b,null===this.canTrackVelocity&&void 0!==a&&(this.canTrackVelocity=!isNaN(parseFloat(a))),a!==c&&(this.dirty(),this.dependents))for(let a of this.dependents)a.dirty()}get(){b?.push(this);let a=this.animation?.liveValue?.();return void 0===a?this.current:a}getCurrent(){return this.current}getPrevious(){return this.prev}getVelocity(){let a,b=d.f.now();if(!this.canTrackVelocity||void 0===this.prevFrameValue||b-this.updatedAt>30)return 0;let c=Math.min(this.updatedAt-this.prevUpdatedAt,30),{current:e,prevFrameValue:f}=this;return a="number"==typeof e&&"number"==typeof f?e-f:parseFloat(e)-parseFloat(f),c?1e3/c*a:0}start(a){return new Promise(b=>this.run(a,b))}run(a,b){let c;this.stop(),this.hasAnimated=!0;let d=!1;c=a(()=>{d=!0,this.events?.animationComplete?.notify(),this.animation===c&&(this.animation=void 0),b?.()}),d||(this.animation=c),this.events?.animationStart?.notify()}stop(){this.animation&&(this.animation.stop(),this.events?.animationCancel?.notify()),this.animation=void 0}isAnimating(){return!!this.animation}destroy(){this.dependents?.clear(),this.events?.destroy?.notify(),this.clearListeners(),this.stop(),this.stopPassiveEffect?.()}}a.s(["f",0,function(a,b){return new f(a,b)}],86427)},33871,a=>{var b=a.i(83411);a.s(["f",0,function(a){return(0,b.f)(a)?a.get():a}])},80538,39676,a=>{var b=a.i(46791),c=a.i(83411);a.s(["f",0,function(a,d){let e=a.getValue("willChange");if((0,c.f)(e)&&e.add)return e.add(d);if(!e&&b.f.WillChange){let c=new b.f.WillChange("auto");a.addValue("willChange",c),c.add(d)}}],80538);let d={x:!1,y:!1};a.s(["E",0,function(){return d.x||d.y},"x",0,d],39676)},42824,a=>{a.s(["f",0,a=>"object"==typeof a&&null!==a])}]);})()