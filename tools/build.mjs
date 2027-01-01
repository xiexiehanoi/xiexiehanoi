// 프로필 README용 애니메이션 SVG 생성 (외부 서비스 없이 저장소에 직접 넣는다)
// 사용: node tools/build.mjs [이력서 data.json 경로]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const SRC = process.argv[2] ?? '/Users/gfw/Desktop/project/Real-estate-me/resume-notion/ppt/data.json';
const D = JSON.parse(readFileSync(SRC, 'utf8'));
const OUT = join(ROOT, 'assets');
mkdirSync(OUT, { recursive: true });

const FONT = "'Pretendard','Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',system-ui,sans-serif";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// 글자 폭 추정(px, 굵기 600 실측 기준): 한글 0.87 · 대문자 0.6 · 숫자 0.54 · 소문자 0.44 · 가운뎃점 0.31 · 마침표류 0.26 · 공백 0.25
// Windows(맑은 고딕)는 조금 넓어 커서가 마지막 글자에 살짝 닿을 수 있다
const textW = (s, fs) => [...s].reduce((a, ch) => a + fs * (/[\u3131-\uD79D]/.test(ch) ? 0.87 : /[A-Z]/.test(ch) ? 0.6 : /[0-9]/.test(ch) ? 0.54 : ch === ' ' ? 0.25 : ch === '·' ? 0.31 : /[.,:;]/.test(ch) ? 0.26 : 0.44), 0);
const save = (name, svg) => { writeFileSync(join(OUT, name), svg.trim() + '\n'); console.log('saved', name); };

// 시드 고정 난수 (빌드할 때마다 별 위치가 바뀌지 않게)
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const W = 840;
const BG = `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b1022"/><stop offset="1" stop-color="#16244d"/></linearGradient>`;
const GRAD_TEXT = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0" spreadMethod="reflect">
  <stop offset="0" stop-color="#60a5fa"/><stop offset="0.5" stop-color="#2dd4bf"/><stop offset="1" stop-color="#a78bfa"/>
  <animateTransform attributeName="gradientTransform" type="translate" values="-0.5 0;0.5 0;-0.5 0" dur="8s" repeatCount="indefinite"/></linearGradient>`;

// 1. 헤더: 오로라 배경 + 반짝이는 별 + 물결 + 이름
{
  const H = 250;
  const stars = Array.from({ length: 36 }, () => {
    const x = (rnd() * W).toFixed(0), y = (rnd() * 170).toFixed(0), r = (0.6 + rnd() * 1.4).toFixed(1), d = (2 + rnd() * 4).toFixed(1), b = (rnd() * 4).toFixed(1);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"><animate attributeName="opacity" values="0.1;0.9;0.1" dur="${d}s" begin="${b}s" repeatCount="indefinite"/></circle>`;
  }).join('');
  const wave = (y, amp, color, op, dur, rev) => {
    const seg = (x0) => `Q ${x0 + 105} ${y - amp} ${x0 + 210} ${y} T ${x0 + 420} ${y}`;
    let d = `M 0 ${y} `;
    for (let x = 0; x < W * 2; x += 420) d += seg(x) + ' ';
    d += `L ${W * 2} ${H} L 0 ${H} Z`;
    return `<path d="${d}" fill="${color}" opacity="${op}"><animateTransform attributeName="transform" type="translate" values="${rev ? `-${W} 0;0 0` : `0 0;-${W} 0`}" dur="${dur}s" repeatCount="indefinite"/></path>`;
  };
  save('header.svg', `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(D.name)} — ${esc(D.title)}">
<defs>${BG}${GRAD_TEXT('name')}
  <radialGradient id="b1"><stop offset="0" stop-color="#3b82f6" stop-opacity=".55"/><stop offset="1" stop-color="#3b82f6" stop-opacity="0"/></radialGradient>
  <radialGradient id="b2"><stop offset="0" stop-color="#14b8a6" stop-opacity=".45"/><stop offset="1" stop-color="#14b8a6" stop-opacity="0"/></radialGradient>
  <radialGradient id="b3"><stop offset="0" stop-color="#8b5cf6" stop-opacity=".45"/><stop offset="1" stop-color="#8b5cf6" stop-opacity="0"/></radialGradient>
  <clipPath id="clip"><rect width="${W}" height="${H}" rx="20"/></clipPath>
</defs>
<style>
  text { font-family: ${FONT}; }
  @keyframes up { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
  .a { animation: up 0.9s cubic-bezier(.2,.7,.2,1) both; }
  .d1 { animation-delay: .1s; } .d2 { animation-delay: .35s; } .d3 { animation-delay: .6s; }
</style>
<g clip-path="url(#clip)">
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <circle cx="140" cy="60" r="200" fill="url(#b1)"><animate attributeName="cx" values="140;300;140" dur="14s" repeatCount="indefinite"/></circle>
  <circle cx="640" cy="40" r="220" fill="url(#b3)"><animate attributeName="cy" values="40;120;40" dur="11s" repeatCount="indefinite"/></circle>
  <circle cx="480" cy="200" r="190" fill="url(#b2)"><animate attributeName="cx" values="480;360;480" dur="16s" repeatCount="indefinite"/></circle>
  ${stars}
  ${wave(205, 14, '#1d4ed8', 0.35, 14, false)}
  ${wave(218, 10, '#0d9488', 0.35, 10, true)}
  ${wave(232, 8, '#0b1022', 0.9, 18, false)}
  <text x="48" y="70" class="a d1" font-size="14" font-weight="700" letter-spacing="3" fill="#93c5fd">AI AGENT · FULL-STACK DEVELOPER</text>
  <text x="46" y="128" class="a d2" font-size="52" font-weight="800" fill="url(#name)">${esc(D.name)} <tspan font-size="30" font-weight="700" fill="#e2e8f0" dx="6">Sangwoo Kim</tspan></text>
  <text x="48" y="166" class="a d3" font-size="18" fill="#cbd5e1">설계부터 배포·운영까지, AI 에이전트와 함께 실서비스를 만듭니다</text>
</g>
</svg>`);
}

