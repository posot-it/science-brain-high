import { GAS_TABLE, BOHR_20, PH_SOLUTIONS, REDOX_METALS, REDOX_SOLS } from './data/simConstants.js';
import { appState } from './state.js';
import { renderLabVisual } from './visuals.js';
import { SIM_BY_ID } from './sims/index.js';
import { syncSliderLabel } from '../lab-kit/ui.js';

// ---------------------------------------------------------
// 9. 컨트롤 패널 렌더링 (7종)
// ---------------------------------------------------------
// src: sims/ 단원의 슬라이더는 자기 자신(this)을 넘깁니다.
function setSimParam(simId, key, val, src) {
  appState.params[simId][key] = val;
  // 슬라이더를 끄는 중에 컨트롤을 다시 그리면 손잡이를 놓치므로, 숫자만 바꾸고 손을 떼면 다시 그립니다.
  if (src?.type === 'range' && SIM_BY_ID[simId]) {
    syncSliderLabel(src, SIM_BY_ID[simId].controls(appState.params[simId]));
    src.onchange = () => renderLabControls(simId);
    renderLabVisual(simId, false);
    return;
  }
  renderLabControls(simId);
  renderLabVisual(simId, false);
}

function renderLabControls(simId) {
  const box = document.getElementById('lab-controls');
  const p = appState.params[simId];

  // sims/ 폴더의 새 단원
  if (SIM_BY_ID[simId]) {
    box.innerHTML = SIM_BY_ID[simId].controls(p);
    return;
  }

  if (simId === 'mol-gas') {
    const isMass = p.inputMode === 'mass';
    box.innerHTML = `
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">온도·압력 기준</label>
              <div class="grid grid-cols-2 gap-1">
                <button onclick="setSimParam('mol-gas','tempMode',0)" class="py-1.5 rounded-lg border text-xs font-mono-num font-semibold ${p.tempMode===0 ? 'border-chemteal bg-teal-50 dark:bg-teal-950 text-chemteal dark:text-teal-300' : 'border-slate-200 dark:border-slate-700'}">0℃ (22.4L)</button>
                <button onclick="setSimParam('mol-gas','tempMode',25)" class="py-1.5 rounded-lg border text-xs font-mono-num font-semibold ${p.tempMode===25 ? 'border-chemteal bg-teal-50 dark:bg-teal-950 text-chemteal dark:text-teal-300' : 'border-slate-200 dark:border-slate-700'}">25℃ (24.0L)</button>
              </div>
            </div>
            <div>
              <label class="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">조절 변수 선택</label>
              <div class="grid grid-cols-2 gap-1">
                <button onclick="setSimParam('mol-gas','inputMode','mass')" class="py-1.5 rounded-lg border text-xs font-semibold ${isMass ? 'border-chemteal bg-teal-50 dark:bg-teal-950 text-chemteal dark:text-teal-300' : 'border-slate-200 dark:border-slate-700'}">질량 (g)</button>
                <button onclick="setSimParam('mol-gas','inputMode','vol')" class="py-1.5 rounded-lg border text-xs font-semibold ${!isMass ? 'border-chemteal bg-teal-50 dark:bg-teal-950 text-chemteal dark:text-teal-300' : 'border-slate-200 dark:border-slate-700'}">부피 (L)</button>
              </div>
            </div>
          </div>

          <!-- 실린더 A -->
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-chemteal dark:text-teal-300">좌측 실린더 A</span>
              <select onchange="setSimParam('mol-gas','gasA',this.value)" class="text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1">
                ${Object.entries(GAS_TABLE).map(([k, g]) => `<option value="${k}" ${p.gasA===k?'selected':''}>${g.plain} (${g.name}, MW=${g.mw})</option>`).join('')}
              </select>
            </div>
            <div class="flex justify-between text-xs font-mono-num">
              <span>${isMass ? '질량' : '부피'}</span>
              <span class="font-bold">${p.valA} ${isMass ? 'g' : 'L'}</span>
            </div>
            <input type="range" min="${isMass ? 2 : 5.6}" max="${isMass ? 88 : 67.2}" step="${isMass ? 2 : 5.6}" value="${p.valA}" oninput="setSimParam('mol-gas','valA',Number(this.value))" />
          </div>

          <!-- 실린더 B -->
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-matterindigo dark:text-indigo-300">우측 실린더 B</span>
              <select onchange="setSimParam('mol-gas','gasB',this.value)" class="text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1">
                ${Object.entries(GAS_TABLE).map(([k, g]) => `<option value="${k}" ${p.gasB===k?'selected':''}>${g.plain} (${g.name}, MW=${g.mw})</option>`).join('')}
              </select>
            </div>
            <div class="flex justify-between text-xs font-mono-num">
              <span>${isMass ? '질량' : '부피'}</span>
              <span class="font-bold">${p.valB} ${isMass ? 'g' : 'L'}</span>
            </div>
            <input type="range" min="${isMass ? 2 : 5.6}" max="${isMass ? 88 : 67.2}" step="${isMass ? 2 : 5.6}" value="${p.valB}" oninput="setSimParam('mol-gas','valB',Number(this.value))" />
          </div>
        `;
  } else if (simId === 'limiting-reagent') {
    const rxns = {
      NH3: { label: 'N₂ + 3H₂ → 2NH₃', aName: 'N₂', bName: 'H₂' },
      H2O: { label: '2H₂ + O₂ → 2H₂O(g)', aName: 'H₂', bName: 'O₂' },
      ABC: { label: 'A + 2B → 2C', aName: '기체 A', bName: '기체 B' }
    };
    const cur = rxns[p.rxnKey];
    box.innerHTML = `
          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">1. 화학 반응식 선택</label>
            <div class="grid grid-cols-3 gap-1.5">
              ${Object.entries(rxns).map(([k, r]) => `
                <button onclick="setSimParam('limiting-reagent','rxnKey','${k}')" class="py-2 px-1.5 rounded-xl border text-[11px] font-mono-num font-bold ${p.rxnKey===k ? 'border-chemteal bg-teal-50 dark:bg-teal-950 text-chemteal dark:text-teal-300' : 'border-slate-200 dark:border-slate-700'}">
                  ${r.label}
                </button>
              `).join('')}
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <div class="flex justify-between text-xs mb-1"><span>초기 ${cur.aName}</span><strong class="font-mono-num text-chemteal">${p.initA} mol</strong></div>
              <input type="range" min="1" max="6" step="1" value="${p.initA}" oninput="setSimParam('limiting-reagent','initA',Number(this.value))" />
            </div>
            <div>
              <div class="flex justify-between text-xs mb-1"><span>초기 ${cur.bName}</span><strong class="font-mono-num text-matterindigo">${p.initB} mol</strong></div>
              <input type="range" min="1" max="9" step="1" value="${p.initB}" oninput="setSimParam('limiting-reagent','initB',Number(this.value))" />
            </div>
          </div>
          <div>
            <div class="flex items-center justify-between text-xs mb-1">
              <span class="font-semibold">반응 진행률 (0% → 100%)</span>
              <span class="font-mono-num font-bold text-chemteal">${Math.round(p.progress)}%</span>
            </div>
            <div class="flex items-center gap-2">
              <button onclick="toggleLimitingPlay()" class="px-3 py-1.5 rounded-lg bg-chemteal text-white text-xs font-semibold shrink-0">
                ${p.playing ? '⏸ 일시정지' : '▶ 반응 재생'}
              </button>
              <input type="range" min="0" max="100" step="1" value="${p.progress}" oninput="setSimParam('limiting-reagent','progress',Number(this.value))" />
            </div>
          </div>
        `;
  } else if (simId === 'chemical-bond') {
    box.innerHTML = `
          <div class="grid grid-cols-2 gap-2">
            <button onclick="setSimParam('chemical-bond','tab','atom')" class="py-2 rounded-xl border text-xs font-semibold ${p.tab==='atom' ? 'border-chemteal bg-teal-50 dark:bg-teal-950 text-chemteal dark:text-teal-300' : 'border-slate-200 dark:border-slate-700'}">
              ① 보어 원자 모형 (1~20번)
            </button>
            <button onclick="setSimParam('chemical-bond','tab','bond')" class="py-2 rounded-xl border text-xs font-semibold ${p.tab==='bond' ? 'border-chemteal bg-teal-50 dark:bg-teal-950 text-chemteal dark:text-teal-300' : 'border-slate-200 dark:border-slate-700'}">
              ② 화학 결합 빌더 (이온·공유)
            </button>
          </div>
          ${p.tab === 'atom' ? `
            <div>
              <div class="flex justify-between text-xs mb-1">
                <span class="font-semibold">원자 번호 (H ~ Ca)</span>
                <span class="font-mono-num font-bold text-chemteal">${p.z}번 ${BOHR_20[p.z].name} (${BOHR_20[p.z].sym})</span>
              </div>
              <input type="range" min="1" max="20" step="1" value="${p.z}" oninput="setSimParam('chemical-bond','z',Number(this.value))" />
            </div>
          ` : `
            <div>
              <label class="block text-xs font-semibold mb-1.5">화합물 선택 (이온 결합 3종 / 공유 결합 5종)</label>
              <div class="grid grid-cols-4 gap-1.5">
                ${['NaCl','MgO','CaCl2','H2','O2','N2','H2O','CO2'].map(c => `
                  <button onclick="setSimParam('chemical-bond','pair','${c}')" class="py-1.5 rounded-lg border text-xs font-mono-num font-bold ${p.pair===c ? 'border-chemteal bg-teal-50 dark:bg-teal-950 text-chemteal dark:text-teal-300' : 'border-slate-200 dark:border-slate-700'}">
                    ${c.replace(/2/g,'₂')}
                  </button>
                `).join('')}
              </div>
            </div>
            <div>
              <div class="flex justify-between text-xs mb-1">
                <span class="font-semibold">두 원자 간 거리 (가까워질수록 결합 형성)</span>
                <span class="font-mono-num font-bold text-matterindigo">${p.dist <= 30 ? '결합 형성 완료!' : '접근 중...'}</span>
              </div>
              <input type="range" min="10" max="100" step="5" value="${p.dist}" oninput="setSimParam('chemical-bond','dist',Number(this.value))" />
            </div>
          `}
        `;
  } else if (simId === 'acid-base-indicator') {
    box.innerHTML = `
          <div>
            <label class="block text-xs font-semibold mb-1.5">1. 수용액 또는 미지 시료 선택 (9종)</label>
            <div class="grid grid-cols-3 gap-1.5">
              ${Object.entries(PH_SOLUTIONS).map(([k, s]) => `
                <button onclick="setSimParam('acid-base-indicator','solKey','${k}')" class="px-2 py-1.5 rounded-lg border text-[11px] font-medium truncate ${p.solKey===k ? 'border-chemteal bg-teal-50 dark:bg-teal-950 text-chemteal dark:text-teal-300 font-bold' : 'border-slate-200 dark:border-slate-700'}">
                  ${s.name.split(' ')[0]}
                </button>
              `).join('')}
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold mb-1.5">2. 증류수 묽히기 배율</label>
              <div class="grid grid-cols-4 gap-1">
                ${[1, 10, 100, 1000].map(d => `
                  <button onclick="setSimParam('acid-base-indicator','dilution',${d})" class="py-1.5 rounded-lg border text-[11px] font-mono-num font-semibold ${p.dilution===d ? 'border-chemteal bg-teal-50 dark:bg-teal-950 text-chemteal dark:text-teal-300' : 'border-slate-200 dark:border-slate-700'}">
                    ${d}배
                  </button>
                `).join('')}
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1.5">3. 비커 떨어뜨릴 지시약</label>
              <div class="grid grid-cols-2 gap-1">
                ${[
                  { k: 'btb', n: 'BTB' },
                  { k: 'pp', n: '페놀프탈레인' },
                  { k: 'mo', n: '메틸오렌지' },
                  { k: 'cabbage', n: '양배추' }
                ].map(ind => `
                  <button onclick="setSimParam('acid-base-indicator','activeInd','${ind.k}')" class="py-1.5 rounded-lg border text-[11px] font-semibold ${p.activeInd===ind.k ? 'border-matterindigo bg-indigo-50 dark:bg-indigo-950 text-matterindigo dark:text-indigo-300' : 'border-slate-200 dark:border-slate-700'}">
                    ${ind.n}
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
        `;
  } else if (simId === 'neutralization') {
    box.innerHTML = `
          <div>
            <div class="flex justify-between text-xs mb-1">
              <span class="font-semibold">가해준 NaOH 부피 (초기 HCl 20 mL 기준)</span>
              <span class="font-mono-num font-bold text-chemteal">${p.naohVol} mL</span>
            </div>
            <input type="range" min="0" max="40" step="5" value="${p.naohVol}" oninput="setSimParam('neutralization','naohVol',Number(this.value))" />
            <div class="flex justify-between text-[10px] font-mono-num text-slate-400 mt-1">
              <span>0 mL (산성)</span><span class="text-chemteal font-bold">20 mL (중화점)</span><span>40 mL (염기성)</span>
            </div>
          </div>
          <div class="flex gap-2">
            <button onclick="setSimParam('neutralization','naohVol',Math.min(40,${p.naohVol}+5))" class="flex-1 py-2 rounded-xl bg-chemteal text-white text-xs font-semibold hover:opacity-90">
              + NaOH 5 mL 적하
            </button>
            <button onclick="setSimParam('neutralization','naohVol',20)" class="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold">
              중화점(20mL) 이동
            </button>
          </div>
        `;
  } else if (simId === 'gas-laws') {
    box.innerHTML = `
          <div>
            <div class="flex justify-between text-xs mb-1">
              <span class="font-semibold">1. 피스톤 외부 압력 (P)</span>
              <span class="font-mono-num font-bold text-matterindigo">${p.pressure.toFixed(1)} atm</span>
            </div>
            <input type="range" min="0.5" max="4.0" step="0.5" value="${p.pressure}" oninput="setSimParam('gas-laws','pressure',Number(this.value))" />
          </div>
          <div>
            <div class="flex justify-between text-xs mb-1">
              <span class="font-semibold">2. 기체 절대 온도 (T)</span>
              <span class="font-mono-num font-bold text-rose-600">${p.tempK} K (${p.tempK - 273} ℃)</span>
            </div>
            <input type="range" min="150" max="600" step="50" value="${p.tempK}" oninput="setSimParam('gas-laws','tempK',Number(this.value))" />
          </div>
          <div>
            <div class="flex justify-between text-xs mb-1">
              <span class="font-semibold">3. 기체 분자 몰수 (n)</span>
              <span class="font-mono-num font-bold text-chemteal">${p.moles.toFixed(1)} mol</span>
            </div>
            <input type="range" min="0.5" max="2.0" step="0.5" value="${p.moles}" oninput="setSimParam('gas-laws','moles',Number(this.value))" />
          </div>
        `;
  } else if (simId === 'redox-metal') {
    box.innerHTML = `
          <div>
            <label class="block text-xs font-semibold mb-1.5">1. 금속판 선택 (5종)</label>
            <div class="grid grid-cols-5 gap-1.5">
              ${Object.entries(REDOX_METALS).map(([k, m]) => `
                <button onclick="setSimParam('redox-metal','metal','${k}')" class="py-1.5 rounded-lg border text-xs font-mono-num font-bold ${p.metal===k ? 'border-reactrose bg-rose-50 dark:bg-rose-950 text-reactrose dark:text-rose-300' : 'border-slate-200 dark:border-slate-700'}">
                  ${k}
                </button>
              `).join('')}
            </div>
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1.5">2. 수용액 선택 (5종)</label>
            <div class="grid grid-cols-5 gap-1.5">
              ${Object.entries(REDOX_SOLS).map(([k, s]) => `
                <button onclick="setSimParam('redox-metal','sol','${k}')" class="py-1.5 px-1 rounded-lg border text-[11px] font-mono-num font-bold ${p.sol===k ? 'border-reactrose bg-rose-50 dark:bg-rose-950 text-reactrose dark:text-rose-300' : 'border-slate-200 dark:border-slate-700'}">
                  ${k.replace(/4/g,'₄').replace(/3/g,'₃')}
                </button>
              `).join('')}
            </div>
          </div>
          <div>
            <div class="flex justify-between text-xs mb-1">
              <span class="font-semibold">반응 진행도</span>
              <span class="font-mono-num font-bold text-reactrose">${p.progress}%</span>
            </div>
            <input type="range" min="0" max="100" step="10" value="${p.progress}" oninput="setSimParam('redox-metal','progress',Number(this.value))" />
          </div>
        `;
  }
}

function toggleLimitingPlay() {
  const p = appState.params['limiting-reagent'];
  p.playing = !p.playing;
  if (p.playing && p.progress >= 100) p.progress = 0;
  renderLabControls('limiting-reagent');
}

export { renderLabControls, setSimParam, toggleLimitingPlay };
