/** The drop-in snow + unwrap effect: copied from Tab 1, and shipped in the Craft Pack as snow-unwrap.html. */
export const SNOW_SNIPPET = `<!-- Snow + unwrap, by Big NIFS (bignifs.vercel.app). No libraries. Free to use. -->
<button class="bn-gift" type="button" aria-label="Unwrap">
  <span class="bn-lid"></span><span class="bn-box"></span>
</button>
<canvas class="bn-snow" aria-hidden="true"></canvas>

<style>
  .bn-snow { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 60; }
  .bn-gift { position: relative; width: 72px; height: 72px; border: 0; background: none; cursor: pointer; }
  .bn-box, .bn-lid { position: absolute; left: 50%; translate: -50% 0; border-radius: 6px;
    background: linear-gradient(90deg, transparent 42%, #FFD233 42% 58%, transparent 58%), #C8373C; }
  .bn-box { bottom: 0; width: 56px; height: 40px; }
  .bn-lid { bottom: 38px; width: 64px; height: 14px; background-color: #9E262C;
    transition: transform .55s cubic-bezier(.2, .9, .3, 1.35); }
  .bn-gift.is-open .bn-lid { transform: translateY(-26px) rotate(-16deg); }
  @media (prefers-reduced-motion: reduce) { .bn-lid { transition: none; } .bn-snow { display: none; } }
</style>

<script>
  (() => {
    const gift = document.querySelector(".bn-gift");
    gift.addEventListener("click", () => gift.classList.toggle("is-open"));

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = document.querySelector(".bn-snow"), x = c.getContext("2d");
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    let w, h, flakes;
    const size = () => {
      w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr;
      flakes = Array.from({ length: Math.round(innerWidth / 18) }, () => ({
        x: Math.random() * w, y: Math.random() * h, r: (1 + Math.random() * 2.4) * dpr,
        s: (0.4 + Math.random() * 0.9) * dpr, d: Math.random() * Math.PI * 2,
      }));
    };
    size(); addEventListener("resize", size);
    const tick = () => {
      if (!document.hidden) {
        x.clearRect(0, 0, w, h); x.fillStyle = "rgba(255,255,255,.8)"; x.beginPath();
        for (const f of flakes) {
          f.y += f.s; f.d += 0.01; f.x += Math.sin(f.d) * 0.4 * dpr;
          if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
          x.moveTo(f.x, f.y); x.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        }
        x.fill();
      }
      requestAnimationFrame(tick);
    };
    tick();
  })();
</script>
`;