// 2. 타이핑: 터미널 모양 한 줄에 문구가 차례로 쳐졌다 지워진다
{
  const H = 64, FS = 20, X0 = 112;
  const lines = [
    `${D.stats.find((s) => s.label.includes('실서비스')).value.replace('개', '')}개 실서비스를 설계부터 배포·운영까지`,
    'Next.js · TypeScript · Supabase · Flutter',
    'Claude Code·Codex로 만들고, 테스트로 검증합니다',
    '의료 · 커머스 · 돌봄 · 공공 데이터',
  ];
  const n = lines.length, T = n * 4.2;
  const kt = (i, w) => {
    const s = i / n, u = 1 / n;
    const pts = [[s, 0], [s + u * 0.32, w], [s + u * 0.8, w], [s + u * 0.94, 0]];
    if (s > 0) pts.unshift([0, 0]);
    pts.push([1, 0]);
    return { keyTimes: pts.map((p) => +p[0].toFixed(4)).join(';'), values: pts.map((p) => p[1].toFixed(1)).join(';') };
  };
  const body = lines.map((l, i) => {
    const w = textW(l, FS) + 4;
    const a = kt(i, w);
    const cx = { keyTimes: a.keyTimes, values: a.values.split(';').map((v) => (X0 + +v + 3).toFixed(1)).join(';') };
    // 커서는 자기 줄이 쳐지는 구간에만 보인다
    const s0 = i / n, s1 = (i + 0.95) / n;
    const vis = s0 === 0 ? { keyTimes: `0;${s1.toFixed(4)}`, values: '1;0' } : { keyTimes: `0;${s0.toFixed(4)};${s1.toFixed(4)}`, values: '0;1;0' };
    return `<clipPath id="c${i}"><rect x="${X0}" y="0" height="${H}" width="0"><animate attributeName="width" calcMode="linear" dur="${T}s" repeatCount="indefinite" keyTimes="${a.keyTimes}" values="${a.values}"/></rect></clipPath>
  <text x="${X0}" y="40" font-size="${FS}" font-weight="600" fill="#e2e8f0" clip-path="url(#c${i})">${esc(l)}</text>
  <rect y="22" width="10" height="24" rx="2" fill="#2dd4bf" opacity="0"><animate attributeName="x" dur="${T}s" repeatCount="indefinite" keyTimes="${cx.keyTimes}" values="${cx.values}"/><animate attributeName="opacity" dur="${T}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${vis.keyTimes}" values="${vis.values}"/></rect>`;
  }).join('\n  ');
  save('typing.svg', `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(lines.join(' / '))}">
<defs>${BG}</defs>
<style>text { font-family: ${FONT}; }</style>
<rect width="${W}" height="${H}" rx="14" fill="url(#bg)"/>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="#334155"/>
<circle cx="26" cy="32" r="6" fill="#f87171"/><circle cx="46" cy="32" r="6" fill="#fbbf24"/><circle cx="66" cy="32" r="6" fill="#34d399"/>
<text x="88" y="40" font-size="${FS}" font-weight="800" fill="#60a5fa">❯</text>
${body}
</svg>`);
}

