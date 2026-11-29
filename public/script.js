(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* ---------- project data ---------- */
  const projects = {
    erpnext: {
      title: 'ERPNext on AWS EKS',
      subtitle: 'Containerized ERPNext/Frappe platform with persistent storage and Kubernetes observability.',
      tags: ['AWS EKS', 'Kubernetes', 'Docker', 'ERPNext / Frappe', 'MariaDB', 'Redis', 'EFS', 'LoadBalancer', 'Helm', 'Prometheus', 'Grafana', 'Alertmanager'],
      process: [
        'Prepared the ERPNext/Frappe workloads and Kubernetes manifests.',
        'Deployed the application in an erpnext namespace with frontend, two backend replicas, MariaDB and Redis services.',
        'Used EFS-backed RWX persistent volumes for ERPNext sites/logs and persistent storage for MariaDB.',
        'Exposed the frontend through an AWS LoadBalancer and validated the public application.',
        'Installed the kube-prometheus-stack with Prometheus/Grafana and validated namespace metrics.'
      ],
      challenges: [
        'Frontend Service targetPort needed to match the NGINX listener on 8080.',
        'Investigated backend HTTP 500 responses and asset mapping issues.',
        'Validated installed apps and generated asset mappings for Frappe/ERPNext.',
        'Adjusted resource requests/limits and verified normal Kubernetes rollout behaviour.'
      ],
      architecture: ['GitHub / YAML', 'AWS EKS', 'NGINX Frontend', 'ERPNext Backend ×2', 'MariaDB', 'Redis Cache / Queue', 'EFS / PVC', 'AWS LoadBalancer'],
      images: ['assets/erpnext/proof-1.png', 'assets/erpnext/proof-2.png', 'assets/erpnext/proof-3.png', 'assets/erpnext/proof-4.png']
    },
    ecommerce: {
      title: 'Clothes E-Commerce on AWS EKS',
      subtitle: 'Dockerized e-commerce application deployed to EKS with ECR, MySQL persistence and GitHub Actions CI/CD.',
      tags: ['AWS EKS', 'Docker', 'Amazon ECR', 'Kubernetes', 'GitHub Actions', 'GitHub OIDC', 'MySQL', 'EBS', 'Prometheus', 'Grafana'],
      process: [
        'Built and tagged the application Docker image and stored the deployment image in Amazon ECR.',
        'Connected kubectl to the existing EKS cluster and used a managed node group.',
        'Deployed the application and MySQL with Kubernetes YAML manifests, ConfigMap, Secret and Services.',
        'Used a MySQL PVC backed by AWS EBS for persistent database storage.',
        'Configured a LoadBalancer Service to provision an AWS Elastic Load Balancer.',
        'Built a GitHub Actions workflow for the EKS deployment and verified successful workflow runs.'
      ],
      challenges: [
        'The MySQL PVC initially remained Pending because the EBS CSI driver was not ready to provision storage.',
        'Configured the AWS EBS CSI add-on and EKS Pod Identity with an IAM role carrying the required EBS permissions.',
        'Fixed a Kubernetes YAML parsing/configuration issue in the Deployment.',
        'Debugged container registry authentication and iterated on unique Docker image tags in CI/CD.'
      ],
      architecture: ['GitHub', 'GitHub Actions', 'Docker', 'Amazon ECR', 'AWS EKS', 'LoadBalancer', 'E-Commerce Pod', 'MySQL Service', 'MySQL Pod', 'PVC → EBS'],
      images: ['assets/ecommerce/live-store.png', 'assets/ecommerce/eks-cluster.png', 'assets/ecommerce/github-actions.png', 'assets/ecommerce/grafana-node.png', 'assets/ecommerce/cloudshell.png']
    }
  };

  /* ---------- nav / progress ---------- */
  const nav = $('#nav'), bar = $('#progress');
  const onScroll = () => {
    const h = document.documentElement;
    bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%';
    nav.classList.toggle('scrolled', h.scrollTop > 30);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $('#navToggle').addEventListener('click', () => nav.classList.toggle('open'));
  $$('#navLinks a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));
  const links = $$('#navLinks a[href^="#"]:not(.nav-cta)');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  /* ---------- hero title ---------- */
  requestAnimationFrame(() => setTimeout(() => $('#heroTitle').classList.add('go'), 120));

  /* rotating specialities */
  const words = ['AWS', 'Kubernetes', 'Docker', 'CI/CD', 'Terraform', 'Observability'];
  const swap = $('#swap'); let si = 0;
  if (!reduce) setInterval(() => {
    swap.classList.add('out');
    setTimeout(() => { si = (si + 1) % words.length; swap.textContent = words[si]; swap.classList.remove('out'); }, 350);
  }, 2200);

  /* ---------- terminal typing ---------- */
  const term = $('#termBody');
  const script = [
    ['<span class="p">$</span> kubectl get pods -A', 0],
    ['<span class="d">NAMESPACE      STATUS</span>', 1],
    ['<span class="ok">✓</span> erpnext       Running', 1],
    ['<span class="ok">✓</span> monitoring    Running', 1],
    ['<span class="ok">✓</span> ecommerce     Running', 1],
    ['', 1],
    ['<span class="p">$</span> git push origin main', 0],
    ['<span class="ok">✓</span> GitHub Actions workflow triggered', 1],
    ['<span class="ok">✓</span> Build <span class="d">→</span> Docker <span class="d">→</span> EKS', 1],
    ['<span class="y">▸</span> rollout complete, 0 errors', 1]
  ];
  const strip = h => h.replace(/<[^>]+>/g, '');
  async function runTerm() {
    if (reduce) { term.innerHTML = script.map(s => s[0]).join('\n'); return; }
    let out = '';
    for (const [html, instant] of script) {
      if (instant) { await wait(260); out += html + '\n'; term.innerHTML = out + '<span class="cur"></span>'; continue; }
      // type the command char by char, keeping markup
      const plain = strip(html), prefix = html.slice(0, html.indexOf('</span>') + 7);
      const rest = plain.slice(1);
      for (let i = 0; i <= rest.length; i++) {
        term.innerHTML = out + prefix + rest.slice(0, i) + '<span class="cur"></span>';
        await wait(34);
      }
      out += prefix + rest + '\n'; await wait(320);
    }
    await wait(3500); runTerm();
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  setTimeout(runTerm, 900);

  /* ---------- network canvas ---------- */
  (function net() {
    const c = $('#net'), x = c.getContext('2d'); if (reduce) return;
    let w, h, pts = [], mouse = { x: -999, y: -999 };
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const size = () => {
      w = c.clientWidth; h = c.clientHeight; c.width = w * dpr; c.height = h * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(95, Math.floor(w * h / 16000));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
    };
    size(); addEventListener('resize', size);
    addEventListener('mousemove', e => { const r = c.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    let vis = true; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(c);
    (function loop() {
      requestAnimationFrame(loop); if (!vis) return;
      x.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 140) { p.x += dx / d * .8; p.y += dy / d * .8; }
        x.fillStyle = 'rgba(52,229,176,.8)'; x.beginPath(); x.arc(p.x, p.y, 1.6, 0, 7); x.fill();
      }
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
        if (d < 130) { x.strokeStyle = `rgba(124,92,255,${(1 - d / 130) * .35})`; x.lineWidth = 1; x.beginPath(); x.moveTo(pts[i].x, pts[i].y); x.lineTo(pts[j].x, pts[j].y); x.stroke(); }
      }
    })();
  })();

  /* ---------- cursor glow, tilt, spotlight, magnetic ---------- */
  if (fine && !reduce) {
    const glow = $('#cursorGlow');
    addEventListener('mousemove', e => { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; });
    $$('.tilt').forEach(el => {
      const max = +el.dataset.tilt || 6;
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.transform = `perspective(1000px) rotateY(${(px - .5) * max * 2}deg) rotateX(${(.5 - py) * max * 2}deg) translateZ(0)`;
        el.style.setProperty('--gx', px * 100 + '%'); el.style.setProperty('--gy', py * 100 + '%');
      });
      el.addEventListener('mouseleave', () => el.style.transform = '');
    });
    $$('.cell').forEach(c => c.addEventListener('mousemove', e => {
      const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px');
    }));
    $$('.magnetic').forEach(b => {
      b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; });
      b.addEventListener('mouseleave', () => b.style.transform = '');
    });
  }

  /* ---------- scroll reveal ---------- */
  $$('.eyebrow,.h2,.h3,.lead,.quote,.about-card,.arch-card,.mon-copy,.mon-card,.tl-item,.edu-card,.proj,.link-card,.form,.arch-note,.rail-label').forEach(el => el.setAttribute('data-r', ''));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; const t = e.target; t.classList.add('in'); io.unobserve(t);
    if (t.hasAttribute('data-r')) setTimeout(() => { t.removeAttribute('data-r'); t.style.transitionDelay = ''; }, 1500);
  }), { threshold: .14, rootMargin: '0px 0px -6% 0px' });
  $$('[data-r]').forEach((el, i) => { el.style.transitionDelay = (i % 3) * 90 + 'ms'; io.observe(el); });
  // flip cards stagger
  $$('.flip').forEach((el, i) => { el.style.transitionDelay = i * 90 + 'ms'; io.observe(el); });

  /* ---------- word-by-word scroll scrub (About) ---------- */
  const scrub = $('#scrub');
  scrub.innerHTML = scrub.textContent.split(' ').map(w => `<span class="sw">${w}</span>`).join(' ');
  const sw = $$('.sw', scrub);
  const scrubTick = () => {
    const r = scrub.getBoundingClientRect(), vh = innerHeight;
    const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)));
    const n = Math.floor(p * sw.length * 1.05);
    sw.forEach((s, i) => s.classList.toggle('lit', i < n));
  };
  addEventListener('scroll', scrubTick, { passive: true }); scrubTick();
  if (reduce) sw.forEach(s => s.classList.add('lit'));

  /* ---------- counters ---------- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const t = +e.target.dataset.count; let n = 0;
    const iv = setInterval(() => { n++; e.target.textContent = n; if (n >= t) clearInterval(iv); }, 1000 / Math.max(t, 6) + 40);
  }), { threshold: .8 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------- gauges + sparkline ---------- */
  const gio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; gio.unobserve(e.target);
    const v = +e.target.dataset.v, fg = $('.g-fg', e.target), num = $('b', e.target);
    fg.style.strokeDashoffset = 314 - 314 * v / 100;
    const t0 = performance.now();
    (function step(t) { const k = Math.min(1, (t - t0) / 2000), ease = 1 - Math.pow(1 - k, 3);
      num.firstChild.nodeValue = (v * ease).toFixed(1); if (k < 1) requestAnimationFrame(step); })(t0);
  }), { threshold: .6 });
  $$('.gauge[data-v]').forEach(g => gio.observe(g));

  (function spark() {
    const c = $('#spark'), x = c.getContext('2d'); const dpr = Math.min(devicePixelRatio || 1, 2);
    let w, h, data = Array.from({ length: 60 }, (_, i) => 12 + Math.sin(i / 5) * 4 + Math.random() * 3), vis = false;
    const size = () => { w = c.clientWidth; h = 90; c.width = w * dpr; c.height = h * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', size);
    new IntersectionObserver(e => vis = e[0].isIntersecting).observe(c);
    let last = 0;
    (function loop(t) {
      requestAnimationFrame(loop); if (!vis) return;
      if (t - last > 450 && !reduce) { last = t; data.push(Math.max(4, Math.min(30, data[data.length - 1] + (Math.random() - .5) * 5))); data.shift(); }
      x.clearRect(0, 0, w, h);
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(52,229,176,.32)'); g.addColorStop(1, 'rgba(52,229,176,0)');
      const pt = (v, i) => [i / (data.length - 1) * w, h - 8 - v / 34 * (h - 16)];
      x.beginPath(); data.forEach((v, i) => { const [a, b] = pt(v, i); i ? x.lineTo(a, b) : x.moveTo(a, b); });
      x.strokeStyle = '#34e5b0'; x.lineWidth = 2; x.lineJoin = 'round'; x.stroke();
      x.lineTo(w, h); x.lineTo(0, h); x.closePath(); x.fillStyle = g; x.fill();
    })(0);
  })();

  /* ---------- pipeline steps ---------- */
  const steps = $('#steps');
  $$('li', steps).forEach((li, i) => li.style.setProperty('--i', i));
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { steps.classList.add('in'); o.disconnect(); } }, { threshold: .35 }).observe(steps);

  /* ---------- timeline line draw ---------- */
  const tl = $('#timeline'), tlFill = $('.tl-line i', tl);
  const tlTick = () => {
    const r = tl.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .7 - r.top) / r.height));
    tlFill.style.height = p * 100 + '%';
  };
  addEventListener('scroll', tlTick, { passive: true }); tlTick();

  /* ---------- draggable rails + lightbox ---------- */
  const lb = $('#lightbox'), lbImg = $('img', lb);
  const openLb = src => { lbImg.src = src; lb.classList.add('open'); };
  lb.addEventListener('click', () => lb.classList.remove('open'));
  $$('[data-rail]').forEach(rail => {
    let down = false, sx = 0, sl = 0, moved = 0;
    rail.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') return; down = true; moved = 0; sx = e.clientX; sl = rail.scrollLeft; rail.classList.add('drag'); });
    addEventListener('pointerup', () => { down = false; rail.classList.remove('drag'); });
    addEventListener('pointermove', e => { if (!down) return; moved = Math.abs(e.clientX - sx); rail.scrollLeft = sl - (e.clientX - sx); });
    rail.addEventListener('click', e => { if (e.target.tagName === 'IMG' && moved < 6) openLb(e.target.src); });
    if (rail.classList.contains('rev')) rail.scrollLeft = 0;
  });

  /* ---------- project modal ---------- */
  const modal = $('#modal'), panel = $('#modalPanel');
  function openProject(key, ev) {
    const p = projects[key], r = ev ? { x: ev.clientX, y: ev.clientY } : { x: innerWidth / 2, y: innerHeight / 2 };
    panel.style.setProperty('--ox', (r.x - innerWidth * .03) / (innerWidth * .94) * 100 + '%');
    panel.style.setProperty('--oy', (r.y - innerHeight * .03) / (innerHeight * .94) * 100 + '%');
    let i = 0;
    panel.innerHTML = `
      <button class="m-close" aria-label="Close">×</button>
      <div class="m-head"><div class="m-chips">${p.tags.map(t => `<span>${t}</span>`).join('')}</div>
        <h3>${p.title}</h3><p>${p.subtitle}</p></div>
      <div class="m-arch">${p.architecture.map((a, k) => `${k ? `<span class="ar" style="--i:${i++}">→</span>` : ''}<span class="a" style="--i:${i++}">${a}</span>`).join('')}</div>
      <div class="m-cols">
        <div class="m-box"><h4>What I did</h4><ul>${p.process.map(x => `<li>${x}</li>`).join('')}</ul></div>
        <div class="m-box"><h4>Challenges & troubleshooting</h4><ul>${p.challenges.map(x => `<li>${x}</li>`).join('')}</ul></div>
      </div>
      <p class="m-sec-title">Proof</p>
      <div class="m-gal">${p.images.map(s => `<img src="${s}" alt="${p.title} proof" loading="lazy">`).join('')}</div>`;
    panel.scrollTop = 0;
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden';
    $('.m-close', panel).addEventListener('click', closeProject);
    $$('.m-gal img', panel).forEach(im => im.addEventListener('click', () => openLb(im.src)));
  }
  function closeProject() { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; }
  $$('.proj').forEach(c => {
    c.addEventListener('click', e => openProject(c.dataset.project, e));
    c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProject(c.dataset.project); } });
  });
  $('.modal-bg').addEventListener('click', closeProject);
  addEventListener('keydown', e => { if (e.key === 'Escape') { lb.classList.contains('open') ? lb.classList.remove('open') : closeProject(); } });

  /* ---------- contact form ---------- */
  const form = $('#contactForm'), status = $('#formStatus');
  form.addEventListener('submit', async e => {
    e.preventDefault(); const btn = $('button', form); btn.disabled = true;
    status.className = 'status'; status.textContent = 'Sending…';
    try {
      const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.message || 'Something went wrong.');
      status.className = 'status ok'; status.textContent = '✓ ' + j.message; form.reset();
    } catch (err) { status.className = 'status err'; status.textContent = '✕ ' + err.message; }
    finally { btn.disabled = false; }
  });
})();
