import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Pause, Play } from 'lucide-react';
import { storyScenes, storyChapters } from '@/data/infiniteStory';
import './InfinitePhotoDive.css';

type GLScene = { texture: WebGLTexture; image: HTMLImageElement };
type Uniforms = {
  position: WebGLUniformLocation | null;
  aspect: WebGLUniformLocation | null;
  texture0: WebGLUniformLocation | null;
  texture1: WebGLUniformLocation | null;
  texture2: WebGLUniformLocation | null;
};

const vertexSource = '#version 300 es\nin vec2 a_position;\nout vec2 v_uv;\nvoid main(){ v_uv = a_position * 0.5 + 0.5; gl_Position = vec4(a_position, 0.0, 1.0); }';

const fragmentSource = '#version 300 es\nprecision highp float;\nin vec2 v_uv;\nout vec4 outColor;\nuniform sampler2D u_tex0;\nuniform sampler2D u_tex1;\nuniform sampler2D u_tex2;\nuniform float u_progress;\nuniform float u_aspect;\nvec2 coverUv(vec2 uv, float scale){\n  vec2 cover = vec2(min(u_aspect, 1.0), min(1.0 / u_aspect, 1.0));\n  return vec2(0.5) + ((uv - vec2(0.5)) * cover / scale);\n}\nfloat edgeMask(vec2 uv, float softness){\n  float edge = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));\n  return smoothstep(0.0, max(softness, 0.00001), edge);\n}\nvoid main(){\n  float f = clamp(u_progress, 0.0, 0.99999);\n  float baseScale = exp2(f);\n  vec2 uv0 = coverUv(v_uv, baseScale);\n  vec4 color = texture(u_tex0, clamp(uv0, 0.001, 0.999));\n  vec2 uv1 = coverUv(v_uv, exp2(f - 1.0));\n  float edge1 = mix(0.032, 0.00015, smoothstep(0.72, 1.0, f));\n  float mask1 = edgeMask(uv1, edge1);\n  vec4 image1 = texture(u_tex1, clamp(uv1, 0.001, 0.999));\n  color = mix(color, image1, mask1);\n  vec2 uv2 = coverUv(v_uv, exp2(f - 2.0));\n  float edge2 = mix(0.032, 0.00015, smoothstep(0.72, 1.0, f));\n  float mask2 = edgeMask(uv2, edge2);\n  vec4 image2 = texture(u_tex2, clamp(uv2, 0.001, 0.999));\n  color = mix(color, image2, mask2);\n  vec2 p = v_uv * 2.0 - 1.0;\n  float vignette = 1.0 - smoothstep(0.42, 1.45, length(p) * 0.82);\n  color.rgb *= mix(0.78, 1.0, vignette);\n  outColor = vec4(color.rgb, 1.0);\n}';

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Unable to create WebGL shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) || 'Shader compilation failed';
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}

function createProgram(gl: WebGL2RenderingContext): WebGLProgram {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (!program) throw new Error('Unable to create WebGL program');
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program) || 'Program linking failed';
    gl.deleteProgram(program);
    throw new Error(message);
  }
  return program;
}

function wrapIndex(index: number): number {
  const length = storyScenes.length;
  return ((index % length) + length) % length;
}