// 3. 숫자 카드 4개: 차례로 떠오르고 빛이 훑고 지나간다
{
  const H = 140, gap = 16, cw = (W - gap * 3) / 4;
  const items = [
    [D.stats.find((s) => s.label.includes('실서비스')).value, '실서비스 프로젝트'],
    [D.stats.find((s) => s.label.includes('AI')).value, 'AI 기능 탑재'],
    ['2년+', '개발 경력 (AI 에이전트 기반)'],
    [D.stats.find((s) => s.label.includes('강의')).value, '강의 · 출강'],
  ];
  const cards = items.map(([v, l], i) => {
    const x = i * (cw + gap);
    return `<g class="a" style="animation-delay:${(0.12 * i).toFixed(2)}s">
    <rect x="${x + 0.5}" y="10.5" width="${cw - 1}" height="${H - 21}" rx="16" fill="url(#bg)" stroke="url(#edge)"/>
    <text x="${x + 24}" y="74" font-size="40" font-weight="800" fill="url(#num)">${esc(v)}</text>
    <text x="${x + 24}" y="104" font-size="14" fill="#94a3b8">${esc(l)}</text>
  </g>`;
  }).join('\n  ');
  save('stats.svg', `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(items.map((x) => x.join(' ')).join(', '))}">
<defs>${BG}${GRAD_TEXT('num')}
  <linearGradient id="edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b82f6" stop-opacity=".8"/><stop offset="1" stop-color="#8b5cf6" stop-opacity=".3"/></linearGradient>
  <linearGradient id="shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity=".09"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <clipPath id="cards">${items.map((_, i) => `<rect x="${i * (cw + gap)}" y="10" width="${cw}" height="${H - 20}" rx="16"/>`).join('')}</clipPath>
</defs>
<style>
  text { font-family: ${FONT}; }
  @keyframes up { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
  .a { animation: up .8s cubic-bezier(.2,.7,.2,1) both; }
</style>
  ${cards}
<g clip-path="url(#cards)"><rect x="-300" y="0" width="240" height="${H}" fill="url(#shine)" transform="skewX(-20)"><animate attributeName="x" values="-300;${W + 200}" dur="4.5s" begin="1s" repeatCount="indefinite"/></rect></g>
</svg>`);
}

