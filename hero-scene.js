/* ==========================================================================
   IRLEC STUDIO — Hero scene
   Vanilla WebGL raymarched "liquid chrome" loop. No external libraries.
   Falls back to a transparent poster image if WebGL is unavailable.
   ========================================================================== */

(() => {
  'use strict';

  const canvas = document.querySelector('[data-hero-canvas]');
  const visual = canvas ? canvas.closest('[data-hero-visual]') : null;

  if (!canvas || !visual) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSmallScreen = window.matchMedia('(max-width: 767px)').matches;

  const gl =
    canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance',
    }) ||
    canvas.getContext('experimental-webgl', {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
    });

  if (!gl) {
    visual.classList.add('is-fallback');
    return;
  }

  const vertexSource = `
    attribute vec2 a_position;
    void main() {
      gl_Position = vec4(a_position, 0.0, 1.0);
    }
  `;

  const fragmentSource = `
    precision highp float;

    uniform vec2 u_res;
    uniform float u_time;
    uniform vec2 u_mouse;

    mat2 rot(float a) {
      float c = cos(a);
      float s = sin(a);
      return mat2(c, -s, s, c);
    }

    float sdTorus(vec3 p, vec2 t) {
      vec2 q = vec2(length(p.xz) - t.x, p.y);
      return length(q) - t.y;
    }

    float smin(float a, float b, float k) {
      float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
      return mix(b, a, h) - k * h * (1.0 - h);
    }

    float map(vec3 p) {
      vec3 q = p;
      q.xz = rot(q.y * 1.25 + u_time * 0.12) * q.xz;
      q.xy = rot(0.95 + sin(u_time * 0.17) * 0.22) * q.xy;
      q.yz = rot(0.35 + cos(u_time * 0.13) * 0.12) * q.yz;

      float tor = sdTorus(q, vec2(1.0, 0.245 + 0.02 * sin(u_time * 0.6 + atan(q.z, q.x) * 2.0)));
      tor += 0.028 * sin(q.x * 5.0 + u_time * 0.7) * sin(q.y * 6.0 - u_time * 0.5) * sin(q.z * 5.0 + 1.2);

      // Suspended glass core
      float core = length(p) - 0.34;

      // Two orbiting liquid droplets
      vec3 dr1 = vec3(1.06 * cos(u_time * 0.4), 0.98, 0.42 * sin(u_time * 0.4));
      float d1 = length(p - dr1) - 0.105;
      float d = smin(tor, d1, 0.05);

      vec3 dr2 = vec3(-0.95 * cos(u_time * 0.31 + 0.8), -0.82, 0.5 * sin(u_time * 0.31 + 0.8));
      float d2 = length(p - dr2) - 0.07;
      d = smin(d, d2, 0.04);

      return min(d, core);
    }

    vec3 calcNormal(vec3 p) {
      vec2 e = vec2(0.0014, 0.0);
      return normalize(vec3(
        map(p + e.xyy) - map(p - e.xyy),
        map(p + e.yxy) - map(p - e.yxy),
        map(p + e.yyx) - map(p - e.yyx)
      ));
    }

    vec3 env(vec3 d) {
      vec3 col = vec3(0.006, 0.009, 0.02);

      // Overhead silver softbox
      float top = smoothstep(0.45, 1.0, d.y);
      col += vec3(0.78, 0.84, 0.96) * top * 1.7;

      // Tall softbox, camera left
      float soft = pow(max(dot(d, normalize(vec3(-0.85, 0.25, 0.5))), 0.0), 14.0);
      col += vec3(0.9, 0.94, 1.0) * soft * 2.2;

      // Razor horizon strip
      float line = smoothstep(0.045, 0.0, abs(d.y - 0.05));
      col += vec3(0.92, 0.96, 1.0) * line * smoothstep(-0.3, 0.8, d.x) * 1.25;

      // Electric blue fill, camera right
      float blue = pow(max(dot(d, normalize(vec3(0.72, -0.35, 0.6))), 0.0), 4.0);
      col += vec3(0.008, 0.045, 0.34) * blue * 1.7;

      // Rim strip
      float strip = pow(max(dot(d, normalize(vec3(0.55, 0.5, 0.67))), 0.0), 40.0);
      col += vec3(0.95, 0.98, 1.0) * strip * 2.8;

      // Deep lower bounce
      col += vec3(0.015, 0.03, 0.09) * smoothstep(-0.1, -1.0, d.y);
      return col;
    }

    vec3 aces(vec3 x) {
      return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
    }

    void main() {
      vec2 uv = (gl_FragCoord.xy * 2.0 - u_res) / min(u_res.x, u_res.y);
      vec3 ro = vec3(0.0, 0.0, 4.35);
      vec3 rd = normalize(vec3(uv * 0.88, -2.25));

      float orbit = sin(u_time * 0.12) * 0.2 + u_mouse.x * 0.3;
      ro.xz = rot(orbit) * ro.xz;
      rd.xz = rot(orbit) * rd.xz;

      float pitch = -u_mouse.y * 0.12 + 0.06;
      ro.yz = rot(pitch) * ro.yz;
      rd.yz = rot(pitch) * rd.yz;

      float t = 0.0;
      float hit = 0.0;
      float glow = 0.0;

      for (int i = 0; i < 92; i++) {
        vec3 p = ro + rd * t;
        float d = map(p);
        glow += 0.014 / (0.12 + d * d * 18.0);
        if (d < 0.0013) {
          hit = 1.0;
          break;
        }
        t += d * 0.8;
        if (t > 8.0) break;
      }

      if (hit > 0.5) {
        vec3 p = ro + rd * t;
        vec3 n = calcNormal(p);
        vec3 v = -rd;
        float fres = pow(1.0 - max(dot(n, v), 0.0), 4.0);

        vec3 refl = env(reflect(rd, n));
        vec3 col = refl * 0.8;
        col *= 0.72 + 0.28 * smoothstep(-0.9, 0.7, reflect(rd, n).y);

        // Secondary reflection adds a liquid, multi-layered shimmer
        col += env(reflect(rd, normalize(n + 0.018 * vec3(sin(p.y * 9.0 + p.x * 3.0), 0.0, cos(p.z * 8.0))))) * 0.26;

        // Blue fresnel edge
        col += vec3(0.03, 0.13, 0.8) * fres * 1.55;

        // Thin-film iridescence
        vec3 irid = 0.5 + 0.5 * cos(6.2831 * (fres * 1.4 + vec3(0.0, 0.33, 0.67)));
        col += vec3(0.42, 0.58, 1.0) * irid * fres * 0.38;

        // Studio speculars
        vec3 l1 = normalize(vec3(-0.5, 0.85, 0.7));
        vec3 h1 = normalize(l1 + v);
        col += vec3(1.0) * pow(max(dot(n, h1), 0.0), 170.0) * 2.6;

        vec3 l2 = normalize(vec3(0.85, -0.1, 0.4));
        vec3 h2 = normalize(l2 + v);
        col += vec3(0.07, 0.26, 1.0) * pow(max(dot(n, h2), 0.0), 24.0) * 1.15;

        col = aces(col * 1.05);
        gl_FragColor = vec4(col, 1.0);
        return;
      }

      // Soft volumetric halo around the sculpture (premultiplied alpha)
      float alpha = clamp(glow * 0.015, 0.0, 0.34);
      vec3 halo = aces(vec3(0.012, 0.042, 0.2) * min(glow * 0.014, 0.7));
      gl_FragColor = vec4(halo * alpha, alpha);
    }
  `;

  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const message = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(message || 'Shader compilation failed');
    }
    return shader;
  }

  let program;
  try {
    const vertexShader = compile(gl.VERTEX_SHADER, vertexSource);
    const fragmentShader = compile(gl.FRAGMENT_SHADER, fragmentSource);
    program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) || 'Program link failed');
    }
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
  } catch (error) {
    visual.classList.add('is-fallback');
    return;
  }

  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

  const positionLocation = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(positionLocation);
  gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

  const resLocation = gl.getUniformLocation(program, 'u_res');
  const timeLocation = gl.getUniformLocation(program, 'u_time');
  const mouseLocation = gl.getUniformLocation(program, 'u_mouse');

  const state = {
    width: 0,
    height: 0,
    dpr: 1,
    time: 2.4,
    lastTimestamp: 0,
    visible: !('IntersectionObserver' in window),
    rafId: 0,
    mouseX: 0,
    mouseY: 0,
    targetX: 0,
    targetY: 0,
    hasPointer: false,
  };

  gl.clearColor(0, 0, 0, 0);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const cssSize = Math.min(rect.width, rect.height);
    if (!cssSize) return;

    const cap = isSmallScreen ? 820 : 1220;
    const maxDpr = isSmallScreen ? 1.35 : 1.6;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const pixelSize = Math.max(320, Math.min(cap, Math.round(cssSize * dpr)));

    if (pixelSize === state.width && pixelSize === state.height) return;

    state.width = pixelSize;
    state.height = pixelSize;
    state.dpr = dpr;
    canvas.width = pixelSize;
    canvas.height = pixelSize;
    gl.viewport(0, 0, pixelSize, pixelSize);
  }

  function draw(timestamp) {
    const time = reducedMotion ? 2.4 : state.time;

    // Ease camera toward pointer for a weighted, physical feel.
    if (!reducedMotion) {
      state.mouseX += (state.targetX - state.mouseX) * 0.055;
      state.mouseY += (state.targetY - state.mouseY) * 0.055;
    }

    gl.uniform2f(resLocation, state.width, state.height);
    gl.uniform1f(timeLocation, time);
    gl.uniform2f(mouseLocation, state.mouseX, state.mouseY);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    if (timestamp !== undefined) state.lastTimestamp = timestamp;
  }

  function frame(timestamp) {
    if (!state.visible || document.hidden || reducedMotion) {
      state.rafId = 0;
      return;
    }

    if (!state.lastTimestamp) state.lastTimestamp = timestamp;
    const delta = Math.min(0.05, (timestamp - state.lastTimestamp) / 1000);
    state.lastTimestamp = timestamp;
    state.time += delta * 0.72;

    draw();
    state.rafId = window.requestAnimationFrame(frame);
  }

  function start() {
    if (reducedMotion || state.rafId || !state.visible || document.hidden) return;
    state.lastTimestamp = 0;
    state.rafId = window.requestAnimationFrame(frame);
  }

  function stop() {
    if (!state.rafId) return;
    window.cancelAnimationFrame(state.rafId);
    state.rafId = 0;
  }

  function handleResize() {
    resize();
    if (reducedMotion || !state.visible) draw();
  }

  // Pointer camera interaction
  if (!reducedMotion) {
    window.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType === 'touch') return;
        state.hasPointer = true;
        state.targetX = (event.clientX / window.innerWidth - 0.5) * 2;
        state.targetY = (event.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true }
    );

    document.addEventListener('pointerleave', () => {
      state.targetX = 0;
      state.targetY = 0;
    });
  }

  resize();
  if (gl.getError && !state.width) {
    visual.classList.add('is-fallback');
    return;
  }
  draw();

  if (!reducedMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          state.visible = entry.isIntersecting;
          if (state.visible) start();
          else stop();
        });
      },
      { threshold: 0.01 }
    );
    observer.observe(visual);
  } else {
    state.visible = true;
    start();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(handleResize, 120);
  });

  canvas.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault();
      stop();
      visual.classList.add('is-fallback');
    },
    false
  );

  // Expose a tiny debug hook for visual testing (does not affect normal use).
  window.__irlecHero = {
    stop,
    start,
    drawAt(time) {
      state.time = time;
      draw();
    },
  };
})();