export function InfinitePhotoDive() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progressDotRef = useRef<HTMLElement>(null);
  const positionRef = useRef(0.08);
  const speedRef = useRef(0.085);
  const directionRef = useRef(1);
  const pausedRef = useRef(false);
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const [loadedCount, setLoadedCount] = useState(0);
  const [hintVisible, setHintVisible] = useState(true);
  const [paused, setPaused] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    let gl: WebGL2RenderingContext | null = null;
    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;
    let animationFrame = 0;
    let resizeObserver: ResizeObserver | null = null;
    let lastTime = 0;
    let activeLoads = 0;
    let destroyed = false;
    let pageVisible = !document.hidden;
    const loaded = new Map<number, GLScene>();
    const pending = new Set<number>();
    const queue: number[] = [];
    const maximumConcurrentLoads = 3;
    let uniforms: Uniforms | null = null;
    let placeholder: WebGLTexture | null = null;
    let lastIndex = -1;
    const pointer = { down: false, lastY: 0, pointerId: -1 };

    const markInteraction = () => setHintVisible(false);

    const makeTexture = (image: HTMLImageElement): WebGLTexture | null => {
      if (!gl) return null;
      const texture = gl.createTexture();
      if (!texture) return null;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      return texture;
    };

    const processQueue = () => {
      while (!destroyed && activeLoads < maximumConcurrentLoads && queue.length > 0) {
        const index = queue.shift();
        if (index === undefined) break;
        activeLoads += 1;
        const image = new Image();
        image.decoding = 'async';
        image.onload = () => {
          if (!destroyed) {
            const texture = makeTexture(image);
            if (texture) {
              loaded.set(index, { texture, image });
              setLoadedCount(loaded.size);
              if (loaded.has(0)) setReady(true);
            }
          }
          pending.delete(index);
          activeLoads -= 1;
          processQueue();
        };
        image.onerror = () => {
          if (index === 0) { setWebglFailed(true); setReady(true); }
          pending.delete(index);
          activeLoads -= 1;
          processQueue();
        };
        image.src = storyScenes[index].image;
      }
    };

    const requestScene = (index: number) => {
      const wrapped = wrapIndex(index);
      if (loaded.has(wrapped) || pending.has(wrapped)) return;
      pending.add(wrapped);
      queue.push(wrapped);
      processQueue();
    };

    const disposeDistantTextures = (index: number) => {
      if (!gl) return;
      for (const [key, scene] of loaded.entries()) {
        const forward = wrapIndex(key - index);
        const backward = wrapIndex(index - key);
        const distance = Math.min(forward, backward);
        if (distance > 4) {
          gl.deleteTexture(scene.texture);
          loaded.delete(key);
        }
      }
    };

    const onResize = () => {
      if (!gl) return;
      const rect = stage.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const budget = 9500000;
      let dpr = ratio;
      if (rect.width * rect.height * dpr * dpr > budget) {
        dpr = Math.sqrt(budget / Math.max(1, rect.width * rect.height));
      }
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    try {
      gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      });
      if (!gl) throw new Error('WebGL 2 is unavailable');
      program = createProgram(gl);
      buffer = gl.createBuffer();
      if (!buffer) throw new Error('Unable to create WebGL buffer');
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
      gl.useProgram(program);
      const position = gl.getAttribLocation(program, 'a_position');
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      uniforms = {
        position: gl.getUniformLocation(program, 'u_progress'),
        aspect: gl.getUniformLocation(program, 'u_aspect'),
        texture0: gl.getUniformLocation(program, 'u_tex0'),
        texture1: gl.getUniformLocation(program, 'u_tex1'),
        texture2: gl.getUniformLocation(program, 'u_tex2'),
      };
      placeholder = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, placeholder);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([18, 20, 25, 255]));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(uniforms.texture0, 0);
      gl.uniform1i(uniforms.texture1, 1);
      gl.uniform1i(uniforms.texture2, 2);
      onResize();
      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(stage);
    } catch {
      setWebglFailed(true);
      setReady(true);
    }

    if (gl) {
      // Load the first frames immediately; upcoming scenes are requested just ahead
      // of the current position so mobile devices do not download the entire story upfront.
      requestScene(0);
      requestScene(1);
      requestScene(2);
    }

    const bindTexture = (unit: number, scene: GLScene | undefined) => {
      if (!gl) return;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, scene?.texture ?? placeholder);
    };

    const render = (time: number) => {
      if (destroyed || !pageVisible) return;
      const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0.016;
      lastTime = time;

      if (!pausedRef.current && !reduceMotion) {
        const baseline = directionRef.current * 0.085;
        const rate = Math.abs(speedRef.current) > 0.085 ? 1.6 : 0.8;
        speedRef.current += (baseline - speedRef.current) * (1 - Math.exp(-rate * delta));
        positionRef.current += speedRef.current * delta;
      }
      const total = storyScenes.length;
      positionRef.current = ((positionRef.current % total) + total) % total;
      const index = Math.floor(positionRef.current);
      const fraction = positionRef.current - index;

      if (index !== lastIndex) {
        lastIndex = index;
        setActiveIndex(index);
        requestScene(index);
        requestScene(index + 1);
        requestScene(index + 2);
        requestScene(index + 3);
        disposeDistantTextures(index);
      }
      if (progressDotRef.current) {
        const progress = ((index + fraction) / total) * 100;
        const stageHeight = stage.getBoundingClientRect().height;
        const trackHeight = Math.max(0, stageHeight - 55 - 24);
        progressDotRef.current.style.top = (55 + (progress / 100) * trackHeight) + 'px';
      }

      if (gl && program && uniforms && canvas.width > 0 && canvas.height > 0) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.useProgram(program);
        const first = loaded.get(index);
        const second = loaded.get(wrapIndex(index + 1));
        const third = loaded.get(wrapIndex(index + 2));
        bindTexture(0, first);
        bindTexture(1, second ?? first);
        bindTexture(2, third ?? second ?? first);
        gl.uniform1f(uniforms.position, fraction);
        gl.uniform1f(uniforms.aspect, canvas.width / canvas.height);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      animationFrame = requestAnimationFrame(render);
    };

    const onWheel = (event: WheelEvent) => {
      // Only desktop mouse/trackpad scroll scrubs the visual story.
      // Touch devices keep the browser's native page scroll so visitors can
      // reach the rest of the studio website without getting trapped in the hero.
      event.preventDefault();
      markInteraction();
      const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaMode === 2 ? event.deltaY * window.innerHeight : event.deltaY;
      const push = Math.max(-240, Math.min(240, delta)) * 0.0022;
      speedRef.current = Math.max(-3.2, Math.min(3.2, speedRef.current + push));
      directionRef.current = push === 0 ? directionRef.current : Math.sign(push);
    };

    const captureWheelForStory = !(
      window.matchMedia('(max-width: 760px)').matches ||
      window.matchMedia('(pointer: coarse)').matches
    );

    const onPointerDown = (event: PointerEvent) => {
      // Do not capture touch gestures on phones; vertical swipes belong to the page.
      if (event.pointerType === 'touch') {
        markInteraction();
        return;
      }
      pointer.down = true;
      pointer.lastY = event.clientY;
      pointer.pointerId = event.pointerId;
      canvas.setPointerCapture(event.pointerId);
      markInteraction();
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!pointer.down || pointer.pointerId !== event.pointerId) return;
      const deltaY = event.clientY - pointer.lastY;
      pointer.lastY = event.clientY;
      const push = -deltaY * 0.008;
      speedRef.current = Math.max(-3.2, Math.min(3.2, speedRef.current + push));
      if (push !== 0) directionRef.current = Math.sign(push);
    };
    const onPointerUp = (event: PointerEvent) => {
      if (pointer.pointerId !== event.pointerId) return;
      pointer.down = false;
      pointer.pointerId = -1;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest('a, button, input, textarea, select, [contenteditable="true"]')) return;
      if (event.code === 'Space') {
        event.preventDefault();
        pausedRef.current = !pausedRef.current;
        setPaused(pausedRef.current);
        markInteraction();
        return;
      }
      let push = 0;
      if (event.key === 'ArrowDown' || event.key === 'PageDown') push = 0.9;
      if (event.key === 'ArrowUp' || event.key === 'PageUp') push = -0.9;
      if (push !== 0) {
        event.preventDefault();
        speedRef.current = Math.max(-3.2, Math.min(3.2, speedRef.current + push));
        directionRef.current = Math.sign(push);
        markInteraction();
      }
    };

    const onVisibilityChange = () => {
      pageVisible = !document.hidden;
      if (!pageVisible) {
        cancelAnimationFrame(animationFrame);
        animationFrame = 0;
        return;
      }
      lastTime = 0;
      if (!animationFrame) animationFrame = requestAnimationFrame(render);
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    if (captureWheelForStory) {
      stage.addEventListener('wheel', onWheel, { passive: false });
    }
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    if (pageVisible) animationFrame = requestAnimationFrame(render);

    return () => {
      destroyed = true;
      cancelAnimationFrame(animationFrame);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      resizeObserver?.disconnect();
      if (captureWheelForStory) {
        stage.removeEventListener('wheel', onWheel);
      }
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      if (gl) {
        for (const scene of loaded.values()) gl.deleteTexture(scene.texture);
        if (placeholder) gl.deleteTexture(placeholder);
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
      }
    };
  }, [reduceMotion]);

  const current = storyScenes[activeIndex];
  const next = storyScenes[(activeIndex + 1) % storyScenes.length];

  const pushNext = () => {
    directionRef.current = 1;
    speedRef.current = Math.min(3.2, speedRef.current + 1.5);
    pausedRef.current = false;
    setPaused(false);
    setHintVisible(false);
  };

  return (
    <section className="fvx-infinite-dive" ref={stageRef} aria-label="FRAMVIX infinite wedding story">
      <canvas ref={canvasRef} className="fvx-dive-canvas" aria-label="Interactive cinematic wedding photographs" />
      {webglFailed && <img className="fvx-dive-fallback" src={current.image} alt={current.alt} />}
      <div className="fvx-dive-shade" aria-hidden="true" />
      <a href="#studio-explore" className="fvx-dive-explore-link">
        <span>EXPLORE STUDIO</span><ArrowDown className="h-3 w-3" />
      </a>
      {!ready && (
        <div className="fvx-dive-loader">
          <div className="fvx-dive-loader-brand">FRAMVIX</div>
          <span>STUDIO</span>
          <div className="fvx-dive-loader-track"><i style={{ width: Math.min(100, (loadedCount / 3) * 100) + '%' }} /></div>
          <small>PREPARING THE FIRST FRAMES · {Math.min(loadedCount, 3)} / 3</small>
        </div>
      )}
      <AnimatePresence>
        {ready && (
          <>

            <div className="fvx-dive-chapter">
              <AnimatePresence mode="wait">
                <motion.div key={current.chapter} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.65 }}>
                  <span className="fvx-dive-chapter-label">{current.chapterLabel}</span>
                  <h1>{storyChapters[current.chapter].headline.split('\n').map((line) => <span key={line}>{line}</span>)}</h1>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="fvx-dive-side-index" aria-hidden="true">
              <span>THE WEDDING STORY</span><i ref={progressDotRef} /><small>{String(current.id).padStart(2, '0')} — {String(storyScenes.length).padStart(2, '0')}</small>
            </div>
            <div className="fvx-dive-bottom">
              <div className="fvx-dive-next-card">
                <img src={next.image} alt="" />
                <div className="fvx-dive-next-copy">
                  <small>NEXT FRAME</small><strong>{next.title}</strong><span>{next.detail}</span>
                </div>
                <button type="button" onClick={pushNext} aria-label="Move to the next photograph"><ArrowUpRight className="h-4 w-4" /></button>
              </div>
              <div className="fvx-dive-current-card">
                <small>NOW IN FRAME</small><strong>{String(current.id).padStart(2, '0')} <span>/ {String(storyScenes.length).padStart(2, '0')}</span></strong><em>{current.title}</em>
              </div>
            </div>
            <div className="fvx-dive-scroll-hint" style={{ opacity: hintVisible ? 1 : 0 }}>
              <span className="fvx-dive-mouse"><i /></span><small>SCROLL TO DIVE IN</small>
            </div>
            <button
              type="button"
              className="fvx-dive-pause"
              onClick={() => {
                pausedRef.current = !pausedRef.current;
                setPaused(pausedRef.current);
                setHintVisible(false);
              }}
              aria-label={paused ? 'Resume motion' : 'Pause motion'}
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              <span>{paused ? 'RESUME' : 'PAUSE'}</span>
            </button>
            <div className="fvx-dive-preview-note">VISUAL STUDY · SAMPLE IMAGERY</div>
          </>
        )}
      </AnimatePresence>
      <div className="fvx-dive-fallback-link"><Link to="/contact">LET'S TELL YOUR STORY <ArrowDown className="inline h-3 w-3" /></Link></div>
    </section>
  );
}
