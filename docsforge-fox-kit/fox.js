/* DocsForge fox: one rig, sixteen moods. No dependencies.
   Browser:  Fox.mount(el, {mood:'idle', theme:'purple', follow:true, crop:'full'|'head'}) -> {set(mood), theme(name), look(x,y), stop()}
   Any JS:   Fox.svg('roar', {theme:'sticker'}) -> static SVG string */
(function (root) {
  const K = '#110F0D';
  const THEMES = {
    purple:  { fur: '#A541FB', dark: '#7C21C5', cream: '#FEF5E4', shade: '#EBDCBE', edge: 'none' },
    sticker: { fur: '#A541FB', dark: '#7C21C5', cream: '#FEF5E4', shade: '#EBDCBE', edge: '#FFFFFF', mark: '#B866FF' },
    orange:  { fur: '#FA7D32', dark: '#C65614', cream: '#FEF5E4', shade: '#EBDCBE', edge: 'none' },
  };
  const S = Math.sin, PI = Math.PI, wave = (t, s) => S(t * PI * 2 / s), n = v => +v.toFixed(2);
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  // y,rot,sx,sy whole body | hx,hy,hr,hs head | el,er ears (+ = folded back) | tr,tc tail lift and curl
  // f1,f2 front legs, b1,b2 hind legs | w,h,h2 eyes, gx,gy gaze, lid,tilt from above (- = angry), ck cheek from below
  // op mouth open, sw,sc smile width and curve, ny nose lift
  const BASE = { y: 0, rot: 0, sx: 1, sy: 1, hx: 0, hy: 0, hr: 0, hs: 1, el: 0, er: 0, tr: 0, tc: 0, f1: 0, f2: 0, b1: 0, b2: 0, w: 69, h: 109, h2: 109, gx: 0, gy: 0, lid: 0, tilt: 0, ck: 0, op: 0, sw: 0, sc: 0, ny: 0, gr: 0 };
  const breathe = (t, s = 3.4) => ({ sy: 1 + wave(t, s) * .008, hy: wave(t, s) * -3 });
  const jump = t => { // crouch, leap, land, settle
    const c = (t % 1.9) / 1.9, o = {};
    if (c < .2) { const k = S(c / .2 * PI / 2); return { sy: 1 - .13 * k, sx: 1 + .05 * k, hy: 22 * k, el: 10 * k, er: 10 * k, tr: -8 * k, h: 109 - 25 * k, h2: 109 - 25 * k }; }
    if (c < .66) {
      const k = (c - .2) / .46, a = S(k * PI), d = Math.cos(k * PI);
      return { y: -160 * a, rot: -9 * d * a ** .5, sy: .87 + .17 * ease(k * 5) - .02 * k, sx: 1.05 - .08 * ease(k * 5), f1: 30 * a, f2: 40 * a, b1: 32 * a, b2: 40 * a, tr: 16 * d - 6, tc: 26 * d, el: 14 * d, er: 14 * d, op: .5 * a, hy: 22 * (1 - ease(k * 5)), ck: .3 * a };
    }
    const k = (c - .66) / .34, q = Math.exp(-5 * k) * Math.cos(k * 13);
    o.sy = 1 - .14 * q; o.sx = 1 + .06 * q; o.hy = 24 * q; o.tr = 10 * q; o.tc = -22 * q; o.el = o.er = -8 * q; return o;
  };
  const roar = t => { // breathe in, roar, settle
    const c = t % 3, inn = ease(c / .5) * (1 - ease((c - .5) / .16)), out = ease((c - .5) / .16) * (1 - ease((c - 2.05) / .4)), sh = S(t * 62) * out;
    return { hy: 16 * inn - 26 * out, hx: sh * 5, hr: 5 * inn - 5 * out + S(t * 47) * out * 1.3, hs: 1 - .02 * inn + .07 * out, op: .12 + .88 * out + sh * .03, sy: 1 - .06 * inn + .02 * out, el: 14 + 12 * out, er: 14 + 12 * out, tr: 6 + 14 * out + sh * 2, tc: 10 + 14 * out + S(t * 40) * 3 * out, lid: .2 + .14 * out, ny: -8 * out, f1: -4 * out, f2: 4 * out, b1: 3 * out };
  };
  const MOODS = {
    idle:      { label: 'Idle', p: {}, still: 0, live: t => ({ ...breathe(t), tr: wave(t, 3.4) * 3, tc: wave(t - .5, 3.4) * 9, el: Math.max(0, S(t * 1.3) ** 21) * 14 }) },
    wag:       { label: 'Tail wag', p: { ck: .4, sw: 40, sc: 26 }, still: .13, live: t => ({ tr: S(t * 13) * 9, tc: S(t * 13 - .9) * 30, hr: S(t * 6.5) * 3, hy: -Math.abs(S(t * 6.5)) * 7, rot: S(t * 13) * .6, el: -4, er: -4 }) },
    jump:      { label: 'Jump', p: {}, still: .8, live: jump },
    angry:     { label: 'Angry', p: { lid: .3, tilt: -20, op: .3, el: 20, er: 20, hy: 14, sy: .97, ny: -5, gy: 3, gr: 1 }, still: .1, live: t => ({ hx: S(t * 34) * 1.6, tr: -6 + S(t * 3) * 4, tc: S(t * 9) * 12 * (S(t * 1.7) > 0 ? 1 : .3), f1: Math.max(0, S(t * 5)) * (S(t * 1.1) > .3 ? 9 : 0) }) },
    roar:      { label: 'Roar', p: { tilt: -22, gr: 1 }, mark: 'blast', still: 1.2, live: roar },
    love:      { label: 'Love', p: { ck: .42, sw: 36, sc: 22, hr: -5, el: -3, er: 5 }, mark: 'heart', still: .3, live: t => ({ hr: wave(t, 3) * 3, tr: wave(t, 1.6) * 5, tc: wave(t - .2, 1.6) * 16, ...{ hy: wave(t, 1.5) * 3 } }) },
    surprised: { label: 'Surprised', p: { w: 78, h: 132, h2: 132, gy: -6, op: .22, el: -9, er: -9, tr: 12, tc: 16, hy: -12, f1: -7 }, mark: 'bang', still: .2, live: t => ({ hy: wave(t, 1.6) * 3, tc: S(t * 22) * 2 }) },
    confused:  { label: 'Confused', p: { hr: 11, h2: 74, el: 18, er: -6, sw: 24, sc: 0 }, mark: 'question', still: .3, live: t => ({ hr: wave(t, 3.4) * 3, tc: wave(t, 2.6) * 14, tr: wave(t, 2.6) * 3 }) },
    sad:       { label: 'Sad', p: { lid: .32, tilt: 22, el: 30, er: 30, hy: 22, hr: -2, sw: 32, sc: -22, tr: -8, tc: -9, gy: 5 }, still: .2, live: t => ({ hy: wave(t, 3.8) * 4, gx: wave(t, 5) * 5, tc: wave(t, 3.8) * 4 }) },
    thinking:  { label: 'Thinking', p: { gx: 14, gy: -16, hr: -5, el: 0, er: -6 }, mark: 'dots', still: .5, live: t => ({ ...breathe(t), hr: wave(t, 4) * 1.6, tr: wave(t, 2.4) * 3, tc: wave(t - .3, 2.4) * 13 }) },
    searching: { label: 'Searching', p: { hy: 26, hs: 1.01, h: 92, h2: 92, el: -5, er: -5, tr: 6 }, mark: 'lens', still: .55, live: t => ({ gx: wave(t, 2.4) * 20, hx: wave(t, 2.4) * 16, hr: wave(t, 2.4) * 3, ny: -Math.abs(S(t * 11)) * 6, tc: wave(t, 1.2) * 12 }) },
    forging:   { label: 'Forging docs', p: { gx: -4, gy: 9, lid: .16, tilt: -7 }, mark: 'page', still: 3.1, live: t => { const c = (t % .9) / .9, up = c < .62 ? ease(c / .5) : 1 - ease((c - .62) / .1), hit = c > .7 ? Math.exp(-(c - .7) * 16) : 0; return { f1: 32 * up, hy: 9 * up * -.6 + 13 * hit, sy: 1 - .025 * hit, hr: -2 * up, tr: 4 * up, tc: 14 * up - 12 * hit, el: 6 * hit, er: 6 * hit }; } },
    talking:   { label: 'Talking', p: {}, mark: 'bars', still: .22, live: t => ({ op: .05 + Math.abs(S(t * 9) * S(t * 5.3 + 1)) * .42, hy: S(t * 9) * 3, hr: wave(t, 2.6) * 2, tc: wave(t, 1.8) * 12, tr: wave(t, 1.8) * 3 }) },
    done:      { label: 'Done', p: { ck: .34, op: .24, hy: -8, el: -4, er: -4 }, mark: 'check', still: .1, live: t => ({ tr: 5 + S(t * 9) * 6, tc: S(t * 9 - .9) * 20, hy: -Math.abs(wave(t, 1.6)) * 7 }) },
    alert:     { label: 'Incomplete', p: { w: 72, h: 120, h2: 120, el: -8, er: -8, sw: 26, sc: 0, tr: 9, tc: 10 }, mark: 'warn', still: .2, live: t => ({ hx: (t % 2.4) < .45 ? S(t * 40) * 5 : 0, tc: wave(t, 2) * 5 }) },
    sleeping:  { label: 'Sleeping', p: { h: 17, h2: 17, w: 80, gy: 26, hy: 34, hr: 4, el: 16, er: 14, tr: -8, tc: -5, sy: .97 }, mark: 'zed', still: .6, live: t => ({ sy: wave(t, 4.4) * .014, hy: wave(t, 4.4) * -5, tc: wave(t, 4.4) * 4 }) },
  };
  const ADD = new Set(['jump', 'roar']); // moods whose live values are absolute, not offsets
  function pose(m, t) {
    const o = { ...BASE, ...MOODS[m].p }, l = MOODS[m].live(t);
    for (const k in l) o[k] = ADD.has(m) || k === 'sy' && l[k] > .5 ? l[k] * (k === 'sy' && !ADD.has(m) ? (MOODS[m].p.sy || 1) : 1) : o[k] + l[k];
    return o;
  }
  // ---- shapes, in the original artwork's coordinates ----
  const TAIL = {
    fur: 'M14 392C80 366 170 370 249 413C322 454 355 535 392 602C408 631 428 648 445 663L540 700L500 800L386 820C330 850 262 852 204 830C122 792 66 702 53 618C50 592 48 566 50 540L73 541C70 482 48 432 14 392Z',
    tip: 'M45 403C110 384 190 397 243 437C283 470 304 506 308 545L245 519C257 550 257 580 252 610L172 577C168 606 170 634 173 662L119 627C111 648 104 668 99 690C78 652 68 604 72 555L100 562C95 502 78 450 45 403Z',
    shade: 'M445 657C405 706 355 746 273 742C278 758 287 770 298 782C265 800 232 807 202 804C226 832 262 847 296 845C332 842 362 831 386 820L520 790L520 660Z',
  };
  const TP = {}; for (const k in TAIL) TP[k] = TAIL[k].match(/[A-Z]|-?[\d.]+/g);
  function bend(k, tr, tc) { // rotates points round the tail root, more towards the tip
    const src = TP[k]; let out = '', i = 0;
    while (i < src.length) {
      if (/[A-Z]/.test(src[i])) { out += src[i++]; continue; }
      const x = +src[i++] - 450, y = +src[i++] - 760, s = clamp((-x - 20) / 400 + clamp(-y / 400) * .35), a = (tr * clamp(-x / 60 + .3) + tc * s * s) * PI / 180, c = Math.cos(a), q = S(a);
      out += n(450 + x * c - y * q) + ' ' + n(760 + x * q + y * c) + ' ';
    }
    return out;
  }
  const P = {
    torso: 'M560 540C470 600 440 650 428 700L432 770C470 815 510 826 545 822L600 832L700 828L790 818L905 800C935 752 957 722 958 688C960 662 955 640 946 620L900 540Z',
    b1: 'M512 606C470 624 440 655 424 704C408 760 396 815 371 866C405 880 440 886 476 886C482 868 492 856 508 848C524 838 534 822 545 824L593 834C590 780 578 745 566 700L540 600Z',
    b1fur: 'M512 606C470 624 440 655 424 704C408 760 396 815 371 866C402 879 432 885 462 886C466 872 470 862 477 857C520 828 550 785 566 710L545 600Z',
    b1foot: 'M371 865C405 880 440 887 477 885C473 896 469 910 477 914C492 920 498 938 497 954C496 972 488 981 474 984L367 984C347 981 336 966 338 946C341 922 360 895 371 865Z',
    b2: 'M545 780L600 780L596 874C584 873 570 870 556 865C558 852 562 843 563 830Z',
    b2foot: 'M553 862C568 869 582 872 598 874L604 906C626 914 634 936 630 956C626 966 612 966 598 966L563 961C544 958 534 945 537 927C543 905 549 884 553 862Z',
    f1: 'M566 712C580 770 590 830 593 890L706 891L711 715L690 640L590 640Z',
    f1foot: 'M592 888L708 890C709 903 707 915 718 919C738 925 748 944 747 960C746 980 735 991 718 992L614 992C594 990 584 975 585 960C590 935 594 912 592 888Z',
    f2: 'M786 800C794 830 800 860 802 888L921 884C921 850 922 815 924 780L935 700L800 700Z',
    f2foot: 'M799 887L924 883C924 896 928 905 937 908C961 915 972 938 971 962C970 980 955 991 938 991L835 991C817 989 808 977 804 962C799 940 803 912 799 887Z',
    chest: 'M700 540L676 610C668 617 660 625 654 634L671 649L644 659C662 682 688 704 712 721L711 798L744 796C742 808 738 817 733 826C790 828 835 805 851 752C857 760 861 768 864 773C885 745 903 715 905 687L931 699C936 665 915 625 881 607L850 540Z',
    chestShade: 'M676 560L676 610L655 634C730 645 830 642 903 624L881 606L870 560Z',
    neckShade: 'M560 570L505 614C550 632 600 642 657 641L654 634L676 608L680 570Z',
    pit1: 'M711 798L744 796C739 820 727 836 707 849Z', pit2: 'M846 796C830 808 810 814 787 815L793 841C815 832 835 815 846 796Z',
    ear: 'M427 374C398 255 408 120 465 8C469 0 478 -1 490 4C565 48 628 105 680 170L720 300L460 390Z',
    earIn: 'M489 61C492 60 495 62 514 78L514 98L545 226L522 235C516 237 514 239 514 245L514 283C497 290 478 298 460 307C452 220 458 135 489 61Z',
    earFur: 'M499 93C503 91 507 93 510 97C530 125 555 150 581 170L600 152C604 151 606 153 607 156C618 172 624 190 623 205C622 209 620 210 616 210C592 214 567 220 544 228C535 212 524 198 512 183L534 181C515 155 503 125 499 93Z',
    cap: 'M660 171C735 155 800 155 878 171L960 330L580 330Z',
    face: 'M772 191C740 190 705 193 676 198C671 200 669 203 667 207L650 246C648 251 646 252 640 252C600 258 560 269 518 284L518 320C518 324 516 325 512 326C490 335 470 345 454 358L445 380C444 383 442 383 440 383L396 381C400 404 409 424 422 443L374 452C383 487 410 522 454 551L440 570C500 606 620 612 772 611Z',
    muzzle: 'M772 468C735 466 700 465 665 470C660 471 657 473 655 477L643 506C642 509 640 511 637 511C560 512 480 502 412 482C427 508 452 530 482 547L468 566C560 600 680 611 772 611Z',
    jaw: 'M632 540L903 540C902 568 894 588 876 598L659 598C641 588 633 568 632 540Z',
  };
  const both = d => `<path d="${d}"/><path d="${d}" transform="matrix(-1 0 0 1 1535 0)"/>`;
  const ears = d => `<g data-b="transform:el"><path d="${d}"/></g><g transform="matrix(-1 0 0 1 1541 0)"><g data-b="transform:er"><path d="${d}"/></g></g>`;
  const g = (k, s, x = '') => `<g data-b="transform:${k}"${x}>${s}</g>`, pt = (d, f) => `<path d="${d}"${f ? ` fill="${f}"` : ''}/>`;
  const silBody = `<path data-b="d:tail"/>` + g('b2', pt(P.b2)) + g('b1', pt(P.b1)) + pt(P.torso) + g('f2', pt(P.f2)) + g('f1', pt(P.f1)), silHead = g('head', `<g data-b="transform:jaw">${pt(P.jaw)}</g>` + both(P.face));
  const feetBody = g('b2', pt(P.b2foot)) + g('b1', pt(P.b1foot)) + g('f2', pt(P.f2foot)) + g('f1', pt(P.f1foot)), feetHead = g('head', ears(P.ear) + pt(P.cap));
  function template(c, crop) {
    const all = crop !== 'head', sil = (all ? silBody : '') + silHead, feet = (all ? feetBody : '') + feetHead;
    const eye = i => `<rect data-b="x:ex${i};y:ey${i};width:ew;height:eh${i};rx:er${i}" fill="${K}"/><rect data-b="x:lx${i};y:ly${i};transform:lt${i}" width="124" height="70" fill="${c.fur}"/><ellipse data-b="cx:cx${i};cy:cy${i}" rx="56" ry="40" fill="${c.fur}"/>`;
    return `<ellipse cx="640" cy="992" ry="16" data-b="rx:shr;opacity:sho" fill="${c.dark}"/><g data-b="transform:root">`
      + (c.edge === 'none' ? '' : `<g fill="${c.edge}" stroke="${c.edge}" stroke-width="62" stroke-linejoin="round">${sil}</g><g fill="${c.edge}" stroke="${c.edge}" stroke-width="40" stroke-linejoin="round">${feet}</g>`)
      + `<g fill="${K}" stroke="${K}" stroke-width="23" stroke-linejoin="round">${sil}</g>`
      + (!all ? '' : `<path data-b="d:tail" fill="${c.fur}"/><path data-b="d:shade" fill="${c.dark}"/><path data-b="d:tip" fill="${c.cream}"/>`
      + g('b2', pt(P.b2, c.dark) + pt(P.b2foot, K)) + pt(P.torso, c.fur) + g('b1', pt(P.b1, c.dark) + pt(P.b1fur, c.fur) + pt(P.b1foot, K))
      + g('f2', pt(P.f2, c.fur) + pt(P.f2foot, K)) + g('f1', pt(P.f1, c.fur) + pt(P.f1foot, K))
      + pt(P.pit1, c.dark) + pt(P.pit2, c.dark) + pt(P.neckShade, c.dark) + pt(P.chest, c.cream) + pt(P.chestShade, c.shade))
      + g('head', `<g fill="${K}">${ears(P.ear)}</g><g fill="${c.cream}">${ears(P.earIn)}</g><g fill="${c.fur}">${ears(P.earFur)}</g>` + pt(P.cap, K)
        + `<g data-b="transform:jaw;stroke-width:jsw" fill="${c.cream}" stroke="${K}" stroke-linejoin="round">${pt(P.jaw)}</g><g fill="${c.fur}">${both(P.face)}</g>` + eye(0) + eye(1) + `<g fill="${c.cream}">${both(P.muzzle)}</g>`
        + `<path data-b="d:smile;opacity:smo" fill="none" stroke="${K}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`
        + `<rect data-b="x:mx;y:my;width:mw;height:mh;rx:mr;opacity:mo" fill="${K}"/><rect data-b="x:tx;y:ty;width:tw;height:th;rx:trx" fill="#FF8F9C"/><path data-b="d:fang" fill="#FFFFFF"/>`
        + `<g data-b="transform:nose" fill="${K}"><rect x="692" y="437" width="150" height="56" rx="13"/><rect x="728" y="480" width="76" height="62" rx="11" data-b="opacity:snout"/></g>`)
      + `</g><g data-b="transform:mark" fill="${c.mark || c.fur}" color="${c.mark || c.fur}" class="mk"></g>`;
  }
  const HX = 767, HY = 600;
  function values(p, t, ms) {
    const v = {}, o = clamp(p.op, 0, 1.1), rot = (a, x, y) => `rotate(${n(a)} ${x} ${y})`;
    v.root = `translate(600 ${n(992 + p.y)}) rotate(${n(p.rot)} 0 -400) scale(${n(p.sx)} ${n(p.sy * 1)}) translate(-600 -992)`;
    v.shr = n(330 + p.y * .7); v.sho = n(clamp(-p.y / 90) * .22);
    v.tail = bend('fur', p.tr, p.tc); v.tip = bend('tip', p.tr, p.tc); v.shade = bend('shade', p.tr, p.tc);
    v.b1 = rot(p.b1, 490, 720); v.b2 = rot(p.b2, 575, 780); v.f1 = rot(-p.f1, 645, 700); v.f2 = rot(-p.f2, 865, 700);
    v.head = `translate(${n(HX + p.hx)} ${n(HY + p.hy)}) rotate(${n(p.hr)}) scale(${n(p.hs)}) translate(${-HX} ${-HY})`;
    v.el = rot(-p.el, 560, 290); v.er = rot(-p.er, 560, 290);
    const jo = clamp((o - .55) / .45); v.jsw = n(clamp(jo * 5) * 22); v.jaw = `translate(0 ${n(jo * 84)})`; v.nose = `translate(0 ${n(p.ny)})`;
    v.ew = n(p.w);
    [[-1, p.h], [1, p.h2]].forEach(([s, h], i) => {
      const x = 767.5 + s * 176 + p.gx, b = 479 + p.gy + (h > 60 ? (h - 109) / 2 : -36), y = b - h, r = Math.min(p.w, h);
      v['ex' + i] = n(x - p.w / 2); v['ey' + i] = n(y); v['eh' + i] = n(h); v['er' + i] = n(r > 40 ? 14 : r * .4);
      const ly = y + h * p.lid - (p.lid > .01 ? 0 : 16); v['lx' + i] = n(x - 62); v['ly' + i] = n(ly - 70); v['lt' + i] = rot(s * p.tilt, n(x), n(ly));
      v['cx' + i] = n(x); v['cy' + i] = n(b + 42 - h * p.ck);
    });
    const w = 60 + o * 48, h = o * 156, y0 = 490 + p.ny * .5, vis = clamp(o * 14);
    v.mx = n(HX - w); v.my = n(y0); v.mw = n(w * 2); v.mh = n(h); v.mr = n(Math.min(26, h * .4)); v.mo = n(vis); v.snout = o > .08 ? 0 : 1;
    const th = Math.max(0, h * .3 - 5); v.tx = n(HX - w * .52); v.tw = n(w * 1.04); v.th = n(th); v.ty = n(y0 + h - th - 9); v.trx = n(Math.min(18, th / 2));
    const fl = clamp(h - 12, 0, 16 + 34 * o), fx = w - 22, lf = p.gr * clamp(h - 34, 0, 28);
    v.fang = [-1, 1].map(s => `M${n(HX + s * fx - 15)} ${n(y0 + 1)}h30l-15 ${n(fl)}Z` + (lf > 3 ? `M${n(HX + s * (fx - 9) - 11)} ${n(y0 + h - 5)}h22l-11 ${n(-lf)}Z` : '')).join('');
    v.smile = p.sc >= 0 ? `M${n(HX - p.sw)} 556Q${n(HX - p.sw / 2)} ${n(556 + p.sc)} ${HX} ${n(556 - p.sc * .3)}Q${n(HX + p.sw / 2)} ${n(556 + p.sc)} ${n(HX + p.sw)} 556` : `M${n(HX - p.sw)} 578Q${HX} ${n(578 + p.sc * 1.5)} ${n(HX + p.sw)} 578`;
    v.smo = n(clamp(p.sw / 12) * (1 - vis));
    v.mark = `translate(${n(770 + p.hx + p.hr * 7)} ${n(64 + p.hy * .8 + p.y)}) scale(${n(ms * 3)})`;
    return v;
  }
  const sq = (x, y, s, o = 1) => `<rect x="${n(x - s / 2)}" y="${n(y - s / 2)}" width="${n(s)}" height="${n(s)}" rx="${n(s * .22)}" opacity="${n(o)}"/>`;
  const st = d => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
  const MARKS = { // sit between the ears, centred on 0,0
    dots: t => [0, 1, 2].map(i => { const k = Math.max(0, S(t * 5 - i * .9)); return sq(-17 + i * 17, -k * 8, 12, .4 + .6 * k); }).join(''),
    heart: t => `<path transform="scale(${n(1 + Math.max(0, wave(t, 1.3)) * .14)})" d="M0 17C-25 0 -20 -16 -10 -16C-4 -16 -1 -12 0 -8C1 -12 4 -16 10 -16C20 -16 25 0 0 17Z"/>`,
    question: () => st('M-9 -9C-9 -21 10 -20 10 -8C10 0 0 -1 0 7') + sq(0, 20, 9),
    bang: () => '<rect x="-5" y="-22" width="10" height="27" rx="3"/>' + sq(0, 16, 10),
    warn: t => `<g opacity="${n(.75 + .25 * wave(t, .8))}"><path d="M0 -21L25 20H-25Z" stroke="currentColor" stroke-width="8" stroke-linejoin="round"/><rect x="-3.5" y="-11" width="7" height="17" rx="2.5" fill="#fff"/><rect x="-3.5" y="10" width="7" height="7" rx="2.5" fill="#fff"/></g>`,
    check: () => st('M-15 1L-4 12L16 -11'),
    lens: () => '<circle cx="-3" cy="-4" r="12" fill="none" stroke="currentColor" stroke-width="7"/>' + st('M8 7L16 15'),
    bars: t => [0, 1, 2, 3].map(i => { const h = 11 + Math.abs(S(t * 6 + i * 1.7)) * 22; return `<rect x="${-25 + i * 14}" y="${n(-h / 2)}" width="8" height="${n(h)}" rx="2.5"/>`; }).join(''),
    zed: t => `<g transform="translate(${n(wave(t, 4.4) * 2)} ${n(-wave(t, 4.4) * 3)})">` + st('M-10 -11H9L-10 10H10') + '</g>',
    blast: t => { const c = t % 3, a = ease((c - .5) / .16) * (1 - ease((c - 2.05) / .3)); return `<g opacity="${n(a)}">` + [-25, 0, 25].map((d, i) => `<g transform="rotate(${d} 0 62)"><rect x="-4.5" y="${n(-22 - 7 * Math.abs(S(t * 16 + i * 1.3)))}" width="9" height="${n(16 + 9 * Math.abs(S(t * 16 + i * 1.3)))}" rx="3"/></g>`).join('') + '</g>'; },
    page: t => { const k = (t % 3.6) / .9; return '<path d="M-18 -26H8L18 -16V26H-18Z" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/>' + [0, 1, 2].map(i => { const a = clamp((k - i - .7) * 7) ; return `<rect x="-9" y="${-9 + i * 10}" width="${n([18, 13, 18][i] * a)}" height="5" rx="1.5"/>`; }).join(''); },
  };
  const BOX = { full: '-190 -225 1450 1265', head: '330 -30 875 700' };
  const bake = (s, v) => s.replace(/ data-b="([^"]+)"/g, (_, b) => b.split(';').map(x => { const [a, k] = x.split(':'); return ` ${a}="${v[k]}"`; }).join(''));
  function svg(mood = 'idle', { theme = 'purple', size, crop = 'full', t = null, mark = true } = {}) {
    const m = MOODS[mood], tt = t ?? m.still, p = mood === 'idle' && t == null ? { ...BASE } : pose(mood, tt), mk = m.mark && mark && crop === 'full';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${BOX[crop]}"${size ? ` height="${size}"` : ''} role="img" aria-label="DocsForge fox, ${m.label.toLowerCase()}">${bake(template(THEMES[theme], crop), values(p, tt, mk ? 1 : 0)).replace(/class="mk">/, mk ? '>' + MARKS[m.mark](tt) : '>')}</svg>`;
  }
  function mount(el, { mood = 'idle', theme = 'purple', follow = false, crop = 'full' } = {}) {
    const still = root.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
    el.innerHTML = `<svg viewBox="${BOX[crop]}" width="100%" height="100%" role="img" style="overflow:${crop === 'full' ? 'visible' : 'hidden'}"></svg>`;
    const s = el.firstChild; let binds, mk;
    const build = () => { s.innerHTML = template(THEMES[theme], crop); binds = []; s.querySelectorAll('[data-b]').forEach(e => { e.dataset.b.split(';').forEach(x => binds.push([e, ...x.split(':'), null])); e.removeAttribute('data-b'); }); mk = s.querySelector('.mk'); };
    let t0 = performance.now() / 1000, ms0 = 0, cur = pose(mood, 0), from = cur, at = -9, mark = MOODS[mood].mark, old = null, look = { x: 0, y: 0 }, lk = { x: 0, y: 0 }, nextBlink = 1.5 + Math.random() * 2, raf = 0, seen = true;
    const label = () => s.setAttribute('aria-label', 'DocsForge fox, ' + MOODS[mood].label.toLowerCase());
    function frame() {
      const t = performance.now() / 1000 - t0, mt = still ? MOODS[mood].still : t - ms0, k = still ? 1 : clamp((t - at) / .3), e = ease(k);
      const to = pose(mood, mt), p = {}; for (const i in to) p[i] = from[i] + (to[i] - from[i]) * e;
      cur = { ...p };
      lk.x += (look.x - lk.x) * .12; lk.y += (look.y - lk.y) * .12;
      if (follow && !['sleeping', 'thinking', 'searching', 'jump'].includes(mood)) { p.gx += lk.x * 15; p.gy += lk.y * 11; p.hx += lk.x * 10; p.hy += lk.y * 6; p.hr += lk.x * 2; }
      if (!still && !['sleeping', 'roar'].includes(mood)) {
        if (t > nextBlink + .17) nextBlink = t + 2.2 + Math.random() * 3;
        const b = (t - nextBlink) / .17; if (b > 0 && b < 1) { const q = 1 - S(b * PI) * .86; p.h = Math.max(14, p.h * q); p.h2 = Math.max(14, p.h2 * q); }
      }
      const so = k < .4 && old, m = so ? old : k < .4 ? null : mark, ms = crop === 'head' ? 0 : so ? 1 - k / .4 : clamp((k - .4) / .6);
      const v = values(p, t, ms);
      for (const b of binds) { const x = String(v[b[2]]); if (x !== b[3]) { b[0].setAttribute(b[1], x); b[3] = x; } }
      mk.innerHTML = m && ms > .02 ? MARKS[m](mt) : '';
      raf = !still && seen ? requestAnimationFrame(frame) : 0;
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    build(); label(); frame();
    if (root.IntersectionObserver) new IntersectionObserver(r => { seen = r[r.length - 1].isIntersecting; if (seen) kick(); }).observe(el);
    return {
      set(m) { if (!MOODS[m]) return; from = cur; old = mark; mood = m; mark = MOODS[m].mark; at = ms0 = performance.now() / 1000 - t0; label(); kick(); },
      theme(x) { if (THEMES[x]) { theme = x; build(); kick(); } },
      look(x, y) { look = { x: clamp(x, -1, 1), y: clamp(y, -1, 1) }; },
      stop() { cancelAnimationFrame(raf); raf = 0; seen = false; },
    };
  }
  const api = { svg, mount, MOODS, THEMES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Fox = api;
})(typeof window !== 'undefined' ? window : globalThis);
