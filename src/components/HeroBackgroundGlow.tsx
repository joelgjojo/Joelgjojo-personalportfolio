import { useEffect, useRef, useState } from "react";

const VERTEX_SHADER = `
attribute vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uMouseSpeed;

// Smooth 2D Simplex Noise
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187,
    0.366025403784439,
   -0.577350269189626,
    0.024390243902439
  );
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

// 4-octave smooth FBM for silky liquid folds
float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    value += amp * (0.5 + 0.5 * snoise(p));
    p = rot * p * 1.88 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return value;
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// Portfolio chromatic gradient arc (darks stay rich plum/violet, crests ignite magenta->ember->amber):
// #18011F -> #7621B0 -> #B600A8 -> #BE4C00 -> #FF7A1A -> #FFA53E
vec3 portfolioIridescence(float t) {
  vec3 cPlum    = vec3(0.0941, 0.0039, 0.1216); // #18011F
  vec3 cViolet  = vec3(0.4627, 0.1294, 0.6902); // #7621B0
  vec3 cMagenta = vec3(0.7137, 0.0000, 0.6588); // #B600A8
  vec3 cEmber   = vec3(0.7451, 0.2980, 0.0000); // #BE4C00
  vec3 cOrange  = vec3(1.0000, 0.4784, 0.1020); // #FF7A1A
  vec3 cAmber   = vec3(1.0000, 0.6471, 0.2431); // #FFA53E

  // Portfolio chromatic gradient arc:
  // #18011F -> #7621B0 -> #B600A8 -> #BE4C00 -> #FF7A1A -> #FFA53E
  vec3 col = mix(cPlum, cViolet, smoothstep(0.00, 0.26, t));
  col = mix(col, cMagenta, smoothstep(0.24, 0.50, t));
  col = mix(col, cEmber, smoothstep(0.48, 0.68, t));
  col = mix(col, cOrange, smoothstep(0.64, 0.84, t));
  col = mix(col, cAmber, smoothstep(0.80, 0.98, t));
  return col;
}

void main() {
  vec2 uv = gl_FragCoord.xy / max(uResolution.xy, vec2(1.0));
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  vec2 mouseP = (uMouse - 0.5) * vec2(aspect, 1.0);

  // Gentle liquid wake around pointer
  vec2 toMouse = p - mouseP;
  float mouseDist = length(toMouse);
  float mousePull = exp(-mouseDist * 2.0) * (0.14 + uMouseSpeed * 0.28);
  p -= toMouse * mousePull * 0.32;
  p += (uMouse - 0.5) * 0.09;

  // Unhurried, flowing molten light
  float t = uTime * 0.16;

  // Domain warp layer 1 (broad sweeping liquid waves)
  vec2 q = vec2(
    fbm(p * 0.96 + vec2(t * 0.46, -t * 0.30)),
    fbm(p * 0.96 + vec2(5.2, 1.3) + vec2(-t * 0.36, t * 0.42))
  );

  // Domain warp layer 2 (silky folded iridescent glass)
  vec2 r = vec2(
    fbm(p * 1.16 + 1.85 * q + vec2(1.7, 9.2) + vec2(t * 0.52, t * 0.24)),
    fbm(p * 1.16 + 1.85 * q + vec2(8.3, 2.8) + vec2(-t * 0.40, -t * 0.46))
  );

  // Primary fluid height + offset for thin-film ridge iridescence
  float f = fbm(p * 1.02 + 1.95 * r + vec2(t * 0.14, -t * 0.10));
  float fOffset = fbm(p * 1.02 + 1.95 * r + vec2(0.032, -0.022) + vec2(t * 0.14, -t * 0.10));
  float ridge = clamp(abs(f - fOffset) * 15.0, 0.0, 1.0);

  // Smooth folding phase (prevents abrupt wraps)
  float shift = 0.5 + 0.5 * sin(f * 3.1 + (r.x - r.y) * 2.4 + q.y * 1.6 + t * 0.32);
  shift = clamp(shift, 0.0, 1.0);

  // Dark obsidian valleys vs luminous molten ribbons
  float ribbonMask = smoothstep(0.24, 0.84, f * 0.70 + length(r) * 0.38);

  // Balanced halo around the portrait + dynamic diagonal warmth
  float centerHalo = exp(-pow((uv.x - 0.55) * 1.70, 2.0) - pow((uv.y - 0.42) * 1.80, 2.0));
  float cornerSwell = exp(-pow((uv.x - 0.18) * 2.0, 2.0) - pow((uv.y - 0.25) * 2.2, 2.0));

  // Keep upper region in clean plum/violet/magenta, let lower-mid crests reach luminous #FF7A1A/#FFA53E
  float warmGate = smoothstep(0.90, 0.25, uv.y);
  float colorPhase = clamp(shift * 0.78 + centerHalo * 0.26 + ridge * 0.12 - cornerSwell * 0.06, 0.0, 1.0);
  colorPhase *= mix(0.54, 1.0, warmGate);

  vec3 liquidCol = portfolioIridescence(colorPhase);

  vec3 cObsidian = vec3(0.0471, 0.0471, 0.0471); // #0C0C0C
  vec3 cPlumDark = vec3(0.0941, 0.0039, 0.1216); // #18011F
  vec3 cIceSheen = vec3(0.7333, 0.8000, 0.8431); // #BBCCD7

  // Mix liquid color over rich obsidian/plum ground
  vec3 baseGround = mix(cObsidian, cPlumDark, 0.32 * ribbonMask);
  float energy = clamp(ribbonMask * 0.70 + centerHalo * 0.22 + cornerSwell * 0.12, 0.0, 0.92);
  vec3 col = mix(baseGround, liquidCol, energy);

  // Subtle oil-on-water iridescent crest sheen
  vec3 sheenCol = mix(vec3(0.7137, 0.0, 0.6588), mix(vec3(1.0, 0.647, 0.243), cIceSheen, 0.35), warmGate);
  col += sheenCol * ridge * ribbonMask * 0.13;

  // Attenuate top bar / upper title region gently into obsidian/plum for crisp heading contrast
  float topMask = smoothstep(0.58, 0.96, uv.y);
  col = mix(col, cObsidian, topMask * 0.44);

  // Seamless fade into #0C0C0C at bottom edge (flows smoothly into MarqueeSection)
  float bottomFade = smoothstep(0.0, 0.14, uv.y);
  col = mix(cObsidian, col, bottomFade);

  // Subtle edge vignette to frame the viewport
  float edgeVignette = smoothstep(1.18, 0.22, length((uv - 0.5) * vec2(1.12, 0.95)));
  col = mix(cObsidian, col, 0.56 + 0.44 * edgeVignette);

  // Micro film-grain dither to eliminate 8-bit dark gradient banding
  float grain = (hash12(gl_FragCoord.xy + fract(uTime) * 120.0) - 0.5) * 0.014;
  col = clamp(col + grain, 0.0, 1.0);

  gl_FragColor = vec4(col, 1.0);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function HeroBackgroundGlow() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl =
      canvas.getContext("webgl", {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "high-performance",
      }) ||
      (canvas.getContext("experimental-webgl", {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
      }) as WebGLRenderingContext | null);

    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPosition = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(aPosition);
    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(program, "uTime");
    const uResolution = gl.getUniformLocation(program, "uResolution");
    const uMouse = gl.getUniformLocation(program, "uMouse");
    const uMouseSpeed = gl.getUniformLocation(program, "uMouseSpeed");

    let disposed = false;
    let rafId = 0;
    let isVisible = true;
    let contextLost = false;

    const reducedMotionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReduced = reducedMotionMq.matches;

    const targetMouse = { x: 0.52, y: 0.42 };
    const currentMouse = { x: 0.52, y: 0.42 };
    let targetSpeed = 0;
    let currentSpeed = 0;

    let simTime = 14.5;
    let lastTimestamp = performance.now();

    const resize = () => {
      if (!container || !canvas || contextLost) return;
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.floor(rect.width * dpr));
      const height = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const drawFrame = () => {
      if (disposed || contextLost) return;
      gl.useProgram(program);
      gl.uniform1f(uTime, simTime);
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform2f(uMouse, currentMouse.x, currentMouse.y);
      gl.uniform1f(uMouseSpeed, currentSpeed);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const tick = (now: number) => {
      if (disposed || contextLost) return;
      rafId = 0;

      const dt = Math.min(0.05, Math.max(0, (now - lastTimestamp) / 1000));
      lastTimestamp = now;

      if (!prefersReduced) {
        simTime += dt;
        const ease = 1 - Math.exp(-3.2 * dt);
        currentMouse.x += (targetMouse.x - currentMouse.x) * ease;
        currentMouse.y += (targetMouse.y - currentMouse.y) * ease;
        currentSpeed += (targetSpeed - currentSpeed) * ease;
        targetSpeed *= Math.exp(-4.5 * dt);
      }

      drawFrame();

      if (!prefersReduced && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (disposed || contextLost || rafId) return;
      lastTimestamp = performance.now();
      if (prefersReduced) {
        drawFrame();
        return;
      }
      if (isVisible && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (prefersReduced) return;
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const ny = Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height));
      const dx = nx - targetMouse.x;
      const dy = ny - targetMouse.y;
      targetSpeed = Math.min(1.0, Math.hypot(dx, dy) * 8.0);
      targetMouse.x = nx;
      targetMouse.y = ny;
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const onReducedMotionChange = (e: MediaQueryListEvent) => {
      prefersReduced = e.matches;
      stopLoop();
      startLoop();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      stopLoop();
      setWebglReady(false);
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (prefersReduced) drawFrame();
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver((entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
      if (isVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    });
    intersectionObserver.observe(container);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMotionMq.addEventListener("change", onReducedMotionChange);
    canvas.addEventListener("webglcontextlost", onContextLost);

    resize();
    drawFrame();
    setWebglReady(true);
    startLoop();

    return () => {
      disposed = true;
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotionMq.removeEventListener("change", onReducedMotionChange);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none z-0 bg-[#0C0C0C]"
    >
      {/* CSS fallback matching the same liquid portfolio palette if WebGL is unavailable */}
      <div
        className="hero-liquid-fallback absolute inset-[-18%]"
        style={{
          background:
            "radial-gradient(46% 48% at 52% 52%, rgba(255, 165, 62, 0.24) 0%, rgba(190, 76, 0, 0.14) 42%, transparent 74%), radial-gradient(48% 52% at 24% 68%, rgba(182, 0, 168, 0.22) 0%, rgba(118, 33, 176, 0.16) 45%, transparent 76%), radial-gradient(60% 50% at 50% 35%, rgba(24, 1, 31, 0.65) 0%, rgba(12, 12, 12, 0.95) 80%)",
          filter: "blur(48px)",
        }}
      />

      <canvas
        ref={canvasRef}
        className={`absolute inset-0 w-full h-full block transition-opacity duration-700 ${
          webglReady ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
