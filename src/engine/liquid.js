// The blue chrome-ring liquid: one fragment shader, drawn by WebGL into a canvas.
// `core` brightens the middle of the rings and `grain` adds film grain (both on for the backgrounds, off for the thin
// thread and dial strokes, matching the original page).
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
const FS = `precision highp float;
uniform vec2 r; uniform float t; uniform float z; uniform float core; uniform float grain;
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
  vec2 uv=gl_FragCoord.xy/r;
  float s=t*.11;
  vec2 c0=vec2(1.02+.09*sin(s*.71)+.04*sin(s*1.37+2.),-.22+.07*cos(s*.53)+.03*sin(s*1.13));
  vec2 p=(uv-c0)*vec2(r.x/r.y,1.)*z;
  float a=atan(p.y,p.x), d=length(p);
  d+=(.055*sin(a*3.+s*2.+d*1.8)+.035*sin(a*2.3-s*1.31+d*2.4+sin(s*.37)*3.)+.02*sin(a*5.-s*1.6+d*3.2)+.01*core*sin(a*8.+s*2.6-d*4.))*smoothstep(.12,.7,d);
  float x=d*3.4-s*.25-.6*sin(s*.43), k=floor(x), f=fract(x);
  float body=sin(3.14159*pow(f,.7));
  float lit=clamp(.55+.45*sin(a*1.3+k*.9-.6),0.,1.);
  vec3 silver=mix(vec3(.02,.05,.20),vec3(.70,.82,1.),pow(body,.55)*lit);
  float blu=smoothstep(.25,.85,sin(a*2.1+k*1.9+s+h1(k)*6.)*.5+.5);
  vec3 blue=mix(vec3(.02,.07,.45),vec3(.30,.55,1.),pow(body,1.3)*(.6+.4*lit));
  vec3 c=mix(silver,blue,blu*.9);
  c=mix(c,mix(vec3(.10,.25,.85),vec3(.55,.95,1.),body),core*.6*smoothstep(.55,.25,d));
  c*=mix(.08,1.,smoothstep(0.,.13,f)*smoothstep(1.,.86,f));
  c+=vec3(.55,.72,1.)*exp(-pow((f-.07)/.016,2.))*.55;
  c+=pow(body,28.)*.22*lit;
  c+=(h(gl_FragCoord.xy+fract(t)*100.)-.5)*grain;
  gl_FragColor=vec4(c,1.);
}`

export function createLiquid(canvas, { z = 1, core = 1, grain = 0.03, preserve = false } = {}) {
  const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: preserve, powerPreference: 'low-power' })
  if (!gl) return null
  const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o }
  const pr = gl.createProgram()
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr)
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null
  gl.useProgram(pr)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't')
  gl.uniform1f(gl.getUniformLocation(pr, 'z'), z)
  gl.uniform1f(gl.getUniformLocation(pr, 'core'), core)
  gl.uniform1f(gl.getUniformLocation(pr, 'grain'), grain)
  return {
    // only touches the canvas size when it actually changes
    resize(w, h) {
      w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h))
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h) }
    },
    draw(t) { gl.uniform2f(uR, canvas.width, canvas.height); gl.uniform1f(uT, t); gl.drawArrays(gl.TRIANGLES, 0, 3) },
    dispose() { const ext = gl.getExtension('WEBGL_lose_context'); ext && ext.loseContext() },
  }
}
