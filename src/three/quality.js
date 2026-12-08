const WEAK = /swiftshader|llvmpipe|basic render|intel.*(hd graphics|uhd)|mali-[gt][0-7]|adreno.*[1-5]\d\d/i;

export function detect(renderer) {
  const gl = renderer.getContext();
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  const mobile = matchMedia('(max-width: 999px), (pointer: coarse)').matches;
  const weak = WEAK.test(gpu);
  return {
    cheap: mobile || weak,
    dpr: Math.min(devicePixelRatio, mobile ? 1.5 : 2),
    packets: mobile ? 120 : 400,
    bloom: !mobile && !weak && (navigator.hardwareConcurrency || 2) >= 4,
  };
}

// Chama lower() quando a média de 60 quadros passa de 20 ms.
export function watch(lower) {
  let last = 0;
  let sum = 0;
  let n = 0;
  return {
    frame(now) {
      const dt = now - last;
      last = now;
      if (dt > 200) return; // aba voltou, ou o núcleo estava fora de cena
      sum += dt;
      if (++n < 60) return;
      if (sum / n > 20) lower();
      sum = n = 0;
    },
  };
}
