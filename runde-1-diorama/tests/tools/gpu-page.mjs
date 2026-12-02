/** Install before navigation. Logs events rather than hiding startup errors. */
export async function watchGpuPage(page) {
  await page.addInitScript(() => {
    const events = [];
    const contexts = [];
    const watched = new WeakSet();
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      const gl = getContext.call(this, type, ...args);
      if (gl && /^(webgl2?|experimental-webgl)$/.test(type) && !watched.has(this)) {
        watched.add(this);
        const id = contexts.push(gl) - 1;
        for (const kind of ['lost', 'restored']) this.addEventListener(`webglcontext${kind}`, event => {
          if (kind === 'lost') event.preventDefault();
          events.push({ id, kind, ms: Math.round(performance.now()), message: event.statusMessage || '' });
        });
      }
      return gl;
    };
    window.__gpuPage = { events, contexts, since: performance.now() };
  });
}

/** Wait for the app's first real frame and a quiet period after restoration.
 * Manual-clock callers can advance their scene with `tick` while waiting. */
export async function waitForGpuPage(page, { quietMs = 2000, timeoutMs = 30000, tick } = {}) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (tick) await tick(page);
    const state = await page.evaluate(quietMs => {
      const gpu = window.__gpuPage, renderer = window.__SHIPIT_TUNE__?.renderer;
      if (!gpu) throw Error('watchGpuPage muss vor Navigation installiert sein');
      const gl = renderer?.getContext() ?? gpu.contexts[0];
      const events = gpu.events.filter(e => gpu.contexts[e.id] === gl);
      const hasFrame = renderer ? renderer.info.render.calls > 0 : Boolean(gl);
      const last = events.at(-1);
      return { ready: Boolean(gl && hasFrame && !gl.isContextLost() && last?.kind !== 'lost' &&
        performance.now() - (last?.ms ?? gpu.since) >= quietMs), events };
    }, quietMs);
    if (state.ready) return state.events;
    await new Promise(resolve => setTimeout(resolve, 125));
  }
  throw Error(`WebGL nach ${timeoutMs} ms nicht stabil`);
}
