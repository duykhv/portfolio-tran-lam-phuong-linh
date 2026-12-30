(() => {
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const html = document.documentElement, giam = matchMedia('(prefers-reduced-motion:reduce)').matches, TINH = giam && !html.classList.contains('bat');
const ng = (a, b) => a + Math.random() * (b - a), kep = (v, a, b) => Math.min(b, Math.max(a, v));

/* màn mở đầu: tự hết bằng CSS, chạm hoặc bấm phím thì bỏ qua */
const moDau = $('#mo-dau'); if (html.classList.contains('mo')) { const boQua = () => { html.classList.remove('mo'); moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); }; ['pointerdown', 'keydown', 'wheel'].forEach(k => addEventListener(k, boQua, { passive: true })); moDau.addEventListener('animationend', e => { if (e.target === moDau) { moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); } }); }

/* hiệu ứng luôn chạy; máy đang tắt hoạt ảnh thì có thêm nút để tắt */
if (giam) { const n = $('#hieuUng'); n.hidden = false; n.textContent = TINH ? 'Bật hiệu ứng' : 'Tắt hiệu ứng';
  n.onclick = () => { try { localStorage.setItem('hieu-ung', TINH ? '1' : '0') } catch (e) {} const u = new URL(location.href); u.searchParams.delete('hieuung'); if (TINH) u.searchParams.set('hieuung', '1'); u.hash = ''; location.href = u.href; }; }

/* đọc báo cáo ngay trong trang */
const hop = $('#hop'), kho = $('#hopTrang'); let nho = null, quaVT = false;
const tenTep = TEN.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/ /g, '-');
const moBai = (n, tr = 1) => { const [, ten, so] = BAI[n - 1]; $('#hopTen').textContent = `Bài ${n}. ${ten}`; const p = $('#hopPdf'); p.href = `assets/pdf/bai-${n}.pdf`; p.setAttribute('download', `${tenTep}-Bai-${n}.pdf`);
  $$('.hop-bai button').forEach(b => { const d = +b.dataset.bai === n; b.classList.toggle('dang', d); b.setAttribute('aria-pressed', d); });
  kho.replaceChildren(...Array.from({ length: so }, (_, i) => { const m = new Image(1240, 1754); m.loading = Math.abs(i + 1 - tr) < 2 ? 'eager' : 'lazy'; m.src = `assets/trang/b${n}-${i + 1}.webp`; m.alt = `Bài ${n}, trang ${i + 1} trên ${so}`; return m; }));
  if (!hop.open) { hop.showModal(); html.style.overflow = 'hidden'; if (!TINH && !quaVT) hop.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  kho.scrollTop = tr > 1 ? kho.children[tr - 1].offsetTop - kho.offsetTop - 6 : 0; };
document.addEventListener('click', e => { const b = e.target.closest('[data-bai]'); if (!b) return; if (!hop.contains(b)) nho = b; const mo = () => moBai(+b.dataset.bai, +(b.dataset.trang || 1));
  if (TINH || hop.open || !document.startViewTransition) return mo();
  /* trang nhỏ lớn dần thành báo cáo */
  const o = b.closest('.bai'), tu = b.matches('.nho') ? b : o && $('.nho', o); if (!tu) return mo(); quaVT = true; tu.style.viewTransitionName = 'bao-cao';
  const t = document.startViewTransition(() => { tu.style.viewTransitionName = ''; hop.style.viewTransitionName = 'bao-cao'; mo(); }); t.finished.finally(() => { hop.style.viewTransitionName = tu.style.viewTransitionName = ''; quaVT = false; }); });
$('#hopDong').onclick = () => hop.close(); hop.addEventListener('close', () => { html.style.overflow = ''; kho.replaceChildren(); nho && nho.focus({ preventScroll: true }); });
hop.addEventListener('click', e => { if (e.target === hop) hop.close(); });
const xem = $('#xem'); $$('[data-anh]').forEach(b => b.onclick = () => { const m = $('img', xem); m.src = b.dataset.anh; m.alt = $('img', b).alt; xem.showModal(); }); $('#xemDong').onclick = () => xem.close(); xem.addEventListener('click', e => { if (e.target === xem) xem.close(); });

/* mục đang xem */
const muc = $$('#nav nav a'), phan = muc.map(a => $(a.hash)), ket = $('#ket'); let DO = null, cho = false, cuV = -2;
const doc = () => { cho = false; if (!DO) DO = [...phan, ket].map(e => e.getBoundingClientRect().top + scrollY); const g = scrollY + innerHeight * .5, v = g > DO[3] ? -1 : g > DO[2] ? 2 : g > DO[1] ? 1 : g > DO[0] ? 0 : -1; html.classList.toggle('da-cuon', scrollY > 40);
  if (v !== cuV) { cuV = v; muc.forEach((a, k) => a.classList.toggle('dang', k === v)); } };
const goi = () => { if (!cho) { cho = true; requestAnimationFrame(doc); } }; addEventListener('scroll', goi, { passive: true }); new ResizeObserver(() => { DO = null; goi(); }).observe(document.body); addEventListener('resize', () => { DO = null; goi(); }); doc();
$$('[data-tre] > *').forEach(e => e.style.setProperty('--i', [...e.parentNode.children].indexOf(e)));

if (TINH) return;

/* chuyển động chỉ chạy ở phần đang trên màn hình */
html.classList.add('cd');
const xemVung = new IntersectionObserver(ds => ds.forEach(d => { d.target.classList.toggle('song', d.isIntersecting); if (d.intersectionRatio > .2 || d.intersectionRect.height > innerHeight * .34) d.target.classList.add('da'); }), { threshold: [0, .1, .21, .35] });
const vung = $$('.vung'); vung.forEach(e => xemVung.observe(e));
/* chuột: --mx --my của phần đang xem, từ -1 tới 1 */
let choC = false, mx = 0, my = 0; const theoChuot = []; addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (!choC && theoChuot.length) { choC = true; requestAnimationFrame(() => { choC = false; theoChuot.forEach(f => f(mx, my)); }); } }, { passive: true });
/* nghiêng theo chuột: đặt --rx --ry --px --py */
const nghieng = (e, q, k) => { e.addEventListener('pointermove', v => { if (v.pointerType === 'touch') return; const r = e.getBoundingClientRect(), x = (v.clientX - r.left) / r.width * 2 - 1, y = (v.clientY - r.top) / r.height * 2 - 1, s = q.style; s.setProperty('--ry', (x * k).toFixed(2) + 'deg'); s.setProperty('--rx', (-y * k).toFixed(2) + 'deg'); s.setProperty('--px', x.toFixed(3)); s.setProperty('--py', y.toFixed(3)); }); e.addEventListener('pointerleave', () => ['--rx', '--ry', '--px', '--py'].forEach(n => q.style.removeProperty(n))); };

