/* ============================================================================
   FOODIE RESORT & CRAFTED CELEBRATION — VANILLA JAVASCRIPT CONTROLLER
   Includes:
   - Preloader curtain & Lucide icon initialization
   - Lenis smooth scrolling + GSAP ScrollTrigger animations
   - Three.js interactive 3D swimming pool water shaders & ambient light motes
   - Reusable video players with single-channel sound & Mute/Unmute below each video
   - 3D perspective Events carousel
   - Gallery category filter + keyboard-navigable Lightbox
   - Concierge inquiry form (Email mailto, WhatsApp composer, Copy summary)
   ============================================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Initialize Lucide Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Footer Copyright Year
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // 2. Luxury Curtain Preloader
  const preloader = document.getElementById('luxury-preloader');
  if (preloader) {
    setTimeout(() => {
      preloader.classList.add('is-done');
    }, prefersReducedMotion ? 10 : 1200);
  }

  // 3. Lenis Smooth Scrolling + GSAP ScrollTrigger Integration
  let lenisInstance = null;
  if (!prefersReducedMotion && window.Lenis) {
    lenisInstance = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    if (window.gsap && window.ScrollTrigger) {
      lenisInstance.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => {
        lenisInstance.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenisInstance.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }

  function scrollToTarget(selector) {
    const target = document.querySelector(selector);
    if (!target) return;
    if (lenisInstance) {
      lenisInstance.scrollTo(target, { offset: -68 });
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  // 4. Sticky Header, Scroll Progress Bar & Mobile Drawer
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress');
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const iconOpen = document.getElementById('menu-icon-open');
  const iconClose = document.getElementById('menu-icon-close');

  function updateScrollUI() {
    const scrollY = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle('scrolled', scrollY > 48);
    }
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
  }
  updateScrollUI();
  window.addEventListener('scroll', updateScrollUI, { passive: true });

  function setMobileDrawer(open) {
    if (!mobileDrawer) return;
    mobileDrawer.classList.toggle('open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    if (mobileToggle) mobileToggle.setAttribute('aria-expanded', String(open));
    if (iconOpen && iconClose) {
      iconOpen.classList.toggle('hidden', open);
      iconClose.classList.toggle('hidden', !open);
    }
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer && mobileDrawer.classList.contains('open');
      setMobileDrawer(!isOpen);
    });
  }

  // Delegate navigation clicks
  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const target = el.getAttribute('data-nav');
      setMobileDrawer(false);
      scrollToTarget(target);
    });
  });

  // Delegate booking CTA clicks (pre-fills Event Type & scrolls to #contact)
  const eventSelect = document.getElementById('eventType');
  document.querySelectorAll('[data-book]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const topic = btn.getAttribute('data-book');
      if (eventSelect && topic) {
        eventSelect.value = topic;
      }
      setMobileDrawer(false);
      scrollToTarget('#contact');
    });
  });

  // 5. Desktop Luxury Cursor Ring
  const cursorRing = document.getElementById('luxury-cursor');
  if (
    cursorRing &&
    !prefersReducedMotion &&
    window.matchMedia('(pointer: fine)').matches
  ) {
    cursorRing.classList.add('active');
    window.addEventListener(
      'mousemove',
      (e) => {
        const isHover = Boolean(
          e.target.closest('a, button, article, input, select, textarea, .event-3d-card')
        );
        cursorRing.classList.toggle('is-hover', isHover);
        const offset = isHover ? 22 : 14;
        cursorRing.style.transform = `translate3d(${e.clientX - offset}px, ${
          e.clientY - offset
        }px, 0)`;
      },
      { passive: true }
    );
  }

  // 6. 3D Perspective Tilt Cards
  if (!prefersReducedMotion) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 8;
        const ry = (px - 0.5) * 8;
        card.style.transform = `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg)';
      });
    });
  }

  // 7. GSAP ScrollTrigger Reveals
  if (!prefersReducedMotion && window.gsap && window.ScrollTrigger) {
    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);

    gsap.from('.hero-reveal', {
      y: 34,
      opacity: 0,
      duration: 1.05,
      stagger: 0.13,
      ease: 'power3.out',
      delay: 0.9,
    });

    const heroContent = document.getElementById('hero-content');
    if (heroContent) {
      gsap.to(heroContent, {
        y: 85,
        opacity: 0.15,
        ease: 'none',
        scrollTrigger: {
          trigger: '#home',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }

    gsap.utils.toArray('.reveal-up').forEach((el) => {
      gsap.from(el, {
        y: 28,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 84%', once: true },
      });
    });

    gsap.utils.toArray('.reveal-curtain').forEach((el) => {
      gsap.from(el, {
        clipPath: 'inset(8% 0% 8% 0%)',
        duration: 1.15,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 80%', once: true },
      });
    });
  }

  // 8. Three.js Interactive 3D Pool Water Shader (Hero + Swimming Pool)
  function initWaterCanvas(containerId, canvasId) {
    const container = document.getElementById(containerId);
    const canvas = document.getElementById(canvasId);
    if (!container || !canvas || prefersReducedMotion || !window.THREE) {
      const fb = container && container.querySelector('.water-fallback');
      if (fb) fb.style.display = 'block';
      return;
    }

    try {
      const THREE = window.THREE;
      const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
      camera.position.set(0, 2.2, 4.8);

      const uniforms = {
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
        uPointerStrength: { value: 0.35 },
      };

      const waterMaterial = new THREE.ShaderMaterial({
        uniforms,
        transparent: true,
        depthWrite: false,
        vertexShader: `
          uniform float uTime;
          uniform vec2 uPointer;
          uniform float uPointerStrength;
          varying vec2 vUv;
          varying float vElevation;

          void main() {
            vUv = uv;
            vec3 pos = position;
            float wave1 = sin(pos.x * 1.45 + uTime * 0.85) * cos(pos.y * 1.15 + uTime * 0.65) * 0.14;
            float wave2 = sin(pos.x * 2.8 - uTime * 1.1 + pos.y * 2.1) * 0.065;
            float wave3 = cos(pos.y * 3.6 + uTime * 1.35) * 0.035;
            float dist = distance(uv, uPointer);
            float ripple = sin(dist * 28.0 - uTime * 5.2) * exp(-dist * 5.5) * 0.22 * uPointerStrength;
            float elevation = wave1 + wave2 + wave3 + ripple;
            pos.z += elevation;
            vElevation = elevation;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec2 uPointer;
          varying vec2 vUv;
          varying float vElevation;

          float caustic(vec2 uv, float t) {
            vec2 p = uv * 7.5;
            float c1 = sin(p.x + sin(p.y + t * 0.9)) + cos(p.y + cos(p.x - t * 0.7));
            float c2 = sin(p.x * 1.7 - t * 0.6 + cos(p.y * 1.4)) + cos(p.y * 1.6 + t * 0.8);
            return smoothstep(0.95, 2.2, abs(c1 + c2) * 0.65);
          }

          void main() {
            vec3 coastalTeal = vec3(0.094, 0.306, 0.353);
            vec3 aquaBlue = vec3(0.196, 0.659, 0.808);
            vec3 sunGold = vec3(0.831, 0.608, 0.165);
            vec3 warmCoral = vec3(1.000, 0.353, 0.306);

            float c = caustic(vUv + vec2(vElevation * 0.35), uTime * 0.75);
            float crest = smoothstep(-0.12, 0.22, vElevation);

            vec3 waterColor = mix(coastalTeal, aquaBlue, 0.38 + crest * 0.48);
            waterColor += aquaBlue * c * 0.42;

            float goldShimmer = pow(max(0.0, crest), 2.8) * (0.35 + 0.65 * c);
            waterColor = mix(waterColor, sunGold, goldShimmer * 0.36);

            float pointerGlow = exp(-distance(vUv, uPointer) * 4.2) * 0.25;
            waterColor = mix(waterColor, warmCoral, pointerGlow * 0.35);

            float edgeFade = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x) *
                             smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.75, vUv.y);

            gl_FragColor = vec4(waterColor, 0.78 * (0.45 + 0.55 * edgeFade));
          }
        `,
      });

      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 9, 84, 56),
        waterMaterial
      );
      plane.rotation.x = -Math.PI / 2.35;
      plane.position.y = -0.35;
      scene.add(plane);

      // Floating Golden & Aqua Water Motes
      const moteCount = 46;
      const posArr = new Float32Array(moteCount * 3);
      const colArr = new Float32Array(moteCount * 3);
      const gold = new THREE.Color('#D49B2A');
      const aqua = new THREE.Color('#55C9D8');
      for (let i = 0; i < moteCount; i++) {
        posArr[i * 3] = (Math.random() - 0.5) * 11;
        posArr[i * 3 + 1] = Math.random() * 2.2 - 0.1;
        posArr[i * 3 + 2] = (Math.random() - 0.5) * 4;
        const c = i % 2 === 0 ? gold : aqua;
        colArr[i * 3] = c.r;
        colArr[i * 3 + 1] = c.g;
        colArr[i * 3 + 2] = c.b;
      }
      const moteGeo = new THREE.BufferGeometry();
      moteGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
      moteGeo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
      const motes = new THREE.Points(
        moteGeo,
        new THREE.PointsMaterial({
          size: 0.06,
          vertexColors: true,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
        })
      );
      scene.add(motes);

      const pointerTarget = { x: 0.5, y: 0.5, active: false };
      container.addEventListener('pointermove', (e) => {
        const rect = container.getBoundingClientRect();
        pointerTarget.x = (e.clientX - rect.left) / rect.width;
        pointerTarget.y = 1 - (e.clientY - rect.top) / rect.height;
        pointerTarget.active = true;
      });
      container.addEventListener('pointerleave', () => {
        pointerTarget.active = false;
      });

      function resize() {
        const w = container.clientWidth || 1;
        const h = container.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      resize();
      window.addEventListener('resize', resize);

      const clock = new THREE.Clock();
      function animate() {
        const t = clock.getElapsedTime();
        uniforms.uTime.value = t;
        uniforms.uPointer.value.lerp(
          new THREE.Vector2(pointerTarget.x, pointerTarget.y),
          0.08
        );
        const desired = pointerTarget.active ? 1.15 : 0.35;
        uniforms.uPointerStrength.value +=
          (desired - uniforms.uPointerStrength.value) * 0.06;
        motes.rotation.y = Math.sin(t * 0.12) * 0.08;
        motes.position.y = Math.sin(t * 0.45) * 0.12;
        renderer.render(scene, camera);
        requestAnimationFrame(animate);
      }
      animate();
    } catch {
      const fb = container.querySelector('.water-fallback');
      if (fb) fb.style.display = 'block';
    }
  }

  initWaterCanvas('hero-water-zone', 'hero-water-canvas');
  initWaterCanvas('pool-water-zone', 'pool-water-canvas');

  // 9. Reusable Luxury Video Player Builder (Mute / Unmute Directly Underneath)
  let videoIdCounter = 0;

  function mountVideoPlayer(hostEl, config) {
    const id = `vid-inst-${++videoIdCounter}`;
    const {
      src,
      poster,
      title,
      category,
      aspect = 'aspect-9-16',
      rotateDeg = 0,
    } = config;

    const isRotated = Number(rotateDeg) === -90 || Number(rotateDeg) === 90;

    hostEl.innerHTML = `
      <div class="video-stage ${aspect}">
        <video
          src="${src}"
          poster="${poster || ''}"
          autoplay
          loop
          muted
          playsinline
          preload="metadata"
          class="${isRotated ? 'rotated-neg-90' : ''}"
        ></video>
        ${category ? `<div class="video-cat-badge">${category}</div>` : ''}
        <div class="video-sound-badge hidden" data-sound-badge>
          <i data-lucide="volume-2" class="icon-xs"></i>
          <span>Sound On</span>
        </div>
      </div>
      <div class="video-control-bar">
        <div class="video-meta">
          ${title ? `<p class="video-title">${title}</p>` : ''}
          <p class="video-status" data-status-text>Tap Unmute for sound</p>
        </div>
        <div class="video-btns">
          <button type="button" class="btn-play-circle" data-play-btn aria-label="Pause video">
            <i data-lucide="pause" class="icon-xs"></i>
          </button>
          <button type="button" class="btn-mute-toggle" data-mute-btn aria-label="Unmute video">
            <i data-lucide="volume-x" class="icon-xs"></i>
            <span>Unmute</span>
          </button>
        </div>
      </div>
    `;

    const video = hostEl.querySelector('video');
    const playBtn = hostEl.querySelector('[data-play-btn]');
    const muteBtn = hostEl.querySelector('[data-mute-btn]');
    const soundBadge = hostEl.querySelector('[data-sound-badge]');
    const statusText = hostEl.querySelector('[data-status-text]');

    function syncIcons() {
      if (window.lucide) window.lucide.createIcons({ attrs: { class: 'icon-xs' }, nameAttr: 'data-lucide' });
    }

    function updateMuteUI(muted) {
      muteBtn.classList.toggle('is-unmuted', !muted);
      muteBtn.setAttribute('aria-label', muted ? 'Unmute video' : 'Mute video');
      muteBtn.innerHTML = muted
        ? '<i data-lucide="volume-x" class="icon-xs"></i><span>Unmute</span>'
        : '<i data-lucide="volume-2" class="icon-xs"></i><span>Mute</span>';
      if (soundBadge) soundBadge.classList.toggle('hidden', muted);
      if (statusText) statusText.textContent = muted ? 'Tap Unmute for sound' : 'Audio playing';
      syncIcons();
    }

    function updatePlayUI(playing) {
      playBtn.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
      playBtn.innerHTML = playing
        ? '<i data-lucide="pause" class="icon-xs"></i>'
        : '<i data-lucide="play" class="icon-xs"></i>';
      syncIcons();
    }

    muteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const nextMuted = !video.muted;
      video.muted = nextMuted;
      updateMuteUI(nextMuted);

      if (!nextMuted) {
        window.dispatchEvent(new CustomEvent('foodie-video-unmute', { detail: id }));
        if (video.paused) {
          video.play().then(() => updatePlayUI(true)).catch(() => {});
        }
      }
    });

    playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (video.paused) {
        video.play().then(() => updatePlayUI(true)).catch(() => {});
      } else {
        video.pause();
        updatePlayUI(false);
      }
    });

    window.addEventListener('foodie-video-unmute', (e) => {
      if (e.detail !== id && !video.muted) {
        video.muted = true;
        updateMuteUI(true);
      }
    });

    syncIcons();
  }

  // Mount static section video cards
  document.querySelectorAll('[data-video-player]').forEach((host) => {
    mountVideoPlayer(host, {
      src: host.getAttribute('data-src'),
      poster: host.getAttribute('data-poster'),
      title: host.getAttribute('data-title'),
      category: host.getAttribute('data-category'),
      aspect: host.getAttribute('data-aspect') || 'aspect-9-16',
      rotateDeg: host.getAttribute('data-rotate') || 0,
    });
  });

  // 10. Swimming Pool Experience Mode Tabs
  const POOL_MODES = {
    leisure: {
      title: 'Crystal Aqua Waters & Cabana Serenity',
      desc: 'Immerse yourself in expansive aqua-blue waters bordered by sunlit marble decks, shaded loungers, and open-air pavilions designed for unhurried resort relaxation.',
      img: './media/swimming-pool.jpg',
      alt: 'Aqua blue luxury swimming pool surrounded by cabanas and stone terraces',
    },
    family: {
      title: 'Shared Afternoons for Every Generation',
      desc: 'Spacious poolside seating and welcoming surroundings make it effortless for families and close groups to gather, unwind, and enjoy full days together by the water.',
      img: './media/gallery-pool-party.jpg',
      alt: 'Poolside celebration lounge with crystal clear aqua water reflections',
    },
    party: {
      title: 'Sun-Kissed Beats & Twilight Reflections',
      desc: 'Transform the deck into an energetic private celebration with curated music, vibrant coral-and-gold poolside styling, and illuminated evening ambiance.',
      img: './media/birthday-party.jpg',
      alt: 'Bespoke poolside birthday celebration beside glowing pool',
    },
  };

  const poolModeImg = document.getElementById('pool-mode-img');
  const poolModeTitle = document.getElementById('pool-mode-title');
  const poolModeDesc = document.getElementById('pool-mode-desc');

  document.querySelectorAll('[data-pool-mode]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const modeKey = tab.getAttribute('data-pool-mode');
      const data = POOL_MODES[modeKey];
      if (!data) return;

      document.querySelectorAll('[data-pool-mode]').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');

      if (poolModeImg) {
        poolModeImg.src = data.img;
        poolModeImg.alt = data.alt;
      }
      if (poolModeTitle) poolModeTitle.textContent = data.title;
      if (poolModeDesc) poolModeDesc.textContent = data.desc;
    });
  });

  // 11. Interactive 3D Events Perspective Carousel
  const EVENT_TYPES = [
    {
      label: 'Corporate Events',
      bookingValue: 'Corporate Event',
      title: 'Executive Retreats & Gala Evenings',
      desc: 'Host leadership offsites, team celebrations, and distinguished client evenings in an inspiring resort setting away from city routine.',
      image: './media/events-celebration.jpg',
    },
    {
      label: 'Private Parties',
      bookingValue: 'Private Party',
      title: 'Curated Twilight Soirées',
      desc: 'Reserve dedicated poolside decks or indoor-outdoor lounges for intimate cocktail nights, reunions, and private music gatherings.',
      image: './media/gallery-pool-party.jpg',
    },
    {
      label: 'Family Functions',
      bookingValue: 'Family Function',
      title: 'Warm Multi-Generational Gatherings',
      desc: 'Celebrate anniversaries, naming ceremonies, and milestone family get-togethers with comfortable spaces and generous hospitality.',
      image: './media/foodie-resort-panoramic.jpg',
    },
    {
      label: 'Pre-Wedding Events',
      bookingValue: 'Pre-Wedding Celebration',
      title: 'Haldi, Mehendi & Sangeet Nights',
      desc: 'Transition from vibrant sunlit poolside rituals to starlit sangeet stages framed by warm lanterns and custom decor.',
      image: './media/gallery-wedding-details.jpg',
    },
    {
      label: 'Custom Celebrations',
      bookingValue: 'Custom Celebration',
      title: 'Bespoke Occasions Crafted Around You',
      desc: 'Have a unique celebration in mind? Our grounds adapt gracefully to custom themes, curated dining formats, and tailored layouts.',
      image: './media/foodie-pyramid-hall.jpg',
    },
  ];

  const eventsStage = document.getElementById('events-3d-stage');
  const evtLabelEl = document.getElementById('event-detail-label');
  const evtTitleEl = document.getElementById('event-detail-title');
  const evtDescEl = document.getElementById('event-detail-desc');
  const evtInquireBtn = document.getElementById('event-inquire-btn');
  let activeEventIdx = 0;

  if (eventsStage) {
    EVENT_TYPES.forEach((evt, idx) => {
      const card = document.createElement('div');
      card.className = 'event-3d-card';
      card.innerHTML = `
        <img src="${evt.image}" alt="${evt.title}" loading="lazy" />
        <div class="event-3d-overlay"></div>
        <span class="event-3d-label">${evt.label}</span>
      `;
      card.addEventListener('click', () => setActiveEvent(idx));
      eventsStage.appendChild(card);
    });
  }

  function setActiveEvent(idx) {
    activeEventIdx = idx;
    const total = EVENT_TYPES.length;
    const evt = EVENT_TYPES[idx];

    document.querySelectorAll('.event-pill').forEach((pill, i) => {
      pill.classList.toggle('active', i === idx);
    });

    if (evtLabelEl) evtLabelEl.textContent = evt.label;
    if (evtTitleEl) evtTitleEl.textContent = evt.title;
    if (evtDescEl) evtDescEl.textContent = evt.desc;

    if (eventsStage) {
      const cards = eventsStage.querySelectorAll('.event-3d-card');
      cards.forEach((card, i) => {
        let diff = i - idx;
        if (diff > total / 2) diff -= total;
        if (diff < -total / 2) diff += total;

        const absDiff = Math.abs(diff);
        const translateX = diff * 210;
        const translateZ = -absDiff * 130;
        const rotateY = -diff * 22;
        const scale = diff === 0 ? 1.06 : Math.max(0.74, 1 - absDiff * 0.14);

        card.classList.toggle('active', diff === 0);
        card.style.zIndex = String(20 - absDiff);
        card.style.opacity = absDiff > 2 ? '0' : String(Math.max(0.45, 1 - absDiff * 0.25));
        card.style.transform = `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`;
      });
    }
  }

  document.querySelectorAll('.event-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      const idx = Number(pill.getAttribute('data-event-index') || 0);
      setActiveEvent(idx);
    });
  });

  if (evtInquireBtn) {
    evtInquireBtn.addEventListener('click', () => {
      const topic = EVENT_TYPES[activeEventIdx].bookingValue;
      if (eventSelect) eventSelect.value = topic;
      scrollToTarget('#contact');
    });
  }
  setActiveEvent(0);

  // 12. Gallery (All 7 Videos + Masonry Photography + Category Filters + Lightbox)
  const RESORT_VIDEOS = [
    {
      id: 'vid-aerial-tour',
      title: 'Grand Resort, Swimming Pool & Wedding Tour',
      category: 'Wedding',
      src: './media/resort-video-1.mp4',
      poster: './media/foodie-resort-panoramic.jpg',
      aspect: 'wide',
      rotateDeg: -90,
    },
    {
      id: 'vid-birthday-celebration',
      title: 'Poolside Birthday Party & Live Catering',
      category: 'Birthday',
      src: './media/resort-video-2.mp4',
      poster: './media/birthday-party.jpg',
      aspect: 'portrait',
      rotateDeg: 0,
    },
    {
      id: 'vid-luxury-rooms',
      title: 'Sunlit Luxury Guest Suites & Stay',
      category: 'Resort',
      src: './media/resort-video-3.mp4',
      poster: './media/foodie-resort-wing.jpg',
      aspect: 'portrait',
      rotateDeg: 0,
    },
    {
      id: 'vid-venue-highlights',
      title: 'Celebrations, Family Poolside & Dining',
      category: 'Events',
      src: './media/resort-video-4.mp4',
      poster: './media/foodie-pyramid-hall.jpg',
      aspect: 'portrait',
      rotateDeg: 0,
    },
    {
      id: 'vid-pool-nature',
      title: 'Swimming Pool & Palm Sanctuary Escape',
      category: 'Pool',
      src: './media/resort-video-5.mp4',
      poster: './media/swimming-pool.jpg',
      aspect: 'portrait',
      rotateDeg: 0,
    },
    {
      id: 'vid-venue-walkthrough',
      title: 'Resort & Poolside Celebration Tour',
      category: 'Resort',
      src: './media/resort-video-6.mp4',
      poster: './media/foodie-resort-wing.jpg',
      aspect: 'portrait',
      rotateDeg: 0,
    },
    {
      id: 'vid-corporate-meet',
      title: 'Corporate Meets & Grand Lawn Conferences',
      category: 'Events',
      src: './media/resort-video-7.mp4',
      poster: './media/events-celebration.jpg',
      aspect: 'portrait',
      rotateDeg: 0,
    },
  ];

  const GALLERY_PHOTOS = [
    {
      id: 'gal-foodie-pano',
      title: 'Foodie Resort Campus & Estate',
      category: 'Resort',
      src: './media/foodie-resort-panoramic.jpg',
      aspect: 'aspect-16-10',
      caption: 'Our signature resort campus with the iconic pyramid dining landmark, palm groves, and celebration wings.',
    },
    {
      id: 'gal-foodie-pyramid',
      title: 'Foodie Signature Restaurant Landmark',
      category: 'Restaurant',
      src: './media/foodie-pyramid-hall.jpg',
      aspect: 'aspect-4-3',
      caption: 'Pure bhi, Hygienic bhi. — Iconic pyramid architecture welcoming families and food lovers.',
    },
    {
      id: 'gal-foodie-wing',
      title: 'Resort Cottages & Hospitality Wing',
      category: 'Resort',
      src: './media/foodie-resort-wing.jpg',
      aspect: 'aspect-4-3',
      caption: 'Tranquil resort pavilions and guest hospitality spaces bathed in golden-hour warmth.',
    },
    {
      id: 'gal-1',
      title: 'Twilight Pool Sanctuary',
      category: 'Pool',
      src: './media/hero-pool-resort.jpg',
      aspect: 'aspect-4-5',
      caption: 'Illuminated aqua waters framed by champagne-lit stone pavilions.',
    },
    {
      id: 'gal-2',
      title: 'Grand Floral Wedding Hall',
      category: 'Wedding',
      src: './media/wedding-hall.jpg',
      aspect: 'aspect-16-10',
      caption: 'Bespoke stage styling, cascading blooms, and warm architectural lighting.',
    },
    {
      id: 'gal-4',
      title: 'Candlelit Dining Pavilion',
      category: 'Restaurant',
      src: './media/restaurant-dining.jpg',
      aspect: 'aspect-4-5',
      caption: 'Curated multi-course hospitality for intimate dinners and family feasts.',
    },
    {
      id: 'gal-5',
      title: 'Aqua Cabana Deck',
      category: 'Pool',
      src: './media/swimming-pool.jpg',
      aspect: 'aspect-16-10',
      caption: 'Crystal-clear swimming pool crafted for leisure and lively pool parties.',
    },
    {
      id: 'gal-6',
      title: 'Poolside Birthday Soirée',
      category: 'Birthday',
      src: './media/birthday-party.jpg',
      aspect: 'aspect-4-3',
      caption: 'Milestone celebrations styled with coral and champagne accents.',
    },
    {
      id: 'gal-7',
      title: 'Evening Gala & Pre-Wedding Lounge',
      category: 'Events',
      src: './media/events-celebration.jpg',
      aspect: 'aspect-16-10',
      caption: 'Adaptable celebration grounds for corporate summits, sangeets, and receptions.',
    },
    {
      id: 'gal-10',
      title: 'Candlelit Ceremony Aisle',
      category: 'Wedding',
      src: './media/gallery-wedding-details.jpg',
      aspect: 'aspect-4-3',
      caption: 'Soft drapery, warm lanterns, and timeless vows beneath evening skies.',
    },
  ];

  const videosSection = document.getElementById('videos');
  const videosWideHost = document.getElementById('gallery-videos-wide');
  const videosGridHost = document.getElementById('gallery-videos-grid');
  const masonryHost = document.getElementById('gallery-masonry');

  let filteredPhotos = [...GALLERY_PHOTOS];
  let lightboxIndex = -1;

  function renderGallery(category) {
    const videos =
      category === 'All'
        ? RESORT_VIDEOS
        : RESORT_VIDEOS.filter((v) => v.category === category);

    filteredPhotos =
      category === 'All'
        ? GALLERY_PHOTOS
        : GALLERY_PHOTOS.filter((p) => p.category === category);

    if (videosSection) {
      videosSection.classList.toggle('hidden', videos.length === 0);
    }

    if (videosWideHost && videosGridHost) {
      videosWideHost.innerHTML = '';
      videosGridHost.innerHTML = '';

      videos
        .filter((v) => v.aspect === 'wide')
        .forEach((v) => {
          const card = document.createElement('div');
          card.className = 'video-card';
          mountVideoPlayer(card, { ...v, aspect: 'aspect-video' });
          videosWideHost.appendChild(card);
        });

      const portraitVids = videos.filter((v) => v.aspect === 'portrait');
      videosGridHost.classList.toggle('hidden', portraitVids.length === 0);
      portraitVids.forEach((v) => {
        const card = document.createElement('div');
        card.className = 'video-card';
        mountVideoPlayer(card, { ...v, aspect: 'aspect-9-16' });
        videosGridHost.appendChild(card);
      });
    }

    if (masonryHost) {
      masonryHost.innerHTML = '';
      filteredPhotos.forEach((item, idx) => {
        const article = document.createElement('article');
        article.className = `gallery-photo-card ${item.aspect}`;
        article.innerHTML = `
          <img src="${item.src}" alt="${item.title}" loading="lazy" />
          <div class="gallery-photo-overlay"></div>
          <div class="gallery-expand-btn"><i data-lucide="expand" class="icon-xs"></i></div>
          <div class="gallery-photo-caption">
            <span class="eyebrow-xs text-gold-light">${item.category}</span>
            <h3>${item.title}</h3>
            <p>${item.caption}</p>
          </div>
        `;
        article.addEventListener('click', () => openLightbox(idx));
        masonryHost.appendChild(article);
      });
    }

    if (window.lucide) window.lucide.createIcons();
  }

  document.querySelectorAll('[data-filter]').forEach((pill) => {
    pill.addEventListener('click', () => {
      const cat = pill.getAttribute('data-filter');
      document.querySelectorAll('[data-filter]').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      renderGallery(cat);
    });
  });

  // Lightbox Modal
  const lightbox = document.getElementById('gallery-lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCat = document.getElementById('lightbox-cat');
  const lbTitle = document.getElementById('lightbox-title');
  const lbCaption = document.getElementById('lightbox-caption');
  const lbCounter = document.getElementById('lightbox-counter');

  function openLightbox(idx) {
    if (!lightbox || !filteredPhotos[idx]) return;
    lightboxIndex = idx;
    const item = filteredPhotos[idx];
    lbImg.src = item.src;
    lbImg.alt = item.title;
    lbCat.textContent = item.category;
    lbTitle.textContent = item.title;
    lbCaption.textContent = item.caption;
    lbCounter.textContent = `${idx + 1} / ${filteredPhotos.length}`;
    lightbox.classList.remove('hidden');
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.add('hidden');
    lightboxIndex = -1;
  }

  function stepLightbox(dir) {
    if (lightboxIndex < 0 || filteredPhotos.length === 0) return;
    const next = (lightboxIndex + dir + filteredPhotos.length) % filteredPhotos.length;
    openLightbox(next);
  }

  document.getElementById('lightbox-close')?.addEventListener('click', closeLightbox);
  document.getElementById('lightbox-prev')?.addEventListener('click', (e) => {
    e.stopPropagation();
    stepLightbox(-1);
  });
  document.getElementById('lightbox-next')?.addEventListener('click', (e) => {
    e.stopPropagation();
    stepLightbox(1);
  });
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (lightbox && !lightbox.classList.contains('hidden')) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      if (e.key === 'ArrowRight') stepLightbox(1);
    }
  });

  renderGallery('All');

  // 13. Concierge Booking Form (Email + WhatsApp + Copy Summary)
  const form = document.getElementById('booking-form');
  const formError = document.getElementById('form-error');
  const formSuccess = document.getElementById('form-success');
  const copyBtn = document.getElementById('copy-summary-btn');
  const whatsappBtn = document.getElementById('whatsapp-btn');

  function getFormValues() {
    return {
      fullName: document.getElementById('fullName')?.value.trim() || '',
      phone: document.getElementById('phone')?.value.trim() || '',
      email: document.getElementById('email')?.value.trim() || '',
      eventType: document.getElementById('eventType')?.value || 'Wedding & Reception',
      eventDate: document.getElementById('eventDate')?.value || '',
      guests: document.getElementById('guests')?.value || '',
      message: document.getElementById('message')?.value.trim() || '',
    };
  }

  function buildInquirySummary(v) {
    return [
      'Resort & Celebration Inquiry — Foodie Resort / Crafted Celebration',
      `Full Name: ${v.fullName || 'Not provided'}`,
      `Phone Number: ${v.phone || 'Not provided'}`,
      `Email: ${v.email || 'Not provided'}`,
      `Event Type: ${v.eventType}`,
      `Event Date: ${v.eventDate || 'Flexible / To be discussed'}`,
      `Number of Guests: ${v.guests || 'To be confirmed'}`,
      `Message: ${v.message || 'Please share availability and booking details.'}`,
    ].join('\n');
  }

  function validateInquiry(v) {
    if (!v.fullName) {
      formError.textContent = 'Please enter your full name.';
      formError.classList.remove('hidden');
      return false;
    }
    if (!v.phone && !v.email) {
      formError.textContent =
        'Please provide either a phone number or email address so we can reach you.';
      formError.classList.remove('hidden');
      return false;
    }
    formError.classList.add('hidden');
    return true;
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = getFormValues();
      if (!validateInquiry(v)) return;

      const subject = encodeURIComponent(`Booking Inquiry: ${v.eventType} — ${v.fullName}`);
      const body = encodeURIComponent(buildInquirySummary(v));
      window.location.href = `mailto:director@craftedcelebration.in,goyal.abhishek03@gmail.com?subject=${subject}&body=${body}`;
      formSuccess?.classList.remove('hidden');
    });
  }

  if (whatsappBtn) {
    whatsappBtn.addEventListener('click', () => {
      const v = getFormValues();
      if (!validateInquiry(v)) return;
      const text = encodeURIComponent(buildInquirySummary(v));
      window.open(
        `https://api.whatsapp.com/send?text=${text}`,
        '_blank',
        'noopener,noreferrer'
      );
      formSuccess?.classList.remove('hidden');
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(buildInquirySummary(getFormValues()));
        copyBtn.innerHTML = '<i data-lucide="check" class="icon-xs"></i><span>Copied Details</span>';
        if (window.lucide) window.lucide.createIcons();
        setTimeout(() => {
          copyBtn.innerHTML = '<i data-lucide="copy" class="icon-xs"></i><span>Copy Summary</span>';
          if (window.lucide) window.lucide.createIcons();
        }, 2500);
      } catch {
        // Clipboard blocked fallback ignored
      }
    });
  }
});
