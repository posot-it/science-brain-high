import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  ArrowUpRight,
  Check,
  X,
  BookOpen,
  Layers,
  RotateCcw,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { CURRICULUM_MODULES, UNIT_COUNT, readDone, writeDone } from './portal/catalog.js';

// --- 2022 개정 교육과정 기반 3대 과목 메타데이터 ---
const SUBJECTS = [
  {
    id: 'chemistry',
    code: 'CHEM-22',
    name: '화학',
    engName: 'Chemistry',
    accent: '#0F766E', // Deep Teal
    accentLight: '#F0FDFA',
    accentBorder: '#99F6E4',
    badgeText: `운영 중 · ${UNIT_COUNT.chemistry}단원`,
    badgeType: 'active',
    courses: [
      { type: '일반선택', title: '화학' },
      { type: '진로선택', title: '물질과 에너지' },
      { type: '진로선택', title: '화학 반응의 세계' },
    ],
    summary:
      '입자 모형과 실험 그래프를 함께 움직이며 양적 관계, 화학 결합과 분자 구조, 평형 이동, 산화·환원과 전기 화학을 탐구합니다.',
    highlights: [
      '몰과 기체 부피·밀도, 한계 반응물',
      'VSEPR 분자 구조와 쌍극자 모멘트',
      '르샤틀리에 평형 이동과 중화 반응',
      '다니엘 전지·전기 분해·철의 부식',
    ],
  },
  {
    id: 'physics',
    code: 'PHYS-22',
    name: '물리학',
    engName: 'Physics',
    accent: '#3730A3', // Deep Indigo
    accentLight: '#EEF2FF',
    accentBorder: '#C7D2FE',
    badgeText: `운영 중 · ${UNIT_COUNT.physics}단원`,
    badgeType: 'active',
    courses: [
      { type: '일반선택', title: '물리학' },
      { type: '진로선택', title: '역학과 에너지' },
      { type: '진로선택', title: '전자기와 양자' },
    ],
    summary:
      '물체의 운동과 에너지, 전기와 자기, 파동과 빛, 양자 현상을 벡터와 실시간 그래프로 시각화합니다.',
    highlights: [
      '뉴턴 법칙·운동량 보존·롤러코스터',
      '포물선·원운동·단진동·케플러 궤도',
      '전자기 유도와 하전 입자의 원운동',
      '광전 효과·이중 슬릿·에너지 준위',
    ],
  },
  {
    id: 'biology',
    code: 'BIOS-22',
    name: '생명과학',
    engName: 'Life Science',
    accent: '#15803D', // Forest Emerald
    accentLight: '#F0FDF4',
    accentBorder: '#BBF7D0',
    badgeText: `운영 중 · ${UNIT_COUNT.biology}단원`,
    badgeType: 'active',
    courses: [
      { type: '일반선택', title: '생명과학' },
      { type: '진로선택', title: '세포와 물질대사' },
      { type: '진로선택', title: '생물의 유전' },
    ],
    summary:
      '세포막 수송과 효소, 세포 호흡과 광합성, 유전자 발현과 유전, 항상성과 생태계를 조건을 바꾸며 확인합니다.',
    highlights: [
      '세포 호흡 ATP 수지와 화학 삼투',
      '코돈 해독기와 젖당 오페론',
      '흥분 전도·혈당 조절·면역 반응',
      '세포 분열 DNA 상대량과 가계도',
    ],
  },
];

// 단원 목록은 세 실험실의 실제 교육과정에서 읽어 옵니다 (src/portal/catalog.js).