/* hiệu ứng thêm: thanh tiến độ, chữ tiêu đề nhảy từng từ */
document.body.insertAdjacentHTML("beforeend", "<i class=\"tien\" aria-hidden=\"true\"></i>");
$$("main h2").forEach(h => { h.innerHTML = h.textContent.trim().split(/\s+/).map((t, k) => `<span class="tu" style="--k:${k}">${t}</span>`).join(" "); });
let soHat = 0; const ban = (html, x, y, kf, ms, ease = "ease-out") => { if (soHat > 46) return; soHat++; const e = document.createElement("i"); e.setAttribute("aria-hidden", "true"); e.innerHTML = html; e.style.cssText = `position:fixed;left:0;top:0;pointer-events:none;z-index:60;will-change:transform`; document.body.append(e); const g = s => `translate(${x}px,${y}px) ${s}`; e.animate(kf.map(f => ({ ...f, transform: g(f.transform) })), { duration: ms, easing: ease, fill: "both" }).onfinish = () => { e.remove(); soHat--; }; };
let vx = -99, vy = 0; addEventListener("pointermove", e => { if (e.pointerType === "touch" || Math.hypot(e.clientX - vx, e.clientY - vy) < 46 || document.querySelector("dialog[open]")) return; vx = e.clientX; vy = e.clientY; vet(vx, vy); }, { passive: true });
document.addEventListener("click", e => { if (!document.querySelector("dialog[open]") && e.clientX) no(e.clientX, e.clientY); });
/* pháo hoa bằng phần tử nhỏ, tối đa ba quả một lúc */
let soPhao = 0;
const phaoHoa = (cha, x, y, mauP, hinh, tam) => {
  if (soPhao > 2) return; soPhao++;
  const N = 26, chon = () => mauP[Math.random() * mauP.length | 0], c = chon(), c2 = chon(), q = document.createElement('i');
  q.className = 'qua-phao'; q.style.cssText = `left:${x}px;top:${y}px;background:${c}`; cha.append(q);
  q.animate([{ transform: `translateY(${cha.offsetHeight * .45}px) scaleY(5)`, opacity: .2 }, { transform: 'scaleY(1)', opacity: 1 }], { duration: 850, easing: 'cubic-bezier(.1,.6,.3,1)' }).onfinish = () => {
    q.style.background = 'none'; let con = 0;
    q.insertAdjacentHTML('beforeend', `<b class="chop" style="background:radial-gradient(closest-side,${c}aa,${c}00)"></b>`);
    q.firstChild.animate([{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }], { duration: 900, fill: 'both' });
    for (let i = 0; i < N; i++) for (const vong of i % 2 ? [1] : [1, .55]) {
      const t = i / N * 6.2832; let dx = Math.cos(t), dy = Math.sin(t);
      if (hinh === 'tim') { dx = Math.sin(t) ** 3; dy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16; }
      const s = tam * vong, e = document.createElement('b'); e.style.background = vong < 1 ? c2 : c; q.append(e); con++;
      e.animate([{ transform: 'scale(1.6)', opacity: 1, easing: 'cubic-bezier(.1,.7,.2,1)' }, { transform: `translate(${(dx * s).toFixed(1)}px,${(dy * s).toFixed(1)}px) scale(1)`, opacity: 1, offset: .55, easing: 'ease-in' }, { transform: `translate(${(dx * s * 1.08).toFixed(1)}px,${(dy * s + tam * .4).toFixed(1)}px) scale(.2)`, opacity: 0 }], { duration: ng(2100, 2800), easing: 'linear', fill: 'both' }).onfinish = () => { if (!--con) { q.remove(); soPhao--; } };
    }
  };
};
const CH = s => `<img src="assets/img/ch${1 + (Math.random() * 2 | 0)}.webp" alt="" width="${s}" height="${s}" style="display:block;margin:${-s / 2}px">`;
const LOANG = (k, s) => `<img src="assets/img/lg${k}.webp" alt="" width="${s}" height="${s}" style="display:block;max-width:none;margin:${-s / 2}px">`;
const dau = $('#dau'), ket2 = $('#ket');
const vet = (x, y) => { if (ket2.classList.contains('song')) return; ban(CH(ng(13, 25)), x, y, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'translateY(8px) scale(1) rotate(70deg)', opacity: 1, offset: .25 }, { transform: `translate(${ng(-60, 10)}px,${ng(70, 130)}px) scale(.7) rotate(250deg)`, opacity: 0 }], ng(1000, 1700), 'linear'); };
/* chạm: một vệt màu nước loang ra, cánh hoa bay theo */
const no = (x, y) => { if (ket2.classList.contains('song') && ket2.getBoundingClientRect().top < y) return; ban(LOANG(1 + (Math.random() * 3 | 0), 230), x, y, [{ transform: `scale(.05) rotate(${ng(0, 200)}deg)`, opacity: 1 }, { transform: `scale(1) rotate(${ng(0, 200)}deg)`, opacity: .9, offset: .45 }, { transform: 'scale(1.12)', opacity: 0 }], 1700, 'cubic-bezier(.1,.7,.2,1)'); for (let i = 0; i < 8; i++) { const g = i / 8 * 6.28 + ng(-.2, .2), r = ng(60, 130); ban(CH(ng(16, 30)), x, y, [{ transform: 'scale(0)', opacity: 1 }, { transform: `translate(${Math.cos(g) * r}px,${Math.sin(g) * r}px) rotate(120deg)`, opacity: 1, offset: .45 }, { transform: `translate(${Math.cos(g) * r * 1.2 - 40}px,${Math.sin(g) * r + 130}px) scale(.6) rotate(280deg)`, opacity: 0 }], ng(1100, 1700)); } };
/* mặt hồ gợn khi rê chuột qua nước */
let gx = -999, gy = 0, soGon = 0; const gon = (v, x, y, k) => { if (soGon > 9) return; soGon++; const e = document.createElement('i'); e.className = 'gon'; e.style.left = x + 'px'; e.style.top = y + 'px'; v.append(e); e.animate([{ transform: 'scale(.1)', opacity: .9 }, { transform: `scale(${k})`, opacity: 0 }], { duration: 1900, easing: 'ease-out', fill: 'both' }).onfinish = () => { e.remove(); soGon--; }; };
[[dau, .7], [ket2, .54]].forEach(([v, m]) => v.addEventListener('pointermove', e => { const r = v.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (y < r.height * m || Math.hypot(x - gx, y - gy) < 70) return; gx = x; gy = y; gon(v, x, y, ng(.8, 1.5)); }, { passive: true }));
const mua = () => { const v = [dau, ket2].find(e => e.classList.contains('song')); if (v && !document.hidden) gon(v, ng(.05, .95) * innerWidth, ng(.74, .95) * v.offsetHeight, ng(.4, 1.1)); setTimeout(mua, ng(700, 1700)); }; mua();
/* cảnh lệch lớp theo chuột */
const canh = $('.canh', dau), dao = $('.canh-dao'); theoChuot.push((x, y) => { if (!dau.classList.contains('song')) return; const a = x / innerWidth * 2 - 1, b = y / innerHeight * 2 - 1; $('.nen', canh).style.transform = `scale(1.02) translate(${(a * 5).toFixed(1)}px,${(b * 3).toFixed(1)}px)`; dao.style.translate = `${(-a * 16).toFixed(1)}px ${(-b * 9).toFixed(1)}px`; });
$$('.tranh').forEach(t => nghieng(t, t, 0));
/* thả đèn lồng trên hồ đêm */
const ho = $('.ho'); let soDen = 0;
ket2.addEventListener('click', e => { const r = ket2.getBoundingClientRect(), y = e.clientY - r.top, d = e.target.closest('.den'); if (d) { $('img', d).animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.6)', transform: 'translateY(-16px)' }, { filter: 'brightness(1)' }], 900); return; }
  if (y < r.height * .5 || soDen > 7) return; soDen++; const s = kep(ng(5, 8) * innerWidth / 100, 54, 150), n = document.createElement('span'); n.className = 'den moi'; n.style.cssText = `left:${e.clientX - r.left - s / 2}px;top:${y - r.height * .48 - s * .6}px;width:${s}px;min-width:0;--d:0s;animation:none`; n.innerHTML = '<img src="assets/img/den.webp" alt=""><i></i>'; ho.append(n); gon(ket2, e.clientX - r.left, y, 1.6);
  n.animate([{ transform: 'translateY(26px) scale(.3)', opacity: 0 }, { transform: 'none', opacity: 1, offset: .08 }, { transform: `translate(${ng(-60, 60)}px,-60px) scale(.8)`, opacity: 1, offset: .7 }, { transform: `translate(${ng(-90, 90)}px,-110px) scale(.55)`, opacity: 0 }], { duration: 13000, easing: 'linear' }).onfinish = () => { n.remove(); soDen--; }; });

