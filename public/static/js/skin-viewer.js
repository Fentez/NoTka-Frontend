/* 3D skin on the profile (skinview3d), a 2D picture when it cannot run. */
function initSkinViewer(nick) {
  const canvas = document.getElementById("skin_container");
  if (!canvas) return;

  const wrapper = canvas.parentElement;
  const encodedNick = encodeURIComponent(nick);
  const btnWalk = document.getElementById("btn-walk");
  const btnRotate = document.getElementById("btn-rotate");

  const showFallback = () => {
    const img = document.createElement("img");
    img.className = "skin-fallback";
    img.src = `https://mc-heads.net/body/${encodedNick}/300`;
    img.alt = `Скін гравця ${nick}`;
    canvas.replaceWith(img);
    [btnWalk, btnRotate].forEach((btn) => {
      if (btn) btn.disabled = true;
    });
  };

  let viewer;
  try {
    if (!window.skinview3d) throw new Error("skinview3d is not loaded");
    viewer = new skinview3d.SkinViewer({
      canvas,
      width: wrapper.clientWidth,
      height: wrapper.clientHeight,
    });
  } catch (err) {
    console.warn("3D skin viewer unavailable:", err);
    showFallback();
    return;
  }

  viewer.loadSkin(`https://mc-heads.net/skin/${encodedNick}`).catch((err) => {
    console.warn("Failed to load skin:", err);
  });

  viewer.camera.position.set(35, 20, 50);
  viewer.zoom = 0.85;
  viewer.autoRotate = false;

  const startWalking = () => {
    viewer.animation = new skinview3d.WalkingAnimation();
    viewer.animation.speed = 0.6;
  };
  startWalking();

  if ("ResizeObserver" in window) {
    new ResizeObserver(() => viewer.setSize(wrapper.clientWidth, wrapper.clientHeight)).observe(wrapper);
  }

  if (btnWalk) {
    btnWalk.addEventListener("click", () => {
      const walking = !btnWalk.classList.contains("active");
      btnWalk.classList.toggle("active", walking);
      btnWalk.setAttribute("aria-pressed", String(walking));
      if (walking) {
        startWalking();
      } else {
        viewer.animation = null;
      }
    });
  }

  if (btnRotate) {
    btnRotate.addEventListener("click", () => {
      const rotating = !btnRotate.classList.contains("active");
      btnRotate.classList.toggle("active", rotating);
      btnRotate.setAttribute("aria-pressed", String(rotating));
      viewer.autoRotate = rotating;
    });
  }
}