// 4. 프로젝트 타임라인: 막대가 차례로 자라고, 진행 중인 프로젝트는 끝점이 깜빡인다
{
  const ym = (t) => { const [y, m] = t.split('.').map(Number); return y * 12 + m - 1; };
  const ps = D.projects.map((p) => {
    const parts = p.period.match(/\d{4}\.\d{2}/g);
    return { t: p.title, a: ym(parts[0]), b: /현재/.test(p.period) ? null : ym(parts[parts.length - 1]) };
  });
  const start = Math.min(...ps.map((p) => p.a));
  const last = Math.max(...ps.map((p) => p.b ?? 0)) + 1;
  const months = last - start + 1;
  const LX = 190, RX = W - 28, top = 64, rowH = 28, H = top + ps.length * rowH + 20;
  const mx = (m) => LX + ((m - start) / months) * (RX - LX);
  const grid = [];
  for (let m = start; m <= start + months; m++) {
    const mm = (m % 12) + 1, yy = Math.floor(m / 12) % 100;
    grid.push(`<line x1="${mx(m).toFixed(1)}" y1="${top - 8}" x2="${mx(m).toFixed(1)}" y2="${H - 16}" stroke="#1e293b"/>`);
    if (m < start + months && (mm === 1 || m === start || (m - start) % 3 === 0)) grid.push(`<text x="${(mx(m) + 4).toFixed(1)}" y="${top - 14}" font-size="11" fill="#64748b">${mm === 1 || m === start ? `${yy}.${String(mm).padStart(2, '0')}` : mm}</text>`);
  }
  const rows = ps.map((p, i) => {
    const y = top + i * rowH, x = mx(p.a), x2 = p.b === null ? RX : mx(p.b + 1), w = Math.max(x2 - x, 8);
    // 기본 너비는 최종값(애니메이션을 못 그리는 곳에서도 막대가 보이게), 재생 시 0부터 차례로 자란다
    const delay = 0.25 + i * 0.09, dur = delay + 0.8, k = (delay / dur).toFixed(3);
    const dot = p.b === null ? `<circle cx="${(x + w).toFixed(1)}" cy="${y + 10}" r="5" fill="#2dd4bf"><animate attributeName="r" values="4;8;4" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;.35;1" dur="1.6s" repeatCount="indefinite"/></circle>` : '';
    return `<text x="28" y="${y + 15}" font-size="13" font-weight="600" fill="#cbd5e1">${esc(p.t)}</text>
  <rect x="${x.toFixed(1)}" y="${y + 3}" height="14" rx="7" width="${w.toFixed(1)}" fill="url(#bar)"><animate attributeName="width" values="0;0;${w.toFixed(1)}" keyTimes="0;${k};1" dur="${dur.toFixed(2)}s" fill="freeze" calcMode="spline" keySplines="0 0 1 1;.2 .7 .2 1"/></rect>${dot}`;
  }).join('\n  ');
  save('timeline.svg', `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="프로젝트 타임라인">
<defs>${BG}
  <linearGradient id="bar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3b82f6"/><stop offset="1" stop-color="#2dd4bf"/></linearGradient>
</defs>
<style>text { font-family: ${FONT}; }</style>
<rect width="${W}" height="${H}" rx="18" fill="url(#bg)"/>
<text x="28" y="34" font-size="15" font-weight="800" letter-spacing="2" fill="#93c5fd">PROJECT TIMELINE</text>
<text x="${RX}" y="34" font-size="12" fill="#64748b" text-anchor="end">최신순 · 실서비스 ${ps.length}개</text>
  ${grid.join('')}
  ${rows}
</svg>`);
}

// 5. 바닥: 다른 카드와 같은 어두운 카드 안에서 물결이 흐른다
{
  const H = 96;
  const d = (y, amp) => { let s = `M 0 ${y} `; for (let x = 0; x < W * 2; x += 420) s += `Q ${x + 105} ${y - amp} ${x + 210} ${y} T ${x + 420} ${y} `; return s + `L ${W * 2} ${H} L 0 ${H} Z`; };
  save('footer.svg', `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="방문해 주셔서 감사합니다">
<defs>${BG}${GRAD_TEXT('ft')}<clipPath id="clip"><rect width="${W}" height="${H}" rx="18"/></clipPath></defs>
<style>text { font-family: ${FONT}; }</style>
<g clip-path="url(#clip)">
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <path d="${d(70, 10)}" fill="#1d4ed8" opacity=".35"><animateTransform attributeName="transform" type="translate" values="0 0;-${W} 0" dur="12s" repeatCount="indefinite"/></path>
  <path d="${d(80, 8)}" fill="#0d9488" opacity=".35"><animateTransform attributeName="transform" type="translate" values="-${W} 0;0 0" dur="9s" repeatCount="indefinite"/></path>
  <text x="${W / 2}" y="44" text-anchor="middle" font-size="18" font-weight="700" fill="url(#ft)">방문해 주셔서 감사합니다 · Thanks for visiting</text>
</g>
</svg>`);
}