/* ===== thêm ===== */
const CA_TU = false, LINH_VAT = '<img src="assets/img/koi.webp" alt="">';
const GIO = () => { for (let i = 0; i < 12; i++) ban(CH(ng(16, 34)), -30, ng(.05, .75) * innerHeight, [{ transform: 'rotate(0deg)', opacity: 0 }, { transform: `translate(${innerWidth * .4}px,${ng(-110, 40)}px) rotate(260deg)`, opacity: 1, offset: .4 }, { transform: `translate(${innerWidth * 1.08}px,${ng(-20, 260)}px) rotate(${ng(500, 800)}deg)`, opacity: .8 }], ng(1900, 3300), 'cubic-bezier(.3,.2,.6,1)'); };

/* đàn hạc giấy origami bay ngang trang */
const HG = (c, c2, c3) => `<svg viewBox="0 0 120 90"><g class="hg-sau"><path d="M58 48L26 8L74 44Z" fill="${c3}"/></g><path d="M50 50L4 34L40 60Z" fill="${c2}"/><path d="M40 60L62 42L84 54L60 70Z" fill="${c}"/><path d="M76 56L98 24L88 56Z" fill="${c2}"/><path d="M98 24L116 32L96 33Z" fill="${c3}"/><g class="hg-truoc"><path d="M56 52L44 2L82 50Z" fill="${c}"/><path d="M56 52L44 2L64 51Z" fill="${c2}"/></g></svg>`;
const MAU_HG = [['#e2573f', '#c93a26', '#a82c1b'], ['#5f8fb5', '#3f6f97', '#24406b'], ['#f2c6cb', '#e39aa5', '#cf7785'], ['#7fb3b8', '#5a9399', '#3b7278'], ['#e6cf8a', '#cdb060', '#a98b42']];
[['#gioi-thieu', 12], ['#du-an', 60], ['#tong-ket', 5]].forEach(([q, y], k) => $(q).insertAdjacentHTML('beforeend', `<div class="trang-tri dan-hac khong-in" style="--y:${y}%;--d:-${k * 6 + 5}s" aria-hidden="true">${MAU_HG.map((m, i) => `<span style="left:${[0, 62, 74, 132, 150][i]}%;top:${[0, -46, 52, -88, 104][i]}%;--i:${i}">${HG(...m)}</span>`).join('')}</div>`));

