// NoSidian landing page
// 1. Mobile nav    2. Screenshot tour tabs    3. Image lightbox
// 4. Three.js knowledge graph behind the hero    5. GSAP entrance, counters and scroll animations
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = typeof gsap !== 'undefined' && !reduceMotion;
  var faDigits = function (n) { return Number(n).toLocaleString('fa-IR'); };
  var isPhone = window.matchMedia('(max-width: 720px)').matches;
  var smallSrc = function (src) { return src.replace(/\.webp$/, '-sm.webp'); };

  /* ---------- 1. Mobile nav ---------- */
  var toggle = document.getElementById('nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    var setOpen = function (open) {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    toggle.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
  }

  /* ---------- 2. Tour tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tour-tabs [role="tab"]'));
  var tourImg = document.getElementById('tour-img');
  var tourText = document.getElementById('tour-text');
  var tourCaption = document.getElementById('tour-caption');
  var panel = document.getElementById('panel-tour');

  // Preload tour images so switching is instant
  tabs.forEach(function (t) { var i = new Image(); i.src = isPhone ? smallSrc(t.dataset.img) : t.dataset.img; });

  function selectTab(tab) {
    if (tab.getAttribute('aria-selected') === 'true') return;
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', tab.id);
    var swap = function () {
      tourImg.srcset = smallSrc(tab.dataset.img) + ' 720w, ' + tab.dataset.img + ' 1440w';
      tourImg.src = tab.dataset.img;
      tourImg.alt = tab.dataset.title;
      tourText.textContent = tab.dataset.text;
      tourCaption.textContent = tab.dataset.title;
    };
    if (hasGsap) {
      gsap.timeline()
        .to([tourImg, tourText], { opacity: 0, y: 8, duration: 0.18, ease: 'power1.in', onComplete: swap })
        .to([tourImg, tourText], { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' });
    } else {
      swap();
    }
  }
  tabs.forEach(function (t, idx) {
    t.tabIndex = idx === 0 ? 0 : -1;
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      // RTL: left arrow moves forward
      var dir = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0;
      if (!dir) return;
      e.preventDefault();
      var next = tabs[(idx + dir + tabs.length) % tabs.length];
      next.focus();
      selectTab(next);
    });
  });

  /* ---------- 3. Lightbox ---------- */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxClose = document.getElementById('lightbox-close');
  if (lightbox && typeof lightbox.showModal === 'function') {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-zoom]');
      if (!btn) return;
      var img = btn.querySelector('img');
      if (!img) return;
      lightboxImg.src = img.getAttribute('src');
      lightboxImg.alt = img.alt;
      lightbox.showModal();
      if (hasGsap) gsap.fromTo(lightboxImg, { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: 'power3.out' });
    });
    lightboxClose.addEventListener('click', function () { lightbox.close(); });
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) lightbox.close(); });
  } else {
    // No dialog support: make zoom buttons inert
    document.querySelectorAll('[data-zoom]').forEach(function (b) { b.style.cursor = 'default'; });
  }

  /* ---------- Video: load YouTube only after a tap ---------- */
  var playBtn = document.getElementById('video-play');
  if (playBtn) {
    playBtn.addEventListener('click', function () {
      var frame = document.createElement('iframe');
      frame.src = 'https://www.youtube.com/embed/' + playBtn.dataset.video + '?autoplay=1&rel=0';
      frame.title = 'ویدیو معرفی NoSidian';
      frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      frame.allowFullscreen = true;
      playBtn.replaceWith(frame);
    });
  }

  /* ---------- Changelog: show all on phones ---------- */
  document.querySelectorAll('.show-all').forEach(function (showAll) {
    var longList = document.getElementById(showAll.getAttribute('aria-controls'));
    if (!longList) return;
    var allLabel = showAll.textContent;
    showAll.addEventListener('click', function () {
      var open = longList.classList.toggle('open');
      showAll.setAttribute('aria-expanded', open ? 'true' : 'false');
      showAll.textContent = open ? 'نمایش کمتر' : allLabel;
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  });

  /* ---------- Android visitors see the Android download first ---------- */
  if (/Android/i.test(navigator.userAgent)) {
    var heroBtn = document.getElementById('hero-download');
    var android = document.getElementById('dl-android');
    var windows = document.getElementById('dl-windows');
    if (heroBtn) heroBtn.lastChild.textContent = ' دانلود برای اندروید';
    if (android && windows) {
      windows.classList.remove('featured');
      android.classList.add('featured');
      windows.parentNode.insertBefore(android, windows);
    }
  }

  /* ---------- Sticky download bar on phones ---------- */
  var sticky = document.getElementById('sticky-cta');
  if (sticky && 'IntersectionObserver' in window) {
    var heroGone = false, downloadVisible = false, footerVisible = false;
    var update = function () {
      var show = heroGone && !downloadVisible && !footerVisible;
      sticky.classList.toggle('show', show);
      sticky.setAttribute('aria-hidden', show ? 'false' : 'true');
      sticky.querySelectorAll('a').forEach(function (link) { link.tabIndex = show ? 0 : -1; });
    };
    var watch = function (el, fn) {
      if (!el) return;
      new IntersectionObserver(function (entries) { fn(entries[entries.length - 1].isIntersecting); update(); }).observe(el);
    };
    watch(document.getElementById('hero-download'), function (v) { heroGone = !v; });
    watch(document.getElementById('download'), function (v) { downloadVisible = v; });
    watch(document.querySelector('.site-footer'), function (v) { footerVisible = v; });
  }

  /* ---------- 4. Three.js knowledge graph ---------- */
  var canvas = document.getElementById('graph-canvas');

  function cssColor(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#3b7ddd';
  }

  function buildGraph() {
    if (!canvas || typeof THREE === 'undefined') return null;
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    } catch (err) {
      return null;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isPhone ? 1.5 : 2));

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 9);

    var group = new THREE.Group();
    scene.add(group);

    var COUNT = isPhone ? 44 : 72;
    var positions = [];
    var golden = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < COUNT; i++) {
      var y = 1 - (i / (COUNT - 1)) * 2;
      var r = Math.sqrt(1 - y * y);
      var theta = golden * i;
      var radius = 2.8 + (Math.sin(i * 12.9898) * 0.5 + 0.5) * 1.0;
      positions.push(new THREE.Vector3(Math.cos(theta) * r * radius * 1.35, y * radius, Math.sin(theta) * r * radius));
    }

    var nodeGeo = new THREE.SphereGeometry(1, 16, 12);
    var hubMat = new THREE.MeshBasicMaterial({ color: cssColor('--accent') });
    var nodeMat = new THREE.MeshBasicMaterial({ color: cssColor('--muted') });
    var nodes = [];
    positions.forEach(function (p, idx) {
      var isHub = idx % 9 === 0;
      var m = new THREE.Mesh(nodeGeo, isHub ? hubMat : nodeMat);
      var s = isHub ? 0.12 : 0.055;
      m.scale.setScalar(s);
      m.userData.baseScale = s;
      m.position.copy(p);
      group.add(m);
      nodes.push(m);
    });

    var edges = [];
    var seen = {};
    positions.forEach(function (p, a) {
      positions
        .map(function (q, b) { return { b: b, d: p.distanceToSquared(q) }; })
        .filter(function (o) { return o.b !== a; })
        .sort(function (x, y2) { return x.d - y2.d; })
        .slice(0, 2)
        .forEach(function (o) {
          var key = Math.min(a, o.b) + '-' + Math.max(a, o.b);
          if (!seen[key]) { seen[key] = true; edges.push([a, o.b]); }
        });
    });
    var linePts = [];
    edges.forEach(function (e) { linePts.push(positions[e[0]], positions[e[1]]); });
    var lineMat = new THREE.LineBasicMaterial({ color: cssColor('--muted'), transparent: true, opacity: 0.3 });
    group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(linePts), lineMat));

    var signalMat = new THREE.MeshBasicMaterial({ color: cssColor('--accent') });
    var signals = [];
    for (var k = 0; k < (isPhone ? 6 : 12); k++) {
      var sm = new THREE.Mesh(nodeGeo, signalMat);
      sm.scale.setScalar(0.045);
      group.add(sm);
      signals.push({ mesh: sm, edge: edges[(k * 7) % edges.length], t: Math.random(), speed: 0.25 + Math.random() * 0.35 });
    }

    function applyTheme() {
      hubMat.color.set(cssColor('--accent'));
      signalMat.color.set(cssColor('--accent'));
      nodeMat.color.set(cssColor('--muted'));
      lineMat.color.set(cssColor('--muted'));
    }
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
    new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    function resize() {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', resize);
    resize();

    var pointer = { x: 0, y: 0 };
    window.addEventListener('pointermove', function (e) {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    });

    var visible = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; }).observe(canvas);
    }

    var state = { spin: 0, tilt: 0 };
    var clock = new THREE.Clock();
    var tmp = new THREE.Vector3();

    function frame() {
      requestAnimationFrame(frame);
      var dt = Math.min(clock.getDelta(), 0.05);
      if (!visible) return;
      var t = clock.elapsedTime;
      if (!reduceMotion) {
        group.rotation.y += dt * 0.07;
        signals.forEach(function (s) {
          s.t += dt * s.speed;
          if (s.t >= 1) {
            s.t = 0;
            var end = s.edge[1];
            var next = edges.filter(function (e) { return e[0] === end || e[1] === end; });
            var pick = next[Math.floor(Math.random() * next.length)] || edges[0];
            s.edge = pick[0] === end ? pick : [pick[1], pick[0]];
          }
          tmp.copy(positions[s.edge[0]]).lerp(positions[s.edge[1]], s.t);
          s.mesh.position.copy(tmp);
        });
        nodes.forEach(function (n, idx) {
          n.scale.setScalar(n.userData.baseScale * (1 + Math.sin(t * 1.6 + idx) * 0.12));
        });
      } else {
        signals.forEach(function (s) { s.mesh.visible = false; });
      }
      group.rotation.x += ((pointer.y * 0.2 + state.tilt) - group.rotation.x) * 0.05;
      group.position.x += (pointer.x * 0.25 - group.position.x) * 0.05;
      group.rotation.z = state.spin;
      renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);

    return { group: group, state: state, camera: camera };
  }

  var graph = buildGraph();

  /* ---------- 5. GSAP ---------- */
  if (!hasGsap) return;
  var hasST = typeof ScrollTrigger !== 'undefined';
  if (hasST) gsap.registerPlugin(ScrollTrigger);

  // Hero entrance
  var intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
  intro
    .from('.site-header', { y: -20, opacity: 0, duration: 0.6 })
    .from('.hero-text > *', { y: 28, opacity: 0, duration: 0.8, stagger: 0.08 }, '-=0.3')
    .from('.hero-shot', { y: 60, opacity: 0, duration: 1.1 }, 0.25)
    .from('.hero-phone', { y: 80, opacity: 0, rotation: 6, duration: 1.1 }, 0.55);
  if (graph) {
    intro.from(graph.group.scale, { x: 0.4, y: 0.4, z: 0.4, duration: 1.8, ease: 'expo.out' }, 0.1);
    intro.from(graph.camera.position, { z: 15, duration: 2, ease: 'expo.out' }, 0.1);
  }

  // Hero screenshot follows the pointer a little (desktop only)
  var heroShot = document.querySelector('.hero-shot');
  if (heroShot && window.matchMedia('(hover: hover) and (min-width: 721px)').matches) {
    var rx = gsap.quickTo(heroShot, 'rotationX', { duration: 0.8, ease: 'power3.out' });
    var ry = gsap.quickTo(heroShot, 'rotationY', { duration: 0.8, ease: 'power3.out' });
    gsap.set(heroShot, { transformPerspective: 1400, rotationY: 8, rotationX: 3 });
    document.querySelector('.hero').addEventListener('pointermove', function (e) {
      var px = e.clientX / window.innerWidth - 0.5;
      var py = e.clientY / window.innerHeight - 0.5;
      ry(8 + px * 8);
      rx(3 - py * 6);
    });
  }

  gsap.to('.hero-phone', { y: -12, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.6 });

  if (!hasST) return;

  // Graph tilts and spins as the hero scrolls away
  if (graph) {
    gsap.to(graph.state, {
      spin: 0.6, tilt: 0.5, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });
  }

  // Counters
  document.querySelectorAll('.stat-num').forEach(function (el) {
    var target = Number(el.dataset.count);
    var suffix = el.dataset.suffix || '';
    if (!target) return;
    var obj = { v: 0 };
    gsap.to(obj, {
      v: target, duration: 1.6, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      onUpdate: function () { el.textContent = faDigits(Math.round(obj.v)) + suffix; }
    });
  });

  // Section heads
  gsap.utils.toArray('.section-head').forEach(function (el) {
    gsap.from(el.children, {
      y: 24, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });

  gsap.from('.video-frame', {
    y: 50, scale: 0.95, opacity: 0, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: '.video-frame', start: 'top 88%', once: true }
  });

  gsap.from('.tour-tabs button', {
    y: 16, opacity: 0, duration: 0.5, stagger: 0.05, ease: 'power2.out',
    scrollTrigger: { trigger: '.tour', start: 'top 85%', once: true }
  });
  gsap.from('.tour .window', {
    y: 50, opacity: 0, duration: 0.9, ease: 'power3.out',
    scrollTrigger: { trigger: '.tour', start: 'top 80%', once: true }
  });

  // Feature rows: copy and image come in from opposite sides
  gsap.utils.toArray('.feature-row').forEach(function (row) {
    var flip = row.classList.contains('flip');
    var tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 80%', once: true } });
    tl.from(row.querySelector('.feature-media'), { x: isPhone ? 0 : (flip ? 60 : -60), y: isPhone ? 30 : 0, opacity: 0, duration: 0.9, ease: 'power3.out' })
      .from(row.querySelectorAll('.feature-copy > *'), { y: 20, opacity: 0, duration: 0.6, stagger: 0.07, ease: 'power2.out' }, 0.1)
      .from(row.querySelectorAll('.checks li'), { x: 16, opacity: 0, duration: 0.4, stagger: 0.05 }, 0.4);
  });

  var batchIn = function (selector, vars) {
    ScrollTrigger.batch(selector, {
      start: 'top 90%', once: true,
      onEnter: function (batch) { gsap.from(batch, Object.assign({ y: 30, opacity: 0, duration: 0.6, stagger: 0.06, ease: 'power3.out' }, vars || {})); }
    });
  };
  batchIn('.mini-grid li');
  batchIn('.theme-card', { y: 40, scale: 0.97 });
  batchIn('.chips li, .swatches li', { y: 10, duration: 0.4, stagger: 0.03 });
  batchIn('.dl-card', { y: 40, stagger: 0.12 });
  batchIn('.release', { y: 30, stagger: 0.12 });
  batchIn('.faq details', { y: 16, duration: 0.45 });
  batchIn('.privacy-points > div', { y: 24, stagger: 0.1 });

  // Phones: staggered rise, then gentle parallax while scrolling
  gsap.from('.phone', {
    y: 80, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out',
    scrollTrigger: { trigger: '.phones', start: 'top 85%', once: true }
  });
  if (!isPhone) gsap.utils.toArray('.phone').forEach(function (ph, idx) {
    gsap.to(ph, {
      yPercent: idx === 1 ? -6 : 4, ease: 'none',
      scrollTrigger: { trigger: '.phones', start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  // Icons pop on hover
  document.querySelectorAll('.mini-grid li').forEach(function (card) {
    var icon = card.querySelector('svg');
    card.addEventListener('mouseenter', function () { gsap.to(icon, { rotation: -8, scale: 1.12, duration: 0.3, ease: 'back.out(3)' }); });
    card.addEventListener('mouseleave', function () { gsap.to(icon, { rotation: 0, scale: 1, duration: 0.3, ease: 'power2.out' }); });
  });

  // Images loaded lazily change the page height; keep trigger positions right
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
