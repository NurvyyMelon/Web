/**
 * Entry point: menghubungkan PixelWorld dan PixelUI lalu menjalankan game loop.
 */
(function () {
  window.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("world-canvas");
    window.PixelUI.init();
    window.PixelWorld.init(canvas, {
      onInteract: (npc) => window.PixelUI.openNpcModal(npc),
      onNearbyChange: (npc) => window.PixelUI.handleNearbyChange(npc),
      onPropInteract: (propId) => window.PixelUI.handlePropInteract(propId),
      onTimeChange: (mode) => window.PixelUI.handleTimeChange(mode)
    });

    let lastTime = performance.now();
    function loop(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      window.PixelWorld.update(dt);
      window.PixelWorld.render();
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  });
})();