/* con dấu son đóng xuống góc tranh */
$$('.tranh').forEach(t => t.insertAdjacentHTML('beforeend', '<i class="dau-son" lang="ja" aria-hidden="true"><b>言の葉</b></i>'));

/* cá koi nhảy khỏi mặt hồ */
let soCa = 0; const caNhay = (v, x, y, lon = 1) => { if (soCa > 2) return; soCa++; const w = kep(innerWidth * .055, 54, 130) * lon, xa = w * 3.2, cao = w * 2.6, e = document.createElement('img'), D = [];
  e.src = 'assets/img/koi.webp'; e.alt = ''; e.className = 'ca-nhay'; e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;margin:${-w * .7}px ${-w / 2}px`; v.append(e);
  for (let i = 0; i <= 8; i++) { const p = i / 8, h = 4 * p * (1 - p); D.push({ transform: `translate(${(p * xa).toFixed(1)}px,${(-h * cao).toFixed(1)}px) rotate(${(-124 + p * 124).toFixed(1)}deg)`, opacity: i === 0 || i === 8 ? 0 : 1 }); }
  const nuoc = (px) => { for (let i = 0; i < 7; i++) { const g = document.createElement('i'); g.className = 'giot'; g.style.cssText = `left:${px}px;top:${y}px`; v.append(g); g.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: `translate(${ng(-46, 46)}px,${ng(-80, -30)}px) scale(.9)`, opacity: 1, offset: .45, easing: 'ease-in' }, { transform: `translate(${ng(-64, 64)}px,12px) scale(.4)`, opacity: 0 }], { duration: ng(600, 900), easing: 'ease-out', fill: 'both' }).onfinish = () => g.remove(); } gon(v, px, y, 1.3); };
  nuoc(x); e.animate(D, { duration: 1250, easing: 'linear', fill: 'both' }).onfinish = () => { e.remove(); soCa--; nuoc(x + xa); }; };
dau.addEventListener('click', e => { if (e.target.closest('a')) return; const r = dau.getBoundingClientRect(), y = e.clientY - r.top; if (y > r.height * .68) caNhay(dau, e.clientX - r.left, y); });
const caTu = () => { if (dau.classList.contains('song') && !document.hidden && !html.classList.contains('mo')) caNhay(dau, ng(.34, .72) * innerWidth, ng(.84, .93) * dau.offsetHeight); setTimeout(caTu, ng(5000, 9000)); }; setTimeout(caTu, 5200);

/* đêm hội: pháo hoa, sao băng, đom đóm */
ket2.insertAdjacentHTML('beforeend', `<div class="troi-dem khong-in" aria-hidden="true"><i class="sao-bang"></i><i class="sao-bang s2"></i></div><div class="dom khong-in" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="left:${ng(2, 97).toFixed(1)}%;top:${ng(44, 82).toFixed(1)}%;--x:${ng(-60, 60).toFixed(0)}px;--y:${ng(-70, 30).toFixed(0)}px;--t:${ng(4, 8).toFixed(1)}s;--d:-${ng(0, 8).toFixed(1)}s"></i>`).join('')}</div>`);
const troiDem = $('.troi-dem'), soiHo = (x, c) => { const e = document.createElement('i'); e.className = 'soi'; e.style.cssText = `left:${x}px;background:radial-gradient(closest-side,${c}66,${c}00)`; ket2.append(e); e.animate([{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 0 }], { duration: 1900 }).onfinish = () => e.remove(); };
const hanabi = () => { if (ket2.classList.contains('song') && !document.hidden && !$('dialog[open]') && ket2.getBoundingClientRect().top < innerHeight * .5) { const x = (Math.random() < .5 ? ng(.08, .3) : ng(.7, .92)) * innerWidth; phaoHoa(troiDem, x, ng(.13, .3) * ket2.offsetHeight, ['#ffd27a', '#ff8f7a', '#ffc2cf', '#9fe0e6', '#fff1c9'], 'tron', kep(innerWidth * .085, 70, 190)); setTimeout(() => soiHo(x, '#ffc98a'), 850); } setTimeout(hanabi, ng(1500, 2700)); }; hanabi();
/* lớp hiệu ứng thứ hai */
{
  /* tên: từng chữ nhún, rê chuột vào thì bật lên */
  const h = $('h1'); let k = 0; h.setAttribute('aria-label', h.textContent.trim().normalize('NFC').replace(/\s+/g, ' '));
  const tach = n => [...n.childNodes].forEach(c => {
    if (c.nodeType !== 3) return tach(c);
    const f = document.createDocumentFragment();
    c.textContent.normalize('NFC').split(/(\s+)/).forEach(t => {
      if (!t) return; if (!t.trim()) return f.append(' ');
      const w = document.createElement('span'); w.className = 'tu-ten'; w.setAttribute('aria-hidden', 'true');
      (CA_TU ? [t] : [...t]).forEach(x => { const s = document.createElement('i'); s.className = 'kt'; s.style.setProperty('--k', k++); s.textContent = x; w.append(s); });
      f.append(w);
    });
    c.replaceWith(f);
  });
  tach(h);
  $$('.kt').forEach(s => s.addEventListener('pointerenter', () => s.animate([{ translate: '0 0', rotate: '0deg' }, { translate: '0 -.2em', rotate: ng(-14, 14) + 'deg', offset: .35 }, { translate: '0 .04em', rotate: '0deg', offset: .72 }, { translate: '0 0', rotate: '0deg' }], { duration: 620, easing: 'ease-out' })));

  /* nút hút nhẹ theo chuột */
  $$('main .nut').forEach(n => {
    n.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = n.getBoundingClientRect(); n.style.translate = `${((e.clientX - r.left - r.width / 2) * .22).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * .3).toFixed(1)}px`; });
    n.addEventListener('pointerleave', () => { n.style.translate = ''; });
  });

  /* thẻ tổng kết nghiêng 3D */
  $$('.bon article').forEach(a => nghieng(a, a, 5));

  /* lộ trình sáu bài ở mép phải */
  document.body.insertAdjacentHTML('beforeend', `<nav class="lo-trinh" aria-label="Sáu bài tập"><i class="ray"></i>${BAI.map(([n, t], i) => `<a href="#bai-${n}" style="top:${i * 20}%" aria-label="Bài ${n}: ${t}"><b>${n}</b><span>Bài ${n}</span></a>`).join('')}<i class="linh-vat">${LINH_VAT}</i></nav>`);
  const lo = $('.lo-trinh'), lv = $('.linh-vat'), cham = $$('.lo-trinh a'), bai = $$('.bai'), ten = $('.ten'), canh1 = $('#dau .canh');
  let moc = null, choL = false, cuP = -1, H = innerHeight;
  const chay = () => {
    choL = false; const y = scrollY;
    if (!moc) { H = innerHeight; moc = bai.map(b => b.getBoundingClientRect().top + scrollY); }
    const g = y + H * .35; let p = 0;
    for (let i = 0; i < 6; i++) if (g >= moc[i]) p = i + (i < 5 ? kep((g - moc[i]) / (moc[i + 1] - moc[i]), 0, 1) : 0);
    lo.classList.toggle('hien-lo', y > H * .6);
    if (Math.abs(p - cuP) > .002) { lv.style.transform = `translateY(${(p / 5 * lo.offsetHeight).toFixed(1)}px)`; const d = g >= moc[0] ? Math.floor(p + .001) : -1; cham.forEach((a, i) => a.classList.toggle('qua', i <= d)); cuP = p; }
    /* màn đầu lùi dần khi cuộn */
    if (y < H * 1.1) { const c = y / H; ten.style.translate = `0 ${(y * .3).toFixed(1)}px`; ten.style.opacity = kep(1.15 - c * 1.5, 0, 1); canh1.style.scale = (1 + c * .1).toFixed(4); }
  };
  const goiL = () => { if (!choL) { choL = true; requestAnimationFrame(chay); } }, lamMoi = () => { moc = null; cuP = -1; goiL(); };
  addEventListener('scroll', goiL, { passive: true }); addEventListener('resize', lamMoi); new ResizeObserver(lamMoi).observe(document.body); chay();

  /* phần nào hiện lần đầu thì có một đợt gió */
  new MutationObserver(ds => ds.forEach(d => { const v = d.target; if (v.matches('.vung.da') && v.id !== 'dau' && !v.dataset.gio) { v.dataset.gio = 1; if (!$('dialog[open]')) GIO(); } })).observe($('main'), { subtree: true, attributes: true, attributeFilter: ['class'] });
}

})();
