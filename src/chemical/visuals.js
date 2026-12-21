import { GAS_TABLE, BOHR_20, PH_SOLUTIONS, REDOX_METALS, REDOX_SOLS } from './data/simConstants.js';
import { AnimationManager, setupHiDPICanvas } from '../lab-kit/animation.js';
import { appState } from './state.js';
import { applyPredictMaskToMetrics } from './lab.js';
import { renderLabControls } from './controls.js';
import { SIM_BY_ID } from './sims/index.js';
import { metricCards as metricCardsHtml } from '../lab-kit/ui.js';

// ---------------------------------------------------------
// 10. 7종 시뮬레이션 시각화 스테이지 & 애니메이션 엔진
// ---------------------------------------------------------
function renderLabVisual(simId, resetParticles) {
  const stage = document.getElementById('lab-stage');
  const metrics = document.getElementById('lab-metrics-bar');
  const condText = document.getElementById('lab-condition-text');
  const p = appState.params[simId];

  // sims/ 폴더의 새 단원: SVG 무대 + 지표 4개
  if (SIM_BY_ID[simId]) {
    renderModuleSim(SIM_BY_ID[simId], p, stage, metrics, condText);
    return;
  }

  // === 1. 몰(mol)과 기체 부피·밀도 저울 ===
  if (simId === 'mol-gas') {
    const molarVol = p.tempMode === 0 ? 22.4 : 24.0;
    condText.textContent = `${p.tempMode}℃, 1기압 (1 mol = ${molarVol} L)`;
    const gA = GAS_TABLE[p.gasA];
    const gB = GAS_TABLE[p.gasB];

    const molA = p.inputMode === 'mass' ? p.valA / gA.mw : p.valA / molarVol;
    const molB = p.inputMode === 'mass' ? p.valB / gB.mw : p.valB / molarVol;
    const volA = +(molA * molarVol).toFixed(1);
    const volB = +(molB * molarVol).toFixed(1);
    const massA = +(molA * gA.mw).toFixed(1);
    const massB = +(molB * gB.mw).toFixed(1);
    const densA = +(gA.mw / molarVol).toFixed(2);
    const densB = +(gB.mw / molarVol).toFixed(2);
    const atomsA = +(molA * gA.atomsPerMol).toFixed(2);
    const atomsB = +(molB * gB.atomsPerMol).toFixed(2);
    const per1gA = +(gA.atomsPerMol / gA.mw).toFixed(3);
    const per1gB = +(gB.atomsPerMol / gB.mw).toFixed(3);

    if (resetParticles || !document.getElementById('canvas-mol-gas')) {
      stage.innerHTML = `<div class="w-full h-[350px] relative"><canvas id="canvas-mol-gas" class="w-full h-full block"></canvas></div>`;
    }

    // 애니메이션 입자 초기화
    const particlesA = Array.from({ length: Math.min(24, Math.max(2, Math.round(molA * 6))) }, (_, i) => ({
      x: (i * 0.37) % 1, y: (i * 0.53) % 1, vx: (i % 2 ? 1 : -1) * 0.25, vy: (i % 3 ? 1 : -1) * 0.22
    }));
    const particlesB = Array.from({ length: Math.min(24, Math.max(2, Math.round(molB * 6))) }, (_, i) => ({
      x: (i * 0.41) % 1, y: (i * 0.29) % 1, vx: (i % 2 ? -1 : 1) * 0.18, vy: (i % 3 ? -1 : 1) * 0.16
    }));

    AnimationManager.start('mol-gas', (dt) => {
      const info = setupHiDPICanvas('canvas-mol-gas');
      if (!info) return;
      const { ctx, width, height } = info;
      ctx.clearRect(0, 0, width, height);

      const drawCylinder = (cx, label, gasObj, mol, vol, mass, pts) => {
        const cw = Math.min(130, width * 0.34);
        const ch = height - 75;
        const x0 = cx - cw / 2;
        const y0 = 32;
        const fillRatio = Math.min(0.92, Math.max(0.14, vol / 75));
        const gasH = ch * fillRatio;
        const pistonY = y0 + ch - gasH;

        // 실린더 배경 & 외벽
        ctx.fillStyle = 'rgba(148,163,184,0.08)';
        ctx.fillRect(x0, y0, cw, ch);
        ctx.fillStyle = gasObj.color + '18';
        ctx.fillRect(x0, pistonY, cw, gasH);

        // 분자 운동
        pts.forEach(pt => {
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          if (pt.x < 0.08 || pt.x > 0.92) pt.vx *= -1;
          if (pt.y < 0.08 || pt.y > 0.92) pt.vy *= -1;
          const px = x0 + pt.x * cw;
          const py = pistonY + 10 + pt.y * Math.max(12, gasH - 18);
          ctx.beginPath();
          ctx.arc(px, py, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = gasObj.color;
          ctx.fill();
        });

        // 피스톤
        ctx.fillStyle = '#334155';
        ctx.fillRect(x0, pistonY - 7, cw, 7);
        ctx.fillRect(cx - 4, pistonY - 26, 8, 19);

        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 2;
        ctx.strokeRect(x0, y0, cw, ch);

        // 텍스트
        ctx.fillStyle = gasObj.color;
        ctx.font = 'bold 13px Pretendard, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${label}: ${gasObj.plain} (${gasObj.name})`, cx, 20);
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillText(`${mol.toFixed(2)} mol · ${vol} L · ${mass} g`, cx, height - 16);
      };

      drawCylinder(width * 0.27, '실린더 A', gA, molA, volA, massA, particlesA);
      drawCylinder(width * 0.73, '실린더 B', gB, molB, volB, massB, particlesB);
    });

    metrics.innerHTML = `
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">분자 몰수 (A : B)</div>
            <div class="metric-val text-xs sm:text-sm font-bold font-mono-num text-chemteal">${molA.toFixed(2)} : ${molB.toFixed(2)}</div>
          </div>
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">전체 원자 몰수 (A : B)</div>
            <div class="metric-val text-xs sm:text-sm font-bold font-mono-num text-matterindigo">${atomsA} : ${atomsB}</div>
          </div>
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">기체 밀도 (g/L)</div>
            <div class="metric-val text-xs sm:text-sm font-bold font-mono-num text-slate-800 dark:text-slate-100">${densA} vs ${densB}</div>
          </div>
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">1g당 원자 몰수</div>
            <div class="metric-val text-xs sm:text-sm font-bold font-mono-num text-reactrose">${per1gA} vs ${per1gB}</div>
          </div>
        `;
    applyPredictMaskToMetrics();
  }

  // === 2. 한계 반응물 & 화학 반응식 양적 관계 ===
  else if (simId === 'limiting-reagent') {
    const specs = {
      NH3: { cA: 1, cB: 3, cP: 2, nA: 'N₂', nB: 'H₂', nP: 'NH₃' },
      H2O: { cA: 2, cB: 1, cP: 2, nA: 'H₂', nB: 'O₂', nP: 'H₂O' },
      ABC: { cA: 1, cB: 2, cP: 2, nA: 'A', nB: 'B', nP: 'C' }
    };
    const sp = specs[p.rxnKey];
    condText.textContent = `계수비 ${sp.cA} : ${sp.cB} → ${sp.cP}`;

    const maxRxn = Math.min(p.initA / sp.cA, p.initB / sp.cB);
    const limiting = (p.initA / sp.cA < p.initB / sp.cB) ? sp.nA : (p.initA / sp.cA > p.initB / sp.cB) ? sp.nB : '없음 (당량 혼합)';

    if (resetParticles || !document.getElementById('canvas-limiting')) {
      stage.innerHTML = `<div class="w-full h-[350px] relative"><canvas id="canvas-limiting" class="w-full h-full block"></canvas></div>`;
    }

    AnimationManager.start('limiting-reagent', (dt) => {
      if (p.playing) {
        p.progress = Math.min(100, p.progress + dt * 32);
        if (p.progress >= 100) {
          p.playing = false;
          renderLabControls('limiting-reagent');
        }
      }
      const ratio = p.progress / 100;
      const xi = maxRxn * ratio;
      const curA = +(p.initA - sp.cA * xi).toFixed(2);
      const curB = +(p.initB - sp.cB * xi).toFixed(2);
      const curP = +(sp.cP * xi).toFixed(2);
      const initTot = p.initA + p.initB;
      const curTot = +(curA + curB + curP).toFixed(2);

      const info = setupHiDPICanvas('canvas-limiting');
      if (!info) return;
      const { ctx, width, height } = info;
      ctx.clearRect(0, 0, width, height);

      // 좌측: 부피 변화 실린더
      const cw = Math.min(135, width * 0.34);
      const ch = height - 80;
      const x0 = 28;
      const y0 = 36;
      const fillH = ch * Math.min(0.92, Math.max(0.18, curTot / 15));
      const pisY = y0 + ch - fillH;

      ctx.fillStyle = 'rgba(15,118,110,0.08)';
      ctx.fillRect(x0, pisY, cw, fillH);
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 2;
      ctx.strokeRect(x0, y0, cw, ch);
      ctx.fillStyle = '#0F766E';
      ctx.fillRect(x0, pisY - 7, cw, 7);

      // 실린더 내 분자 점 표시
      const drawDots = (cnt, color, offset) => {
        for (let i = 0; i < Math.round(cnt * 2); i++) {
          const px = x0 + 16 + ((i * 29 + offset) % (cw - 32));
          const py = pisY + 12 + ((i * 19 + offset) % Math.max(12, fillH - 22));
          ctx.beginPath();
          ctx.arc(px, py, 4.2, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        }
      };
      drawDots(curA, '#0F766E', 3);
      drawDots(curB, '#4338CA', 17);
      drawDots(curP, '#BE185D', 31);

      ctx.fillStyle = '#334155';
      ctx.font = 'bold 12px Pretendard, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`실린더 전체 기체: ${curTot} mol`, x0 + cw / 2, 22);

      // 우측: 반응 전·반응·반응 후(ICE) 양적 관계 표
      const tx = x0 + cw + 24;
      const tw = width - tx - 16;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#0F766E';
      ctx.font = 'bold 12px Pretendard, sans-serif';
      ctx.fillText('반응 전 · 반응 · 반응 후 (ICE 표)', tx, 28);

      const rows = [
        ['구분', sp.nA, sp.nB, sp.nP],
        ['반응 전', `${p.initA}`, `${p.initB}`, '0'],
        ['반응량', `-${(sp.cA * xi).toFixed(1)}`, `-${(sp.cB * xi).toFixed(1)}`, `+${(sp.cP * xi).toFixed(1)}`],
        ['현재/후', `${curA}`, `${curB}`, `${curP}`]
      ];
      const colW = tw / 4;
      rows.forEach((r, rIdx) => {
        const ry = 44 + rIdx * 34;
        ctx.fillStyle = rIdx === 0 ? 'rgba(15,118,110,0.12)' : rIdx === 3 ? 'rgba(67,56,202,0.1)' : 'rgba(148,163,184,0.08)';
        ctx.fillRect(tx, ry, tw, 28);
        r.forEach((cell, cIdx) => {
          ctx.fillStyle = cIdx === 3 ? '#BE185D' : '#334155';
          ctx.font = rIdx === 0 || rIdx === 3 ? 'bold 11px "JetBrains Mono", monospace' : '11px "JetBrains Mono", monospace';
          ctx.fillText(cell, tx + cIdx * colW + 8, ry + 18);
        });
      });

      // 하단 부피 변화 추이 미니 차트
      const gy = 200;
      const gh = height - gy - 28;
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(tx, gy);
      ctx.lineTo(tx, gy + gh);
      ctx.lineTo(tx + tw, gy + gh);
      ctx.stroke();

      const endTot = (p.initA - sp.cA * maxRxn) + (p.initB - sp.cB * maxRxn) + (sp.cP * maxRxn);
      const yStart = gy + gh * (1 - initTot / 16);
      const yEnd = gy + gh * (1 - endTot / 16);
      ctx.strokeStyle = '#0F766E';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tx, yStart);
      ctx.lineTo(tx + tw, yEnd);
      ctx.stroke();

      const curX = tx + tw * ratio;
      const curY = yStart + (yEnd - yStart) * ratio;
      ctx.beginPath();
      ctx.arc(curX, curY, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#BE185D';
      ctx.fill();

      ctx.fillStyle = '#64748B';
      ctx.font = '10px Pretendard, sans-serif';
      ctx.fillText('진행률에 따른 전체 기체 부피(몰수) 변화', tx, height - 10);
    });

    const remA = +(p.initA - sp.cA * maxRxn).toFixed(1);
    const remB = +(p.initB - sp.cB * maxRxn).toFixed(1);
    const prodFin = +(sp.cP * maxRxn).toFixed(1);
    metrics.innerHTML = `
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">한계 반응물</div>
            <div class="metric-val text-xs sm:text-sm font-bold text-reactrose">${limiting}</div>
          </div>
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">완결 시 생성물 (${sp.nP})</div>
            <div class="metric-val text-xs sm:text-sm font-bold font-mono-num text-chemteal">${prodFin} mol</div>
          </div>
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">남은 반응물</div>
            <div class="metric-val text-xs sm:text-sm font-bold font-mono-num text-slate-800 dark:text-slate-100">${remA > 0 ? `${sp.nA} ${remA}mol` : remB > 0 ? `${sp.nB} ${remB}mol` : '0 mol'}</div>
          </div>
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">부피 변화 (전 → 후)</div>
            <div class="metric-val text-xs sm:text-sm font-bold font-mono-num text-matterindigo">${p.initA+p.initB} → ${(remA+remB+prodFin).toFixed(1)}</div>
          </div>
        `;
    applyPredictMaskToMetrics();
  }

  // === 3. 원자 모형과 화학 결합 빌더 ===
  else if (simId === 'chemical-bond') {
    if (p.tab === 'atom') {
      const el = BOHR_20[p.z];
      condText.textContent = `원자 번호 ${el.z}번 · ${el.shells.length}주기 원소`;
      if (resetParticles || !document.getElementById('canvas-bohr')) {
        stage.innerHTML = `<div class="w-full h-[350px] relative"><canvas id="canvas-bohr" class="w-full h-full block"></canvas></div>`;
      }

      AnimationManager.start('chemical-bond', (_, t) => {
        const info = setupHiDPICanvas('canvas-bohr');
        if (!info) return;
        const { ctx, width, height } = info;
        ctx.clearRect(0, 0, width, height);
        const cx = width / 2;
        const cy = height / 2 - 8;

        el.shells.forEach((cnt, sIdx) => {
          const r = 36 + sIdx * 28;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.strokeStyle = '#94A3B8';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          const isOuter = sIdx === el.shells.length - 1;
          for (let e = 0; e < cnt; e++) {
            const ang = (e / cnt) * Math.PI * 2 + t * (0.9 - sIdx * 0.15);
            const ex = cx + r * Math.cos(ang);
            const ey = cy + r * Math.sin(ang);
            ctx.beginPath();
            ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
            ctx.fillStyle = isOuter ? '#0F766E' : '#4338CA';
            ctx.fill();
          }
        });

        ctx.beginPath();
        ctx.arc(cx, cy, 20, 0, Math.PI * 2);
        ctx.fillStyle = '#0F172A';
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 12px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`+${el.z}`, cx, cy + 4);

        ctx.fillStyle = '#475569';
        ctx.font = '600 11px Pretendard, sans-serif';
        ctx.fillText('청록색 점: 가장 바깥 전자 껍질(원자가 전자) 공전 궤도', cx, height - 14);
      });

      const isNoble = el.z === 2 || el.z === 10 || el.z === 18;
      const valE = isNoble ? 0 : el.shells[el.shells.length - 1];
      metrics.innerHTML = `
            <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
              <div class="text-[11px] text-slate-500">원소 기호</div>
              <div class="metric-val text-sm font-bold font-mono-num text-slate-900 dark:text-white">${el.sym} (${el.name})</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
              <div class="text-[11px] text-slate-500">K·L·M·N 배치</div>
              <div class="metric-val text-sm font-bold font-mono-num text-matterindigo">${el.shells.join(' - ')}</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
              <div class="text-[11px] text-slate-500">원자가 전자 수</div>
              <div class="metric-val text-sm font-bold font-mono-num text-chemteal">${valE}개</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
              <div class="text-[11px] text-slate-500">이온화/결합 경향</div>
              <div class="metric-val text-xs font-bold text-reactrose">${el.ion}</div>
            </div>
          `;
    } else {
      AnimationManager.stop();
      const bondMap = {
        NaCl: { type: '이온 결합', left: 'Na', right: 'Cl', lIon: '[Na]⁺', rIon: '[Cl]⁻', desc: 'Na의 원자가 전자 1개가 Cl로 완전히 이동하여 정전기적 인력으로 결합', pairs: '전자 1개 이동' },
        MgO:  { type: '이온 결합', left: 'Mg', right: 'O', lIon: '[Mg]²⁺', rIon: '[O]²⁻', desc: 'Mg의 원자가 전자 2개가 O로 이동하여 2+ / 2- 이온 결합 형성', pairs: '전자 2개 이동' },
        CaCl2:{ type: '이온 결합', left: 'Ca', right: 'Cl₂', lIon: '[Ca]²⁺', rIon: '2[Cl]⁻', desc: 'Ca이 전자 2개를 잃고 2개의 Cl 원자가 1개씩 받아 1:2 결합 형성', pairs: '전자 2개 이동' },
        H2:   { type: '공유 결합 (단일)', left: 'H', right: 'H', lIon: 'H', rIon: 'H', desc: '각 H 원자가 전자 1개씩 내놓아 공유 전자쌍 1쌍(H-H) 형성', pairs: '공유 1쌍' },
        O2:   { type: '공유 결합 (2중)', left: 'O', right: 'O', lIon: 'O', rIon: 'O', desc: '각 O 원자가 전자 2개씩 내놓아 공유 전자쌍 2쌍(O=O) 형성', pairs: '공유 2쌍' },
        N2:   { type: '공유 결합 (3중)', left: 'N', right: 'N', lIon: 'N', rIon: 'N', desc: '각 N 원자가 전자 3개씩 내놓아 공유 전자쌍 3쌍(N≡N) 형성', pairs: '공유 3쌍' },
        H2O:  { type: '공유 결합 (굽은형)', left: 'O', right: 'H₂', lIon: 'O', rIon: 'H₂', desc: 'O 원자가 2개의 H 원자와 각각 단일 결합(공유 2쌍, 비공유 2쌍)', pairs: '공유 2쌍' },
        CO2:  { type: '공유 결합 (직선형)', left: 'C', right: 'O₂', lIon: 'C', rIon: 'O₂', desc: 'C 원자가 양쪽 O 원자와 각각 2중 결합(총 공유 4쌍, O=C=O)', pairs: '공유 4쌍' }
      };
      const bm = bondMap[p.pair];
      const formed = p.dist <= 30;
      const offset = 38 + (p.dist / 100) * 65;
      condText.textContent = `${bm.type} · ${formed ? '옥텟 규칙 완성' : '원자 접근 중'}`;

      stage.innerHTML = `
            <div class="flex-1 flex flex-col items-center justify-center">
              <svg viewBox="0 0 360 270" class="w-full h-64">
                <circle cx="${180 - offset}" cy="135" r="46" fill="#0F766E" fill-opacity="0.08" stroke="#0F766E" stroke-width="2" />
                <circle cx="${180 - offset}" cy="135" r="20" fill="#0F766E" />
                <text x="${180 - offset}" y="140" text-anchor="middle" font-size="12" font-weight="bold" fill="#FFF" font-family="JetBrains Mono">${formed ? bm.lIon : bm.left}</text>

                <circle cx="${180 + offset}" cy="135" r="46" fill="#4338CA" fill-opacity="0.08" stroke="#4338CA" stroke-width="2" />
                <circle cx="${180 + offset}" cy="135" r="20" fill="#4338CA" />
                <text x="${180 + offset}" y="140" text-anchor="middle" font-size="12" font-weight="bold" fill="#FFF" font-family="JetBrains Mono">${formed ? bm.rIon : bm.right}</text>

                ${formed ? `
                  <rect x="135" y="18" width="90" height="24" rx="8" fill="#0F766E" />
                  <text x="180" y="34" text-anchor="middle" font-size="11" font-weight="bold" fill="#FFF">${bm.pairs} 완료</text>
                  <circle cx="180" cy="128" r="4.5" fill="#BE185D" />
                  <circle cx="180" cy="142" r="4.5" fill="#BE185D" />
                ` : `
                  <text x="180" y="34" text-anchor="middle" font-size="11" fill="#64748B">슬라이더를 왼쪽(30 이하)으로 당겨 결합시키세요</text>
                `}
                <text x="180" y="248" text-anchor="middle" font-size="11" font-weight="600" fill="#475569">${bm.desc}</text>
              </svg>
            </div>
          `;

      metrics.innerHTML = `
            <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
              <div class="text-[11px] text-slate-500">화합물</div>
              <div class="metric-val text-sm font-bold font-mono-num text-slate-900 dark:text-white">${p.pair}</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
              <div class="text-[11px] text-slate-500">화학 결합 유형</div>
              <div class="metric-val text-xs font-bold text-chemteal">${bm.type}</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
              <div class="text-[11px] text-slate-500">전자 관여 방식</div>
              <div class="metric-val text-xs font-bold text-matterindigo">${bm.pairs}</div>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
              <div class="text-[11px] text-slate-500">결합 상태</div>
              <div class="metric-val text-xs font-bold text-reactrose">${formed ? '안정화 완료' : '접근 중'}</div>
            </div>
          `;
    }
    applyPredictMaskToMetrics();
  }

  // === 4. 산·염기 지시약과 pH·묽히기 실험실 ===
  else if (simId === 'acid-base-indicator') {
    AnimationManager.stop();
    const sol = PH_SOLUTIONS[p.solKey];
    // 정확한 Kw = 1.0e-14 점근 공식 계산
    const h0 = Math.pow(10, -sol.basePh);
    const hDiluted = h0 / p.dilution + 1e-7 * (1 - 1 / p.dilution);
    // 염기성의 경우 OH- 묽힘 계산
    let ph = 7.0;
    if (sol.kind === 'acid') {
      ph = -Math.log10(hDiluted);
    } else if (sol.kind === 'base') {
      const oh0 = Math.pow(10, -(14 - sol.basePh));
      const ohDiluted = oh0 / p.dilution + 1e-7 * (1 - 1 / p.dilution);
      ph = 14 + Math.log10(ohDiluted);
    }
    ph = +ph.toFixed(2);
    condText.textContent = `25℃ 수용액 · ${p.dilution}배 묽힘`;

    const colors = {
      btb:     ph < 6.0 ? { hex: '#F59E0B', name: '노란색' } : ph <= 7.6 ? { hex: '#10B981', name: '초록색' } : { hex: '#2563EB', name: '파란색' },
      pp:      ph < 8.3 ? { hex: 'rgba(203,213,225,0.45)', name: '무색' } : { hex: '#EC4899', name: '붉은색' },
      mo:      ph < 3.1 ? { hex: '#EF4444', name: '붉은색' } : ph <= 4.4 ? { hex: '#F97316', name: '주황색' } : { hex: '#FACC15', name: '노란색' },
      cabbage: ph < 3.5 ? { hex: '#E11D48', name: '붉은빛' } : ph < 6.5 ? { hex: '#A855F7', name: '보라빛' } : ph <= 7.5 ? { hex: '#3B82F6', name: '푸른빛' } : ph < 11 ? { hex: '#10B981', name: '초록빛' } : { hex: '#EAB308', name: '노란빛' }
    };
    const curBeakerColor = colors[p.activeInd];
    const acidity = ph < 6.95 ? '산성' : ph <= 7.05 ? '중성' : '염기성';

    stage.innerHTML = `
          <div class="flex-1 flex flex-col justify-between gap-3">
            <!-- 디지털 pH 미터 상단 바 -->
            <div class="flex items-center justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5">
              <div>
                <div class="text-xs font-bold text-slate-800 dark:text-slate-100">${sol.name} (${p.dilution}배)</div>
                <div class="text-[11px] text-slate-400">${sol.hint}</div>
              </div>
              <div class="text-right">
                <div class="text-[10px] font-mono-num text-slate-400">pH METER</div>
                <div class="metric-val text-lg font-bold font-mono-num text-chemteal">pH ${ph.toFixed(2)} <span class="text-xs font-sans">(${acidity})</span></div>
              </div>
            </div>

            <!-- 중앙: 메인 비커 + 우측 4홀 점적판 -->
            <div class="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center my-1">
              <div class="sm:col-span-5 flex flex-col items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3">
                <span class="text-[11px] font-semibold text-slate-500 mb-1">선택 지시약 비커 반응</span>
                <svg viewBox="0 0 120 130" class="w-28 h-28">
                  <path d="M28 24v78a8 8 0 0 0 8 8h48a8 8 0 0 0 8-8V24" fill="none" stroke="#64748B" stroke-width="2" />
                  <path d="M29 52h62v49a7 7 0 0 1-7 7H36a7 7 0 0 1-7-7V52z" fill="${curBeakerColor.hex}" />
                  <circle cx="60" cy="34" r="4" fill="${curBeakerColor.hex}" />
                </svg>
                <span class="text-xs font-bold text-slate-800 dark:text-slate-100">${curBeakerColor.name}</span>
              </div>

              <div class="sm:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3.5">
                <div class="text-xs font-bold text-slate-700 dark:text-slate-200 mb-2.5">4홀 점적판 동시 색 비교</div>
                <div class="grid grid-cols-2 gap-2.5">
                  ${[
                    { k: 'btb', title: 'BTB 용액' },
                    { k: 'pp', title: '페놀프탈레인' },
                    { k: 'mo', title: '메틸 오렌지' },
                    { k: 'cabbage', title: '자주색 양배추' }
                  ].map(item => `
                    <div class="flex items-center gap-2.5 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700">
                      <span class="w-6 h-6 rounded-full border border-slate-400 shrink-0 shadow-inner" style="background-color: ${colors[item.k].hex}"></span>
                      <div>
                        <div class="text-[11px] font-semibold text-slate-700 dark:text-slate-200">${item.title}</div>
                        <div class="metric-val text-[11px] font-bold text-slate-900 dark:text-white">${colors[item.k].name}</div>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>

            <!-- 하단 pH 스펙트럼 막대 -->
            <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
              <div class="relative h-2.5 rounded-full bg-gradient-to-r from-rose-500 via-emerald-400 to-blue-600">
                <div class="absolute -top-1.5 w-5 h-5 rounded-full bg-white border-2 border-slate-900 shadow -translate-x-1/2 transition-all" style="left: ${(ph / 14) * 100}%"></div>
              </div>
              <div class="flex justify-between text-[10px] font-mono-num text-slate-400 mt-1">
                <span>0 (강산)</span><span>7.0 (중성 점근선)</span><span>14 (강염기)</span>
              </div>
            </div>
          </div>
        `;

    metrics.innerHTML = `
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">용액 액성</div>
            <div class="metric-val text-sm font-bold text-chemteal">${acidity}</div>
          </div>
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">정확한 pH</div>
            <div class="metric-val text-sm font-bold font-mono-num text-matterindigo">${ph.toFixed(2)}</div>
          </div>
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">BTB / 페놀프탈레인</div>
            <div class="metric-val text-xs font-bold text-slate-800 dark:text-slate-100">${colors.btb.name} / ${colors.pp.name}</div>
          </div>
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">메틸오렌지 / 양배추</div>
            <div class="metric-val text-xs font-bold text-slate-800 dark:text-slate-100">${colors.mo.name} / ${colors.cabbage.name}</div>
          </div>
        `;
    applyPredictMaskToMetrics();
  }

  // === 5. 중화 반응과 이온 수 변화 모형 ===
  else if (simId === 'neutralization') {
    const v = p.naohVol; // 0 ~ 40 mL (단위: 5mL = 1입자 -> 초기 HCl 20mL = 4입자)
    const nCl = 4;
    const nNa = Math.round(v / 5);
    const nH = Math.max(0, nCl - nNa);
    const nOH = Math.max(0, nNa - nCl);
    const tot = nCl + nNa + nH + nOH;
    const temp = +(22.0 + Math.min(nCl, nNa) * 1.5 - Math.abs(v - 20) * 0.04).toFixed(1);
    condText.textContent = `알짜 이온: H⁺ + OH⁻ → H₂O · 온도 ${temp}℃`;

    if (resetParticles || !document.getElementById('canvas-neutral')) {
      stage.innerHTML = `<div class="w-full h-[350px] relative"><canvas id="canvas-neutral" class="w-full h-full block"></canvas></div>`;
    }

    // 움직이는 이온 목록 생성
    const ionList = [
      ...Array(nH).fill({ label: 'H⁺', color: '#EF4444' }),
      ...Array(nCl).fill({ label: 'Cl⁻', color: '#0F766E' }),
      ...Array(nNa).fill({ label: 'Na⁺', color: '#4338CA' }),
      ...Array(nOH).fill({ label: 'OH⁻', color: '#2563EB' })
    ].map((item, idx) => ({
      ...item,
      x: 0.15 + ((idx * 0.23) % 0.7),
      y: 0.15 + ((idx * 0.31) % 0.7),
      vx: (idx % 2 ? 1 : -1) * 0.22,
      vy: (idx % 3 ? 1 : -1) * 0.2
    }));

    AnimationManager.start('neutralization', (dt) => {
      const info = setupHiDPICanvas('canvas-neutral');
      if (!info) return;
      const { ctx, width, height } = info;
      ctx.clearRect(0, 0, width, height);

      // 좌측 비커
      const bx = 22, by = 38, bw = Math.min(155, width * 0.38), bh = height - 76;
      const btbFill = nH > 0 ? 'rgba(250,204,21,0.26)' : nOH === 0 ? 'rgba(16,185,129,0.3)' : 'rgba(37,99,235,0.26)';
      ctx.fillStyle = btbFill;
      ctx.fillRect(bx, by + 26, bw, bh - 26);
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, bw, bh);

      ionList.forEach(ion => {
        ion.x += ion.vx * dt;
        ion.y += ion.vy * dt;
        if (ion.x < 0.12 || ion.x > 0.88) ion.vx *= -1;
        if (ion.y < 0.12 || ion.y > 0.88) ion.vy *= -1;
        const ix = bx + ion.x * bw;
        const iy = by + 32 + ion.y * (bh - 42);
        ctx.beginPath();
        ctx.arc(ix, iy, 11, 0, Math.PI * 2);
        ctx.fillStyle = ion.color;
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(ion.label, ix, iy + 3);
      });

      const stateStr = nH > 0 ? '산성 (노란색)' : nOH === 0 ? '중화점 (초록색)' : '염기성 (파란색)';
      ctx.fillStyle = '#0F766E';
      ctx.font = 'bold 12px Pretendard, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(stateStr, bx + bw / 2, 24);
      ctx.fillText(`용액 온도: ${temp} ℃`, bx + bw / 2, height - 14);

      // 우측 이온 수 그래프
      const gx = bx + bw + 28, gy = 38, gw = width - gx - 18, gh = height - 86;
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy + gh);
      ctx.lineTo(gx + gw, gy + gh);
      ctx.stroke();

      const mapX = (vol) => gx + (vol / 40) * gw;
      const mapY = (cnt) => gy + gh - (cnt / 16) * gh;

      // 중화점 점선
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#0F766E';
      ctx.beginPath();
      ctx.moveTo(mapX(20), gy);
      ctx.lineTo(mapX(20), gy + gh);
      ctx.stroke();
      ctx.setLineDash([]);

      // 총 이온 수 선 (0~20mL: 8개 일정, 20~40mL: 8->16 증가)
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(mapX(0), mapY(8));
      ctx.lineTo(mapX(20), mapY(8));
      ctx.lineTo(mapX(40), mapY(16));
      ctx.stroke();

      // Na+ 선 (0 -> 8)
      ctx.strokeStyle = '#4338CA';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(mapX(0), mapY(0));
      ctx.lineTo(mapX(40), mapY(8));
      ctx.stroke();

      // 현재 지점 마커
      ctx.beginPath();
      ctx.arc(mapX(v), mapY(tot), 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#BE185D';
      ctx.fill();

      ctx.fillStyle = '#475569';
      ctx.font = 'bold 11px Pretendard, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('총 이온 수(검정) & Na⁺ 수(보라) 변화', gx + gw / 2, 24);
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText('0mL       20mL(중화점)       40mL', gx + gw / 2, height - 14);
    });

    metrics.innerHTML = `
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">H⁺ / OH⁻ 개수</div>
            <div class="metric-val text-sm font-bold font-mono-num text-rose-600">${nH}개 / ${nOH}개</div>
          </div>
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">Cl⁻ / Na⁺ 개수</div>
            <div class="metric-val text-sm font-bold font-mono-num text-matterindigo">${nCl}개 / ${nNa}개</div>
          </div>
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">총 이온 수</div>
            <div class="metric-val text-sm font-bold font-mono-num text-slate-900 dark:text-white">${tot}개</div>
          </div>
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">최고 온도 도달</div>
            <div class="metric-val text-sm font-bold font-mono-num text-chemteal">${temp} ℃</div>
          </div>
        `;
    applyPredictMaskToMetrics();
  }

  // === 6. 기체의 압력·부피·온도 법칙 (2D 탄성 충돌) ===
  else if (simId === 'gas-laws') {
    const P = p.pressure;
    const T = p.tempK;
    const n = p.moles;
    // 기준: 1 atm, 300 K, 1 mol -> 24.0 L
    const V = +(24.0 * n * (T / 300) / P).toFixed(1);
    condText.textContent = `PV = nRT · P=${P.toFixed(1)}atm, T=${T}K`;

    if (resetParticles || !document.getElementById('canvas-gas-laws')) {
      stage.innerHTML = `<div class="w-full h-[350px] relative"><canvas id="canvas-gas-laws" class="w-full h-full block"></canvas></div>`;
    }

    const count = Math.round(n * 12);
    const speedScale = Math.sqrt(T / 300) * 110;
    const balls = Array.from({ length: count }, (_, i) => {
      const ang = (i * 2.39996);
      return { x: 0.2 + (i * 0.17) % 0.6, y: 0.2 + (i * 0.29) % 0.6, dx: Math.cos(ang), dy: Math.sin(ang) };
    });
    let collisions = 0;

    AnimationManager.start('gas-laws', (dt) => {
      const info = setupHiDPICanvas('canvas-gas-laws');
      if (!info) return;
      const { ctx, width, height } = info;
      ctx.clearRect(0, 0, width, height);

      const cw = Math.min(180, width * 0.48);
      const ch = height - 82;
      const x0 = width / 2 - cw / 2;
      const y0 = 42;
      const fillRatio = Math.min(0.92, Math.max(0.15, V / 60));
      const boxH = ch * fillRatio;
      const pisY = y0 + ch - boxH;

      // 기체 영역
      ctx.fillStyle = T > 300 ? 'rgba(239,68,68,0.08)' : T < 300 ? 'rgba(59,130,246,0.08)' : 'rgba(67,56,202,0.08)';
      ctx.fillRect(x0, pisY, cw, boxH);

      // 2D 탄성 충돌
      balls.forEach(b => {
        b.x += (b.dx * speedScale * dt) / cw;
        b.y += (b.dy * speedScale * dt) / Math.max(24, boxH);
        if (b.x < 0.06) { b.x = 0.06; b.dx *= -1; collisions++; }
        if (b.x > 0.94) { b.x = 0.94; b.dx *= -1; collisions++; }
        if (b.y < 0.08) { b.y = 0.08; b.dy *= -1; collisions++; }
        if (b.y > 0.92) { b.y = 0.92; b.dy *= -1; collisions++; }

        const px = x0 + b.x * cw;
        const py = pisY + b.y * boxH;
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#4338CA';
        ctx.fill();
      });

      // 실린더 외벽 & 피스톤 & 추
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.strokeRect(x0, y0, cw, ch);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(x0, pisY - 8, cw, 8);

      const wBlocks = Math.round(P * 2);
      for (let w = 0; w < wBlocks; w++) {
        ctx.fillStyle = '#4338CA';
        ctx.fillRect(width / 2 - 28 + (w % 4) * 15, pisY - 20 - Math.floor(w / 4) * 12, 12, 10);
      }

      // 하단 열판
      ctx.fillStyle = T > 300 ? '#EF4444' : T < 300 ? '#3B82F6' : '#94A3B8';
      ctx.fillRect(x0 - 8, y0 + ch + 4, cw + 16, 8);

      ctx.fillStyle = '#334155';
      ctx.font = 'bold 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`부피 V = ${V} L  |  누적 벽면 충돌: ${collisions}회`, width / 2, height - 10);
    });

    metrics.innerHTML = `
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">기체 부피 (V)</div>
            <div class="metric-val text-sm font-bold font-mono-num text-chemteal">${V} L</div>
          </div>
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">압력 × 부피 (PV)</div>
            <div class="metric-val text-sm font-bold font-mono-num text-matterindigo">${(P * V).toFixed(1)} atm·L</div>
          </div>
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">평균 분자 속력비</div>
            <div class="metric-val text-sm font-bold font-mono-num text-rose-600">${Math.sqrt(T / 300).toFixed(2)}배</div>
          </div>
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">기체 분자 수</div>
            <div class="metric-val text-sm font-bold font-mono-num text-slate-800 dark:text-slate-100">${n.toFixed(1)} mol</div>
          </div>
        `;
    applyPredictMaskToMetrics();
  }

  // === 7. 산화·환원 반응과 금속의 반응성 ===
  else if (simId === 'redox-metal') {
    AnimationManager.stop();
    const m = REDOX_METALS[p.metal];
    const s = REDOX_SOLS[p.sol];
    const reacts = m.rank > s.rank;
    const prog = p.progress / 100;
    condText.textContent = `반응성 비교: ${p.metal} ${reacts ? '>' : '<'} ${s.target}`;

    // 전체 양이온 수 변화 (초기 6개 기준)
    const initCations = 6;
    let finalCations = initCations;
    if (reacts) {
      // 전하량 보존: n_ox * charge_ox = n_red * charge_red
      const reactedRed = Math.round(initCations * prog);
      const createdOx = Math.round((reactedRed * s.charge) / m.charge);
      finalCations = initCations - reactedRed + createdOx;
    }
    const cationTrend = !reacts || prog === 0 ? '변화 없음' : finalCations < initCations ? `감소 (${initCations} → ${finalCations})` : finalCations > initCations ? `증가 (${initCations} → ${finalCations})` : `일정 (${initCations}개 유지)`;

    stage.innerHTML = `
          <div class="flex-1 flex flex-col justify-between">
            <svg viewBox="0 0 380 245" class="w-full h-60">
              <!-- 좌측: 비커 -->
              <text x="95" y="18" text-anchor="middle" font-size="11" font-weight="bold" fill="#475569">비커 거시적 변화</text>
              <path d="M35 42v155a6 6 0 0 0 6 6h108a6 6 0 0 0 6-6V42" fill="none" stroke="#64748B" stroke-width="2" />
              <path d="M36 82h118v114a5 5 0 0 1-5 5H41a5 5 0 0 1-5-5V82z" fill="${reacts && prog > 0.4 ? s.c1 : s.c0}" />
              <rect x="82" y="30" width="26" height="138" rx="2" fill="${m.plate}" stroke="#334155" />
              <text x="95" y="50" text-anchor="middle" font-size="10" font-weight="bold" fill="#FFF" font-family="JetBrains Mono">${p.metal}</text>
              ${reacts && prog > 0 ? (
                s.isGas
                  ? `<circle cx="74" cy="145" r="3.5" fill="#FFF" stroke="#334155"/><circle cx="116" cy="128" r="4" fill="#FFF" stroke="#334155"/><circle cx="76" cy="110" r="3" fill="#FFF" stroke="#334155"/>`
                  : `<rect x="79" y="${168 - prog * 62}" width="32" height="${prog * 62}" rx="2" fill="${s.deposit}" opacity="0.9" stroke="#334155" stroke-dasharray="2 2"/>`
              ) : ''}
              <text x="95" y="226" text-anchor="middle" font-size="10.5" font-weight="bold" fill="${reacts ? '#BE185D' : '#64748B'}">
                ${reacts ? s.desc : '반응 일어나지 않음'}
              </text>

              <!-- 우측: 전자 이동 확대경 -->
              <text x="275" y="18" text-anchor="middle" font-size="11" font-weight="bold" fill="#475569">금속 표면 전자 이동 확대경</text>
              <circle cx="275" cy="122" r="78" fill="#FFFFFF" stroke="#BE185D" stroke-width="2" />
              <path d="M212 75h44v94h-44a60 60 0 0 1 0-94z" fill="${m.plate}" opacity="0.35" />
              <line x1="256" y1="48" x2="256" y2="196" stroke="#334155" stroke-width="1.5" />
              ${reacts ? `
                <circle cx="236" cy="94" r="11" fill="${m.plate}" stroke="#0F172A" />
                <text x="236" y="98" text-anchor="middle" font-size="9" font-weight="bold" fill="#FFF">${p.metal}</text>
                <path d="M249 94h34" stroke="#DC2626" stroke-width="1.5" stroke-dasharray="3 2" />
                <circle cx="298" cy="94" r="12" fill="#FEE2E2" stroke="#DC2626" />
                <text x="298" y="98" text-anchor="middle" font-size="9" font-weight="bold" fill="#991B1B">${m.ion}</text>

                <circle cx="256" cy="124" r="7.5" fill="#0F172A" />
                <text x="256" y="127" text-anchor="middle" font-size="8" fill="#FFF" font-family="JetBrains Mono">e⁻</text>

                <circle cx="302" cy="154" r="12" fill="#DBEAFE" stroke="#1D4ED8" />
                <text x="302" y="158" text-anchor="middle" font-size="9" font-weight="bold" fill="#1E40AF">${s.ion}</text>
                <path d="M288 154h-22" stroke="#1D4ED8" stroke-width="1.5" />
                <text x="275" y="226" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#0F766E">
                  ${m.halfOx}  |  ${s.halfRed}
                </text>
              ` : `
                <text x="275" y="118" text-anchor="middle" font-size="11" font-weight="bold" fill="#64748B">반응성: ${p.metal} ≤ ${s.target}</text>
                <text x="275" y="136" text-anchor="middle" font-size="10" fill="#94A3B8">전자가 이동하지 않습니다</text>
                <text x="275" y="226" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#64748B">산화·환원 반응 없음</text>
              `}
            </svg>
          </div>
        `;

    metrics.innerHTML = `
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">반응 여부</div>
            <div class="metric-val text-sm font-bold ${reacts ? 'text-chemteal' : 'text-slate-500'}">${reacts ? '자발적 반응 진행' : '반응 안 함'}</div>
          </div>
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">산화 (전자 잃음)</div>
            <div class="metric-val text-xs font-bold font-mono-num text-rose-600">${reacts ? m.halfOx : '-'}</div>
          </div>
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">환원 (전자 얻음)</div>
            <div class="metric-val text-xs font-bold font-mono-num text-matterindigo">${reacts ? s.halfRed : '-'}</div>
          </div>
          <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5">
            <div class="text-[11px] text-slate-500">전체 양이온 수 변화</div>
            <div class="metric-val text-xs font-bold text-reactrose">${cationTrend}</div>
          </div>
        `;
    applyPredictMaskToMetrics();
  }
}

// 새 단원 모듈을 그립니다. animated 모듈은 1초에 약 20번 다시 그립니다.
function renderModuleSim(mod, p, stage, metrics, condText) {
  AnimationManager.stop();
  const draw = (t) => {
    const out = mod.render(p, t);
    condText.textContent = out.cond;
    stage.innerHTML = `<div class="w-full flex items-center justify-center">${out.svg}</div>`;
    return out;
  };
  const out = draw(0);
  metrics.innerHTML = metricCardsHtml(out.metrics);
  applyPredictMaskToMetrics();
  if (mod.animated) {
    let acc = 0;
    let time = 0;
    AnimationManager.start(mod.id, (dt) => {
      acc += dt;
      time += dt;
      if (acc < 0.05) return;
      acc = 0;
      draw(time);
    });
  }
}

export { renderLabVisual };
