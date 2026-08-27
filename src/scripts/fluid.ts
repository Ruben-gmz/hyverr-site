/**
 * Fond fluide animé — signature visuelle de hyverr.
 *
 * Porté depuis la maquette v4, qui s'appuyait sur three.js chargé par CDN.
 * Le shader est identique ; le rendu passe ici par WebGL brut, ce qui évite
 * 600 Ko de dépendance pour un simple quad plein écran.
 *
 * Trois niveaux de repli, du plus riche au plus sobre :
 *   1. WebGL disponible, mouvement autorisé  → animation continue
 *   2. WebGL disponible, mouvement réduit    → une seule image rendue
 *   3. Pas de WebGL                          → dégradé CSS (.fluid-fallback)
 */

const VERT = `
attribute vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform float uTime,uInt;uniform vec2 uRes,uMouse;
uniform vec3 uNight,uNight2,uGlacier,uDeep;
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec2 mod289(vec2 x){return x-floor(x*(1./289.))*289.;}
vec3 permute(vec3 x){return mod289(((x*34.)+1.)*x);}
float snoise(vec2 v){
  const vec4 C=vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);
  vec2 i=floor(v+dot(v,C.yy));vec2 x0=v-i+dot(i,C.xx);
  vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);
  vec4 x12=x0.xyxy+C.xxzz;x12.xy-=i1;i=mod289(i);
  vec3 p=permute(permute(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));
  vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.);m=m*m;m=m*m;
  vec3 x=2.*fract(p*C.www)-1.;vec3 h=abs(x)-.5;vec3 ox=floor(x+.5);vec3 a0=x-ox;
  m*=1.79284291400159-.85373472095314*(a0*a0+h*h);
  vec3 g;g.x=a0.x*x0.x+h.x*x0.y;g.yz=a0.yz*x12.xz+h.yz*x12.yw;
  return 130.*dot(m,g);
}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*snoise(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;vec2 p=uv;p.x*=uRes.x/uRes.y;
  float t=uTime*.045;
  vec2 m=(uMouse-.5)*vec2(uRes.x/uRes.y,1.);
  float md=exp(-length(p-vec2(uRes.x/uRes.y*.5,.5)-m*.9)*2.2);
  vec2 q=vec2(fbm(p*1.1+t),fbm(p*1.1-t*.8+vec2(5.2,1.3)));
  vec2 r=vec2(fbm(p*1.3+q*1.4+t*.6+vec2(1.7,9.2)),fbm(p*1.3+q*1.4-t*.5+vec2(8.3,2.8)));
  float f=fbm(p*1.2+r*1.2+md*.35)*.5+.5;
  vec3 col=mix(uNight,uNight2,smoothstep(.25,.85,f));
  float vein=smoothstep(.62,.9,f)*(.55+.45*md);
  col=mix(col,uDeep,vein*.9*uInt);
  col=mix(col,uGlacier,(smoothstep(.86,.98,f)*.35+md*.08)*uInt);
  float vig=smoothstep(1.35,.35,length(uv-.5));
  gl_FragColor=vec4(mix(uNight,col,vig),1.);
}
`;

/** Teintes du shader, en sRGB brut comme dans la maquette d'origine. */
const COLORS = {
  night: [0x12 / 255, 0x16 / 255, 0x2b / 255],
  night2: [0x1d / 255, 0x25 / 255, 0x50 / 255],
  glacier: [0x8f / 255, 0xd8 / 255, 0xe8 / 255],
  deep: [0x2f / 255, 0x6f / 255, 0x84 / 255],
} as const;

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    if (import.meta.env.DEV) console.warn('[fluid]', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function mount(canvas: HTMLCanvasElement, reduce: boolean): void {
  const host = canvas.closest('section, footer, div[data-fluid-host]') as HTMLElement | null;
  if (!host) return;

  let gl: WebGLRenderingContext | null = null;
  try {
    gl = (canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }) ||
      canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null;
  } catch {
    return; // Le dégradé CSS reste en place.
  }
  if (!gl) return;

  const vert = compile(gl, gl.VERTEX_SHADER, VERT);
  const frag = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  if (!vert || !frag) return;

  const program = gl.createProgram();
  if (!program) return;
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (import.meta.env.DEV) console.warn('[fluid]', gl.getProgramInfoLog(program));
    return;
  }
  gl.useProgram(program);

  // Un quad plein écran en coordonnées de clip.
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const u = (name: string) => gl!.getUniformLocation(program, name);
  const uTime = u('uTime');
  const uRes = u('uRes');
  const uMouse = u('uMouse');

  gl.uniform1f(u('uInt'), parseFloat(canvas.dataset.intensity || '1'));
  gl.uniform3fv(u('uNight'), COLORS.night);
  gl.uniform3fv(u('uNight2'), COLORS.night2);
  gl.uniform3fv(u('uGlacier'), COLORS.glacier);
  gl.uniform3fv(u('uDeep'), COLORS.deep);

  const dpr = () => Math.min(window.devicePixelRatio || 1, 1.5);

  function resize(): void {
    const ratio = dpr();
    const w = Math.max(1, Math.round(host!.clientWidth * ratio));
    const h = Math.max(1, Math.round(host!.clientHeight * ratio));
    if (canvas.width === w && canvas.height === h) return;
    canvas.width = w;
    canvas.height = h;
    gl!.viewport(0, 0, w, h);
    gl!.uniform2f(uRes, w, h);
  }

  // Souris suivie avec du retard, pour rester dans un mouvement lent et ambiant.
  const target = { x: 0.5, y: 0.5 };
  const current = { x: 0.5, y: 0.5 };
  host.addEventListener(
    'pointermove',
    (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      target.x = (event.clientX - rect.left) / rect.width;
      target.y = 1 - (event.clientY - rect.top) / rect.height;
    },
    { passive: true },
  );

  function draw(seconds: number): void {
    gl!.uniform1f(uTime, seconds);
    gl!.uniform2f(uMouse, current.x, current.y);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }

  // Une première image tout de suite : le dégradé CSS ne reste visible
  // que le temps de l'initialisation, sans transition visible.
  resize();
  draw(0);

  // La taille du hero dépend du contenu et de la barre d'adresse mobile :
  // un ResizeObserver évite de relire le layout à chaque image.
  new ResizeObserver(() => {
    resize();
    if (reduce) draw(0);
  }).observe(host);

  if (reduce) return; // Mouvement réduit : on s'arrête sur cette image.

  // On ne dessine pas ce qui n'est pas à l'écran.
  let visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0]!.isIntersecting;
    }).observe(host);
  }

  const start = performance.now();
  const frame = (now: number) => {
    if (visible) {
      current.x += (target.x - current.x) * 0.05;
      current.y += (target.y - current.y) * 0.05;
      draw((now - start) / 1000);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

export function initFluid(): void {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll<HTMLCanvasElement>('canvas[data-fluid]').forEach((canvas) => {
    mount(canvas, reduce);
  });
}