// --- 과목별 미니멀 라인아트 일러스트레이션 (SVG) ---
function SubjectLineArt({ subjectId, accent }) {
  if (subjectId === 'chemistry') {
    // 육각 벤젠/결정 격자 및 전자 궤도 라인아트
    return (
      <svg viewBox="0 0 220 96" className="w-full h-24" fill="none">
        <defs>
          <pattern id="chem-grid" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M 16 0 L 0 0 0 16" stroke="#E5E7EB" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="220" height="96" fill="url(#chem-grid)" opacity="0.65" />
        {/* 좌측 육각 고리 */}
        <polygon
          points="56,22 78,35 78,61 56,74 34,61 34,35"
          stroke={accent}
          strokeWidth="1.6"
          fill="#FFFFFF"
        />
        <polygon
          points="56,29 72,38.5 72,57.5 56,67 40,57.5 40,38.5"
          stroke={accent}
          strokeWidth="0.9"
          strokeDasharray="3 2"
        />
        {/* 연결 결합선 */}
        <line x1="78" y1="48" x2="124" y2="48" stroke={accent} strokeWidth="1.6" />
        <circle cx="101" cy="48" r="3" fill={accent} />
        {/* 우측 배위/사면체 투영 */}
        <circle cx="154" cy="48" r="18" stroke="#9CA3AF" strokeWidth="1" strokeDasharray="2 2" />
        <line x1="154" y1="48" x2="154" y2="20" stroke={accent} strokeWidth="1.5" />
        <line x1="154" y1="48" x2="180" y2="62" stroke={accent} strokeWidth="1.5" />
        <line x1="154" y1="48" x2="132" y2="66" stroke={accent} strokeWidth="1.5" />
        <circle cx="154" cy="48" r="4.5" fill={accent} />
        <circle cx="154" cy="20" r="3.5" fill="#FFFFFF" stroke={accent} strokeWidth="1.5" />
        <circle cx="180" cy="62" r="3.5" fill="#FFFFFF" stroke={accent} strokeWidth="1.5" />
        <circle cx="132" cy="66" r="3.5" fill="#FFFFFF" stroke={accent} strokeWidth="1.5" />
      </svg>
    );
  }

  if (subjectId === 'physics') {
    // 파동 간섭 및 포물선 벡터 궤적 라인아트
    return (
      <svg viewBox="0 0 220 96" className="w-full h-24" fill="none">
        <defs>
          <pattern id="phys-grid" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M 16 0 L 0 0 0 16" stroke="#E5E7EB" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="220" height="96" fill="url(#phys-grid)" opacity="0.65" />
        {/* 기준 축 */}
        <line x1="20" y1="48" x2="200" y2="48" stroke="#9CA3AF" strokeWidth="1" />
        <line x1="36" y1="14" x2="36" y2="82" stroke="#9CA3AF" strokeWidth="1" />
        {/* 사인 파동 */}
        <path
          d="M 36 48 Q 56 16, 76 48 T 116 48 T 156 48 T 196 48"
          stroke={accent}
          strokeWidth="1.7"
          fill="none"
        />
        {/* 보조 위상 파동 */}
        <path
          d="M 36 48 Q 56 68, 76 48 T 116 48 T 156 48 T 196 48"
          stroke={accent}
          strokeWidth="1"
          strokeDasharray="3 3"
          opacity="0.65"
        />
        {/* 벡터 화살표 */}
        <line x1="76" y1="48" x2="104" y2="24" stroke="#111827" strokeWidth="1.4" />
        <polygon points="106,22 99,24 103,29" fill="#111827" />
        <circle cx="76" cy="48" r="3.5" fill={accent} />
      </svg>
    );
  }

  // 생명과학: 이중나선 및 막전위 곡선 라인아트
  return (
    <svg viewBox="0 0 220 96" className="w-full h-24" fill="none">
      <defs>
        <pattern id="bio-grid" width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M 16 0 L 0 0 0 16" stroke="#E5E7EB" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="220" height="96" fill="url(#bio-grid)" opacity="0.65" />
      {/* DNA 이중나선 모식 */}
      <path
        d="M 26 28 C 46 28, 46 68, 66 68 C 86 68, 86 28, 106 28"
        stroke={accent}
        strokeWidth="1.6"
      />
      <path
        d="M 26 68 C 46 68, 46 28, 66 28 C 86 28, 86 68, 106 68"
        stroke={accent}
        strokeWidth="1.6"
        opacity="0.55"
      />
      <line x1="36" y1="36" x2="36" y2="60" stroke={accent} strokeWidth="1" />
      <line x1="66" y1="28" x2="66" y2="68" stroke={accent} strokeWidth="1" />
      <line x1="96" y1="36" x2="96" y2="60" stroke={accent} strokeWidth="1" />
      {/* 우측 활동전위(Action Potential) 곡선 */}
      <line x1="122" y1="68" x2="198" y2="68" stroke="#9CA3AF" strokeWidth="1" strokeDasharray="2 2" />
      <path
        d="M 122 64 L 140 64 L 150 20 L 160 76 L 172 64 L 198 64"
        stroke={accent}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <circle cx="150" cy="20" r="3" fill={accent} />
    </svg>
  );
}


