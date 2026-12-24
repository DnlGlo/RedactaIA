import { useEffect, useRef } from 'react';

/*
 * Lightweight WebGL "liquid ink" background.
 * Domain-warped FBM noise tinted with the brand palette, reacting to the cursor.
 * Pauses when off-screen and falls back to a CSS gradient if WebGL is unavailable.
 */
const VERT = `
attribute vec2 p;
void main(){ gl_Position = vec4(p,0.,1.); }
`;

const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uIntensity;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p);
  vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0; float a = 0.5;
  mat2 r = mat2(0.8,-0.6,0.6,0.8);
  for(int i=0;i<3;i++){ v += a*noise(p); p = r*p*2.02; a *= 0.5; }
  return v;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes.xy;
  vec2 p = (gl_FragCoord.xy - 0.5*uRes.xy) / uRes.y;
  vec2 m = (uMouse - 0.5) * vec2(uRes.x/uRes.y, 1.0);

  float t = uTime * 0.045;
  float d = length(p - m);
  vec2 q = vec2(fbm(p*1.6 + t), fbm(p*1.6 - t + 4.2));
  vec2 r = vec2(fbm(p*1.4 + 3.0*q + vec2(1.7,9.2) + t*1.3 + m*0.6), fbm(p*1.4 + 3.0*q + vec2(8.3,2.8) - t));
  float f = fbm(p*1.2 + 2.6*r);

  vec3 ink    = vec3(0.020, 0.020, 0.040);
  vec3 indigo = vec3(0.180, 0.150, 0.620);
  vec3 blue   = vec3(0.330, 0.410, 1.000);
  vec3 aqua   = vec3(0.240, 0.880, 1.000);
  vec3 violet = vec3(0.560, 0.360, 1.000);

  vec3 col = mix(ink, indigo, smoothstep(0.25, 0.85, f));
  col = mix(col, blue, smoothstep(0.55, 0.95, length(q)) * 0.75);
  col = mix(col, violet, smoothstep(0.6, 1.1, r.x) * 0.35);
  col = mix(col, aqua, pow(smoothstep(0.62, 1.0, f*r.y*1.6), 2.0) * 0.55);

  // cursor bloom
  col += blue * 0.22 * exp(-d*3.2);

  // fade to ink at the bottom + vignette
  col *= smoothstep(-0.05, 0.55, uv.y) * 0.85 + 0.15;
  col *= 1.0 - 0.55*length(uv - vec2(0.5, 0.62));
  col *= uIntensity;

  // subtle film grain
  col += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.025;

  gl_FragColor = vec4(col, 1.0);
}
`;

export default function ShaderBackground({ className = '', intensity = 1 }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
        if (!gl) {
            canvas.style.display = 'none';
            return;
        }
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const compile = (type, src) => {
            const s = gl.createShader(type);
            gl.shaderSource(s, src);
            gl.compileShader(s);
            return s;
        };
        const prog = gl.createProgram();
        gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
        gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            canvas.style.display = 'none';
            return;
        }
        gl.useProgram(prog);

        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, 'p');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

        const uRes = gl.getUniformLocation(prog, 'uRes');
        const uTime = gl.getUniformLocation(prog, 'uTime');
        const uMouse = gl.getUniformLocation(prog, 'uMouse');
        const uIntensity = gl.getUniformLocation(prog, 'uIntensity');

        const mouse = { x: 0.62, y: 0.55, tx: 0.62, ty: 0.55 };
        const isCoarse = window.matchMedia('(pointer: coarse)').matches;
        const scale = isCoarse ? 0.25 : Math.min(window.devicePixelRatio, 1.25) * 0.35;

        const resize = () => {
            const { clientWidth: w, clientHeight: h } = canvas;
            canvas.width = Math.max(1, Math.floor(w * scale));
            canvas.height = Math.max(1, Math.floor(h * scale));
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.uniform2f(uRes, canvas.width, canvas.height);
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(canvas);

        const onMove = (e) => {
            const r = canvas.getBoundingClientRect();
            mouse.tx = (e.clientX - r.left) / r.width;
            mouse.ty = 1 - (e.clientY - r.top) / r.height;
        };
        if (!isCoarse) window.addEventListener('pointermove', onMove, { passive: true });

        let visible = true;
        let raf;
        const start = performance.now();
        let lastDraw = 0;
        const frameInterval = isCoarse ? 50 : 33; // ~20fps mobile / ~30fps desktop for soft fluid bg

        const frame = (now) => {
            if (!visible || document.hidden) return;
            if (!reduce) raf = requestAnimationFrame(frame);
            if (lastDraw && now - lastDraw < frameInterval) return;
            lastDraw = now;
            mouse.x += (mouse.tx - mouse.x) * 0.06;
            mouse.y += (mouse.ty - mouse.y) * 0.06;
            gl.uniform1f(uTime, reduce ? 20 : (now - start) / 1000 + 20);
            gl.uniform2f(uMouse, mouse.x, mouse.y);
            gl.uniform1f(uIntensity, intensity);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        };

        const io = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible) {
                cancelAnimationFrame(raf);
                raf = requestAnimationFrame(frame);
            }
        });
        io.observe(canvas);

        raf = requestAnimationFrame(frame);

        return () => {
            cancelAnimationFrame(raf);
            ro.disconnect();
            io.disconnect();
            if (!isCoarse) window.removeEventListener('pointermove', onMove);
        };
    }, [intensity]);

    return (
        <div className={`absolute inset-0 overflow-hidden bg-[radial-gradient(ellipse_at_60%_40%,#2a2a9e_0%,#05050a_65%)] ${className}`}>
            <canvas ref={canvasRef} className="h-full w-full" />
        </div>
    );
}