// 과목별 사이트 주소. 바꿀 때는 여기만 고치면 됩니다. (빈 값 = 준비 중)
const ROUTES = {
  chemistry: './K-chem/',
  physics: './K-phys/',
  biology: './K-bio/',
};

// true면 과목 사이트를 새 탭으로 엽니다.
const OPEN_IN_NEW_TAB = false;

export default function App() {
  // 학습 완료 체크리스트
  // 학습 완료 체크: 각 실험실의 '이해 완료' 기록을 그대로 함께 씁니다.
  const [completedIds, setCompletedIds] = useState(readDone);

  // 필터 & 검색 상태
  const [selectedSubject, setSelectedSubject] = useState('all'); // 'all' | 'chemistry' | 'physics' | 'biology'
  const [selectedCourseType, setSelectedCourseType] = useState('all'); // 'all' | '일반선택' | '진로선택'
  const [searchQuery, setSearchQuery] = useState('');

  // 드로어 상태
  const [activeModule, setActiveModule] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const searchInputRef = useRef(null);
  const syllabusSectionRef = useRef(null);

  // 다른 탭(실험실)에서 체크를 바꾸거나 뒤로 가기로 돌아왔을 때 다시 읽기
  useEffect(() => {
    const reload = () => setCompletedIds(readDone());
    window.addEventListener('storage', reload);
    window.addEventListener('pageshow', reload);
    return () => {
      window.removeEventListener('storage', reload);
      window.removeEventListener('pageshow', reload);
    };
  }, []);

  // 키보드 단축키 (`/` 또는 `Cmd/Ctrl + K`로 검색창 포커스, `ESC`로 모달 닫기)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setActiveModule(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // 토스트 알림 헬퍼
  const triggerToast = (msg, actionLabel = null, onAction = null) => {
    setToastMessage({ msg, actionLabel, onAction });
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 5000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // 과목 사이트 이동 처리
  const handleNavigateSubject = (subject) => {
    const targetUrl = ROUTES[subject.id];
    if (!targetUrl) {
      triggerToast(`${subject.name} 실험실은 아직 준비 중입니다.`);
      return;
    }

    if (OPEN_IN_NEW_TAB) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = targetUrl;
    }
  };

  // 커리큘럼 상세 버튼 클릭 시 하단 매트릭스로 스크롤 및 필터 적용
  const handleJumpToCurriculum = (subjectId) => {
    setSelectedSubject(subjectId);
    syllabusSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // 완료 체크 토글
  const toggleModuleComplete = (id) => {
    const mod = CURRICULUM_MODULES.find((m) => m.id === id);
    if (!mod) return;
    const next = completedIds.includes(id) ? completedIds.filter((x) => x !== id) : [...completedIds, id];
    const sameLab = CURRICULUM_MODULES.filter((m) => m.subjectId === mod.subjectId).map((m) => m.id);
    writeDone(mod.subjectId, next.filter((x) => sameLab.includes(x)));
    setCompletedIds(next);
  };

  // 단원 하나를 그 과목 실험실에서 바로 열기 (주소 뒤 #단원id)
  const openModuleInLab = (mod) => {
    const base = ROUTES[mod.subjectId];
    if (!base) return;
    window.location.href = `${base}#${mod.id}`;
  };

  // 필터링된 단원 목록
  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CURRICULUM_MODULES.filter((mod) => {
      const matchSubject = selectedSubject === 'all' || mod.subjectId === selectedSubject;
      const matchCourse = selectedCourseType === 'all' || mod.courseType === selectedCourseType;
      const matchQuery =
        !q ||
        mod.title.toLowerCase().includes(q) ||
        mod.unit.toLowerCase().includes(q) ||
        mod.book.toLowerCase().includes(q) ||
        mod.tags.some((t) => t.toLowerCase().includes(q));
      return matchSubject && matchCourse && matchQuery;
    });
  }, [selectedSubject, selectedCourseType, searchQuery]);

  // 통계 계산
  const stats = useMemo(() => {
    const total = CURRICULUM_MODULES.length;
    const completed = CURRICULUM_MODULES.filter((m) => completedIds.includes(m.id)).length;
    const implemented = total;
    const progressPct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, implemented, progressPct };
  }, [completedIds]);

  const getSubjectMeta = (subjectId) =>
    SUBJECTS.find((s) => s.id === subjectId) || SUBJECTS[0];

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-[#111827] flex flex-col selection:bg-teal-100 selection:text-teal-900">
      {/* 1. 상단 글로벌 네비게이션 & 브레드크럼 */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#E5E7EB]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* 좌측 브레드크럼 */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
            <span className="font-semibold text-[#111827] tracking-tight truncate">
              K-Science
            </span>
            <span className="hidden sm:inline-block font-mono text-[11px] px-1.5 py-0.5 rounded bg-[#F3F4F6] text-[#4B5563] border border-[#E5E7EB]">
              2022 개정
            </span>
          </nav>

          {/* 우측 검색 트리거 */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => searchInputRef.current?.focus()}
              className="hidden md:inline-flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] hover:bg-[#F3F4F6] text-xs text-[#4B5563] transition-colors"
            >
              <Search className="w-3.5 h-3.5 text-[#6B7280]" />
              <span>단원·개념 검색</span>
              <kbd className="font-mono text-[10px] px-1.5 py-0.2 bg-white border border-[#D1D5DB] rounded text-[#6B7280]">
                ⌘K
              </kbd>
            </button>
          </div>
        </div>
      </header>

      {/* 메인 컨테이너 */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
        {/* 2. 에디토리얼 히어로 & 커리큘럼 현황 스트립 */}
        <section className="space-y-6">
          <div className="max-w-3xl space-y-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-[#4B5563]">
              <span>HIGH SCHOOL SCIENCE SIMULATION PORTAL</span>
              <span className="text-[#D1D5DB]">•</span>
              <span>화학 · 물리학 · 생명과학</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] break-keep">
              2022 개정 교육과정 기반 고등 과학 가상 실험실
            </h1>
            <p className="text-sm sm:text-[15px] text-[#4B5563] leading-relaxed break-keep">
              교과서 속 추상적인 개념과 탐구 실험을 직접 변수를 조작하며 확인하는 과목별 시뮬레이션 허브입니다.
              아래 목록에서 단원을 찾아 바로 실험실로 들어갈 수 있고, 실험실에서 체크한 이해 완료 기록도 여기에 함께 보입니다.
            </p>
          </div>

          {/* 컴팩트 상태 요약 스트립 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-[#E5E7EB] border border-[#E5E7EB] rounded-xl overflow-hidden">
            <div className="bg-white px-4 py-3.5 flex items-center justify-between">
              <div>
                <div className="text-xs text-[#6B7280]">실험할 수 있는 단원</div>
                <div className="text-lg font-bold text-[#111827] mt-0.5 font-mono">
                  {stats.total}개 단원
                </div>
              </div>
              <span className="text-xs font-mono px-2 py-1 rounded bg-[#F3F4F6] text-[#374151]">
                과목 3개
              </span>
            </div>

            <div className="bg-white px-4 py-3.5 flex items-center justify-between">
              <div>
                <div className="text-xs text-[#6B7280]">과목별 실험실 (모두 운영 중)</div>
                <div className="text-sm font-semibold text-[#111827] mt-1 flex items-center gap-2 flex-wrap">
                  {SUBJECTS.map((subj) => (
                    <span key={subj.id} className="inline-flex items-center gap-1" style={{ color: subj.accent }}>
                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: subj.accent }} />
                      {subj.name} {UNIT_COUNT[subj.id]}
                    </span>
                  ))}
                </div>
              </div>
              <Layers className="w-4 h-4 text-[#9CA3AF]" />
            </div>

            <div className="bg-white px-4 py-3.5 flex flex-col justify-center">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-[#6B7280]">나의 탐구 이수율</span>
                <span className="font-mono font-semibold text-[#111827]">
                  {stats.completed}/{stats.total} ({stats.progressPct}%)
                </span>
              </div>
              <div className="w-full h-1.5 bg-[#F3F4F6] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#111827] transition-all duration-300"
                  style={{ width: `${stats.progressPct}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* 3. 세 과목 허브 카드 (화학 · 물리학 · 생명과학) */}
        <section aria-label="과목별 가상 실험실 포털" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#111827]">과목별 실험실 바로가기</h2>
            <span className="text-xs text-[#6B7280]">
              각 카드에서 개별 과목 사이트로 이동하거나 단원 목록을 필터링할 수 있습니다.
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {SUBJECTS.map((subject) => {
              const subjectModules = CURRICULUM_MODULES.filter(
                (m) => m.subjectId === subject.id
              );
              const doneCount = subjectModules.filter((m) =>
                completedIds.includes(m.id)
              ).length;

              return (
                <article
                  key={subject.id}
                  className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden flex flex-col justify-between hover:border-[#D1D5DB] transition-colors"
                >
                  <div>
                    {/* 상단 라인아트 영역 */}
                    <div className="border-b border-[#F3F4F6] bg-[#FAFAFA] relative">
                      <SubjectLineArt subjectId={subject.id} accent={subject.accent} />
                      <div className="absolute top-3 left-3.5 right-3.5 flex items-center justify-between">
                        <span className="font-mono text-[11px] font-medium px-2 py-0.5 rounded bg-white/90 border border-[#E5E7EB] text-[#374151]">
                          {subject.code}
                        </span>
                        <span
                          className="text-[11px] font-medium px-2.5 py-0.5 rounded-full border"
                          style={{
                            backgroundColor: subject.accentLight,
                            borderColor: subject.accentBorder,
                            color: subject.accent,
                          }}
                        >
                          {subject.badgeText}
                        </span>
                      </div>
                    </div>

                    {/* 본문 메타 정보 */}
                    <div className="p-5 space-y-4">
                      <div>
                        <div className="flex items-baseline justify-between">
                          <h3 className="text-lg font-bold text-[#111827] flex items-baseline gap-2">
                            <span>{subject.name}</span>
                            <span className="text-xs font-mono font-normal text-[#6B7280]">
                              {subject.engName}
                            </span>
                          </h3>
                          <span className="text-xs font-mono text-[#6B7280]">
                            이수 {doneCount}/{subjectModules.length}
                          </span>
                        </div>
                        <p className="text-xs sm:text-[13px] text-[#4B5563] leading-relaxed mt-2 break-keep">
                          {subject.summary}
                        </p>
                      </div>

                      {/* 2022 개정 교육과정 편제 태그 */}
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-medium text-[#6B7280]">
                          2022 개정 과목 편제
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {subject.courses.map((course) => (
                            <span
                              key={course.title}
                              className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-[#F9FAFB] border border-[#E5E7EB] text-[#374151]"
                            >
                              <span className="text-[#6B7280]">{course.type}</span>
                              <span className="font-semibold text-[#111827]">
                                《{course.title}》
                              </span>
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* 핵심 시뮬레이션 목록 */}
                      <div className="space-y-1.5 pt-1 border-t border-[#F3F4F6]">
                        <div className="text-[11px] font-medium text-[#6B7280]">
                          주요 인터랙티브 시뮬레이션
                        </div>
                        <ul className="space-y-1">
                          {subject.highlights.map((item) => (
                            <li
                              key={item}
                              className="text-xs text-[#374151] flex items-center gap-2"
                            >
                              <span
                                className="w-1 h-1 rounded-full shrink-0"
                                style={{ backgroundColor: subject.accent }}
                              />
                              <span className="truncate">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* 하단 액션 바 */}
                  <div className="px-5 py-3.5 bg-[#FAFAFA] border-t border-[#E5E7EB]">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleJumpToCurriculum(subject.id)}
                        className="px-3 py-2 rounded-lg border border-[#D1D5DB] bg-white hover:bg-[#F3F4F6] text-xs font-medium text-[#111827] transition-colors"
                      >
                        커리큘럼 상세
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNavigateSubject(subject)}
                        style={{ backgroundColor: subject.accent }}
                        className="px-3 py-2 rounded-lg text-xs font-semibold text-white hover:opacity-95 transition-opacity inline-flex items-center justify-center gap-1"
                      >
                        <span>실험실 입장</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 4. 교과 단원 및 시뮬레이션 탐색기 (Syllabus Matrix) */}
        <section
          ref={syllabusSectionRef}
          aria-label="교과 단원 및 시뮬레이션 탐색기"
          className="space-y-4 pt-2"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#111827]">
                교과 단원 및 시뮬레이션 탐색기
              </h2>
              <p className="text-xs text-[#6B7280] mt-0.5">
                단원을 클릭하면 성취기준 요약과 조작 변수를 미리 볼 수 있으며, 좌측 체크박스로 학습 진도를 기록합니다.
              </p>
            </div>
          </div>

          {/* 필터 & 검색 툴바 */}
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {/* 과목 탭 */}
              {[
                { id: 'all', label: '전체 과목' },
                { id: 'chemistry', label: '화학' },
                { id: 'physics', label: '물리학' },
                { id: 'biology', label: '생명과학' },
              ].map((tab) => {
                const isActive = selectedSubject === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedSubject(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-[#111827] text-white'
                        : 'text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111827]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}

              <span className="h-4 w-px bg-[#E5E7EB] mx-1 hidden sm:inline-block" />

              {/* 선택 과목 구분 */}
              {['all', '일반선택', '진로선택'].map((type) => {
                const isActive = selectedCourseType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSelectedCourseType(type)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs border transition-colors ${
                      isActive
                        ? 'bg-[#F3F4F6] border-[#9CA3AF] text-[#111827] font-medium'
                        : 'bg-white border-[#E5E7EB] text-[#6B7280] hover:text-[#111827]'
                    }`}
                  >
                    {type === 'all' ? '전체 편제' : type}
                  </button>
                );
              })}
            </div>

            {/* 실시간 검색창 */}
            <div className="relative w-full md:w-64">
              <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="단원명, 개념, 키워드 검색..."
                className="w-full pl-8 pr-8 py-1.5 text-xs bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:bg-white focus:border-[#111827] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#4B5563]"
                  aria-label="검색어 지우기"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* 모듈 리스트 테이블 */}
          <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
            {filteredModules.length === 0 ? (
              <div className="py-12 px-4 text-center space-y-2">
                <p className="text-sm font-medium text-[#374151]">
                  조건에 맞는 단원이 없습니다.
                </p>
                <p className="text-xs text-[#6B7280]">
                  검색어를 지우거나 과목·편제 필터를 초기화해 보세요.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSubject('all');
                    setSelectedCourseType('all');
                    setSearchQuery('');
                  }}
                  className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D1D5DB] text-xs font-medium text-[#111827] hover:bg-[#F9FAFB]"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>필터 초기화</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#F3F4F6]">
                {filteredModules.map((mod) => {
                  const subj = getSubjectMeta(mod.subjectId);
                  const isDone = completedIds.includes(mod.id);

                  return (
                    <div
                      key={mod.id}
                      className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-[#FAFAFA] transition-colors group"
                    >
                      {/* 좌측 체크박스 + 과목·단원 정보 */}
                      <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => toggleModuleComplete(mod.id)}
                          aria-label={`${mod.title} 완료 표시`}
                          className={`mt-0.5 sm:mt-0 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                            isDone
                              ? 'bg-[#111827] border-[#111827] text-white'
                              : 'bg-white border-[#D1D5DB] hover:border-[#6B7280]'
                          }`}
                        >
                          {isDone && <Check className="w-3 h-3 stroke-[2.5]" />}
                        </button>

                        <div
                          onClick={() => setActiveModule(mod)}
                          className="min-w-0 flex-1 cursor-pointer space-y-1"
                        >
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className="text-[11px] font-semibold px-1.5 py-0.2 rounded"
                              style={{
                                backgroundColor: subj.accentLight,
                                color: subj.accent,
                              }}
                            >
                              {subj.name}
                            </span>
                            <span className="text-[11px] font-mono text-[#6B7280]">
                              [{mod.courseType} · 《{mod.book}》]
                            </span>
                            <span className="text-[11px] text-[#6B7280] hidden sm:inline">
                              {mod.unit}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <h3
                              className={`text-sm font-semibold transition-colors ${
                                isDone
                                  ? 'text-[#6B7280] line-through decoration-[#D1D5DB]'
                                  : 'text-[#111827] group-hover:text-black'
                              }`}
                            >
                              {mod.title}
                            </h3>
                            <div className="hidden md:flex items-center gap-1">
                              {mod.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="text-[11px] px-1.5 py-0.2 rounded bg-[#F3F4F6] text-[#4B5563]"
                                >
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* 우측 상태 배지 & 상세 보기 버튼 */}
                      <div className="flex items-center gap-2.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => openModuleInLab(mod)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold text-white hover:opacity-90 transition-opacity"
                          style={{ backgroundColor: subj.accent }}
                        >
                          <span className="hidden sm:inline">실험하기</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveModule(mod)}
                          className="px-2.5 py-1 rounded-md border border-[#E5E7EB] bg-white hover:bg-[#F3F4F6] text-xs font-medium text-[#374151] transition-colors"
                        >
                          상세
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* 6. 클린 푸터 */}
      <footer className="border-t border-[#E5E7EB] bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6B7280]">
          <div className="space-y-1">
            <div className="font-semibold text-[#111827]">
              K-Science Portal
            </div>
            <div>
              2022 개정 과학과 교육과정(일반선택·진로선택) 준거 인터랙티브 가상 실험실 통합 허브
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {SUBJECTS.map((subj) => (
              <button
                key={subj.id}
                type="button"
                onClick={() => handleNavigateSubject(subj)}
                className="hover:text-[#111827] transition-colors inline-flex items-center gap-1"
              >
                <span>{subj.name} 실험실</span>
                <ArrowUpRight className="w-3 h-3" />
              </button>
            ))}
          </div>
        </div>
      </footer>

      {/* 단원 상세 슬라이드 오버 드로어 */}
      {activeModule && (() => {
        const subj = getSubjectMeta(activeModule.subjectId);
        const isDone = completedIds.includes(activeModule.id);

        return (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-[1px]">
            <div
              className="fixed inset-0"
              onClick={() => setActiveModule(null)}
              aria-hidden="true"
            />
            <aside className="relative w-full max-w-md bg-white h-full border-l border-[#E5E7EB] shadow-xl flex flex-col justify-between z-10 overflow-y-auto">
              <div className="p-6 space-y-6">
                {/* 드로어 헤더 */}
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        className="text-xs font-semibold px-2 py-0.5 rounded"
                        style={{
                          backgroundColor: subj.accentLight,
                          color: subj.accent,
                        }}
                      >
                        {subj.name}
                      </span>
                      <span className="text-xs font-mono text-[#6B7280]">
                        {activeModule.courseType} · 《{activeModule.book}》
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#111827] leading-snug">
                      {activeModule.title}
                    </h3>
                    <p className="text-xs text-[#6B7280]">{activeModule.unit}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveModule(null)}
                    className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#111827] hover:bg-[#F3F4F6]"
                    aria-label="닫기"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* 성취기준 및 탐구 목표 */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#111827]">
                    <BookOpen className="w-3.5 h-3.5 text-[#4B5563]" />
                    <span>탐구 목표</span>
                  </div>
                  <p className="text-xs sm:text-[13px] text-[#374151] leading-relaxed bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg p-3.5 break-keep">
                    {activeModule.objective}
                  </p>
                </div>

                {/* 핵심 개념 태그 */}
                {activeModule.tags.length > 0 && <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#111827]">연계 핵심 개념</div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeModule.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs px-2.5 py-1 rounded-md bg-[#F3F4F6] text-[#374151] font-medium"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>}
              </div>

              {/* 드로어 하단 액션 */}
              <div className="p-5 border-t border-[#E5E7EB] bg-[#FAFAFA] space-y-2.5">
                <button
                  type="button"
                  onClick={() => toggleModuleComplete(activeModule.id)}
                  className={`w-full py-2 px-3 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                    isDone
                      ? 'bg-[#111827] border-[#111827] text-white'
                      : 'bg-white border-[#D1D5DB] text-[#111827] hover:bg-[#F3F4F6]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{isDone ? '이해 완료됨 (누르면 해제)' : '이해 완료로 표시'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => openModuleInLab(activeModule)}
                  style={{ backgroundColor: subj.accent }}
                  className="w-full py-2.5 px-4 rounded-lg text-xs font-semibold text-white hover:opacity-95 transition-opacity flex items-center justify-center gap-1.5"
                >
                  <span>이 단원 실험실에서 열기</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </aside>
          </div>
        );
      })()}

      {/* 인라인 토스트 알림 */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#111827] text-white px-4 py-3 rounded-xl shadow-lg border border-[#374151] flex items-center gap-3 text-xs">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="flex-1 leading-relaxed">{toastMessage.msg}</span>
          {toastMessage.actionLabel && (
            <button
              type="button"
              onClick={() => {
                const fn = toastMessage.onAction;
                setToastMessage(null);
                fn?.();
              }}
              className="px-2.5 py-1 rounded bg-white text-[#111827] font-semibold shrink-0 hover:bg-gray-100"
            >
              {toastMessage.actionLabel}
            </button>
          )}
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-gray-400 hover:text-white"
            aria-label="알림 닫기"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}