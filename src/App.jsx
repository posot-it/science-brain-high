import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  ArrowUpRight,
  SlidersHorizontal,
  Check,
  X,
  FolderGit2,
  BookOpen,
  Layers,
  ChevronRight,
  RotateCcw,
  ExternalLink,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  Clock,
  FileCode2,
} from 'lucide-react';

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
    badgeText: '운영 중 · v1.2',
    badgeType: 'active',
    courses: [
      { type: '일반선택', title: '화학' },
      { type: '진로선택', title: '물질과 에너지' },
      { type: '진로선택', title: '화학 반응의 세계' },
    ],
    summary:
      '입자 수준의 미시적 모형과 거시적 실험 데이터를 실시간으로 동기화하여 양적 관계, 평형 이동, 산화·환원 메커니즘을 탐구합니다.',
    highlights: [
      '몰(mol)과 기체 부피·밀도 저울',
      '한계 반응물 및 화학 반응식 양적 관계',
      '중화 반응 이온 수 변화 & pH 적정',
      '르샤틀리에 평형 이동 & 화학 전지',
    ],
    defaultRoute: '../K-Chem/index.html',
  },
  {
    id: 'physics',
    code: 'PHYS-22',
    name: '물리학',
    engName: 'Physics',
    accent: '#3730A3', // Deep Indigo
    accentLight: '#EEF2FF',
    accentBorder: '#C7D2FE',
    badgeText: '제작 중 · 역학 엔진',
    badgeType: 'building',
    courses: [
      { type: '일반선택', title: '물리학' },
      { type: '진로선택', title: '역학과 에너지' },
      { type: '진로선택', title: '전자기와 양자' },
    ],
    summary:
      '물체의 운동 궤적, 파동의 중첩과 간섭, 전자기장 상호작용을 벡터 및 실시간 에너지 보존 그래프로 시각화합니다.',
    highlights: [
      '역학적 에너지 보존 롤러코스터',
      '포물선 운동 & 케플러 행성 궤도',
      '파동의 간섭·회절과 빛의 굴절',
      '전자기 유도 및 광전 효과 분석기',
    ],
    defaultRoute: '../K-Physics/index.html',
  },
  {
    id: 'biology',
    code: 'BIOS-22',
    name: '생명과학',
    engName: 'Life Science',
    accent: '#15803D', // Forest Emerald
    accentLight: '#F0FDF4',
    accentBorder: '#BBF7D0',
    badgeText: '제작 중 · 단계 시뮬',
    badgeType: 'building',
    courses: [
      { type: '일반선택', title: '생명과학' },
      { type: '진로선택', title: '세포와 물질대사' },
      { type: '진로선택', title: '생물의 유전' },
    ],
    summary:
      '뉴런의 막전위 전도, 세포 호흡과 광합성의 대사 경로, 염색체 분열과 가계도 유전 확률을 단계별 인터랙션으로 구현합니다.',
    highlights: [
      '뉴런 흥분 전도와 이온 통로 개폐',
      '세포 호흡(ATP) 및 광합성 명·암반응',
      '체세포·감수 분열과 DNA 상대량',
      '멘델 유전 확률 및 가계도 분석기',
    ],
    defaultRoute: '../K-Biology/index.html',
  },
];

// --- 교과 단원 및 시뮬레이션 모듈 데이터 (2022 개정 교육과정) ---
const CURRICULUM_MODULES = [
  // 화학 (일반선택 & 진로선택)
  {
    id: 'chem-01',
    subjectId: 'chemistry',
    courseType: '일반선택',
    book: '화학',
    unit: 'Ⅰ. 화학의 언어',
    title: '몰(mol)과 기체 부피·밀도 저울',
    tags: ['아보가드로 법칙', '분자량', '1g당 원자 수'],
    status: 'completed',
    objective:
      '온도와 압력이 일정할 때 기체의 종류에 따른 몰질량, 부피, 밀도 및 단위 질량당 입자 수의 비례·반비례 관계를 정량적으로 비교한다.',
    controls: ['기체 선택 (H₂, CH₄, CO₂, C₃H₈)', '온도 조건 전환 (0℃ / t℃)', '질량(g) ↔ 부피(L) 양방향 슬라이더'],
  },
  {
    id: 'chem-02',
    subjectId: 'chemistry',
    courseType: '일반선택',
    book: '화학',
    unit: 'Ⅰ. 화학의 언어',
    title: '한계 반응물 & 화학 반응식 양적 관계 실험실',
    tags: ['ICE 표', '미지 계수 추론', '실린더 부피 변화'],
    status: 'completed',
    objective:
      '반응 전후 기체의 전체 부피와 밀도 변화를 통해 한계 반응물을 판별하고 미지 반응 계수를 역추론한다.',
    controls: ['반응물 초기 몰수 투입', '반응 진행도 애니메이션', '수능형 미지 계수 프리셋'],
  },
  {
    id: 'chem-03',
    subjectId: 'chemistry',
    courseType: '일반선택',
    book: '화학',
    unit: 'Ⅱ. 물질의 구조와 성질',
    title: 'VSEPR 3D 분자 구조 & 쌍극자 모멘트 벡터 합',
    tags: ['결합각', '분자의 극성', '전기음성도'],
    status: 'completed',
    objective:
      '중심 원자의 공유·비공유 전자쌍 수에 따른 입체 구조를 예측하고 결합 쌍극자 모멘트의 벡터 합으로 극성 여부를 판별한다.',
    controls: ['전자쌍 영역 수(2~4) 조절', '쌍극자 화살표 오버레이', '대전체 액체 줄기 편향 실험'],
  },
  {
    id: 'chem-04',
    subjectId: 'chemistry',
    courseType: '일반선택',
    book: '화학',
    unit: 'Ⅳ. 역동적인 화학 반응',
    title: '중화 반응 이온 수 그래프 & pH 적정 곡선',
    tags: ['구경꾼 이온', '중화점', 'BTB 지시약'],
    status: 'completed',
    objective:
      '산 수용액에 염기를 가할 때 비커 속 양이온·음이온 수 변화와 총 이온 수 그래프, 지시약 변색 구간을 동기화하여 해석한다.',
    controls: ['NaOH 적하량 슬라이더', '농도비(1:1 / 1:2) 전환', '교사용 결과 가림막 모드'],
  },
  {
    id: 'chem-05',
    subjectId: 'chemistry',
    courseType: '진로선택',
    book: '물질과 에너지',
    unit: 'Ⅲ. 화학 변화의 자발성',
    title: '엔탈피(ΔH) 도표 & 헤스 법칙 경로 합산기',
    tags: ['반응 엔탈피', '결합 에너지', '발열·흡열'],
    status: 'in_progress',
    objective:
      '열화학 반응식의 배수 및 역반응 조작을 통해 목표 반응의 엔탈피 변화를 상태 함수 관점에서 도출한다.',
    controls: ['단계별 반응식 뒤집기·계수 곱셈', '에너지 준위 다이어그램 자동 작도'],
  },
  {
    id: 'chem-06',
    subjectId: 'chemistry',
    courseType: '진로선택',
    book: '화학 반응의 세계',
    unit: 'Ⅱ. 전기 화학과 이용',
    title: '화학 전지(다니엘 전지) & 염다리 이온 이동',
    tags: ['산화·환원', '금속 반응성', '염다리'],
    status: 'in_progress',
    objective:
      '두 금속 전극의 이온화 경향 차이에 따른 전자 이동 방향과 염다리 속 양이온·음이온의 전하 균형 유지를 관찰한다.',
    controls: ['전극 금속 조합 선택 (Zn, Cu, Ag, Mg)', '미시적 전자·이온 이동 확대 뷰'],
  },

  // 물리학 (일반선택 & 진로선택)
  {
    id: 'phys-01',
    subjectId: 'physics',
    courseType: '일반선택',
    book: '물리학',
    unit: 'Ⅰ. 힘과 에너지',
    title: '역학적 에너지 보존 롤러코스터 트랙',
    tags: ['퍼텐셜 에너지', '운동 에너지', '마찰 열손실'],
    status: 'in_progress',
    objective:
      '트랙의 높이와 마찰 계수를 변화시키며 위치 에너지와 운동 에너지의 전환 및 역학적 에너지 보존 조건을 검증한다.',
    controls: ['트랙 곡률·높이 드래그', '마찰 계수(μ) 토글', '실시간 막대·선 그래프'],
  },
  {
    id: 'phys-02',
    subjectId: 'physics',
    courseType: '일반선택',
    book: '물리학',
    unit: 'Ⅰ. 힘과 에너지',
    title: '자유 낙하와 수평으로 던진 물체 다중 섬광 뷰어',
    tags: ['등가속도 운동', '운동의 독립성', '포물선'],
    status: 'in_progress',
    objective:
      '수평 방향 등속 직선 운동과 연직 방향 자유 낙하 운동을 분해하여 동시 낙하 원리를 시각적으로 증명한다.',
    controls: ['초기 수평 속도(v₀) 조절', '다중 섬광 잔상 간격 설정', '속도 벡터 성분 분해'],
  },
  {
    id: 'phys-03',
    subjectId: 'physics',
    courseType: '일반선택',
    book: '물리학',
    unit: 'Ⅲ. 파동과 정보 통신',
    title: '빛의 굴절·전반사와 볼록렌즈 상 작도',
    tags: ['스넬 법칙', '임계각', '광섬유'],
    status: 'planned',
    objective:
      '매질의 굴절률 차이에 따른 입사각·굴절각 변화와 임계각 이상에서의 전반사 조건을 광선 추적으로 확인한다.',
    controls: ['매질 선택 (공기, 물, 유리, 다이아몬드)', '입사각 프로트랙터 조절'],
  },
  {
    id: 'phys-04',
    subjectId: 'physics',
    courseType: '진로선택',
    book: '역학과 에너지',
    unit: 'Ⅱ. 행성의 운동',
    title: '케플러 법칙 & 타원 궤도 면적 속도 일정',
    tags: ['타원 궤도', '이심률', '중력장'],
    status: 'planned',
    objective:
      '행성의 이심률을 조절하며 근일점과 원일점에서의 공전 속력 변화 및 동일 시간 동안 쓸고 지나가는 면적을 비교한다.',
    controls: ['궤도 이심률(e) 슬라이더', '동일 시간 간격 부채꼴 면적 표시'],
  },
  {
    id: 'phys-05',
    subjectId: 'physics',
    courseType: '진로선택',
    book: '전자기와 양자',
    unit: 'Ⅱ. 물질의 이중성',
    title: '광전 효과 실험실 & 한계 진동수 측정기',
    tags: ['일함수', '정지 전압', '광양자설'],
    status: 'planned',
    objective:
      '빛의 진동수와 세기를 독립적으로 조절하여 광전자 방출 여부와 최대 운동 에너지가 진동수에 비례함을 확인한다.',
    controls: ['금속판 재질(일함수) 선택', '파장(nm)·빛의 세기 조절', '역전압(정지 전압) 인가'],
  },

  // 생명과학 (일반선택 & 진로선택)
  {
    id: 'bio-01',
    subjectId: 'biology',
    courseType: '일반선택',
    book: '생명과학',
    unit: 'Ⅱ. 항상성과 몸의 조절',
    title: '뉴런의 흥분 전도와 이온 통로 막전위 그래프',
    tags: ['탈분극·재분극', 'Na⁺/K⁺ 펌프', '도약전도'],
    status: 'in_progress',
    objective:
      '자극 지점으로부터 거리에 따른 막전위 변화(-70 → +30 mV)와 나트륨·칼륨 통로의 개폐 시점을 동기화하여 분석한다.',
    controls: ['자극 세기 및 위치 선택', '막 투과도 그래프 오버레이', '유수·무수 신경 비교'],
  },
  {
    id: 'bio-02',
    subjectId: 'biology',
    courseType: '일반선택',
    book: '생명과학',
    unit: 'Ⅲ. 유전과 진화',
    title: '체세포 분열·감수 분열 염색체 및 DNA 상대량',
    tags: ['상동 염색체', '염색분체', '핵상 변화'],
    status: 'in_progress',
    objective:
      '세포 주기의 각 단계별 염색체 거동과 핵상(2n → n), 세포 1개당 DNA 상대량 그래프의 변화를 연동하여 이해한다.',
    controls: ['분열 단계 타임라인 스크러버', '상동 염색체 대립유전자 표시 토글'],
  },
  {
    id: 'bio-03',
    subjectId: 'biology',
    courseType: '진로선택',
    book: '세포와 물질대사',
    unit: 'Ⅱ. 세포 호흡과 광합성',
    title: '미토콘드리아 세포 호흡 & ATP 생성 수지 분석',
    tags: ['해당과정', 'TCA 회로', '산화적 인산화'],
    status: 'planned',
    objective:
      '포도당 1분자가 분해되는 과정별 NADH, FADH₂ 생성량과 전자전달계 수소 이온 기울기에 의한 ATP 합성을 추적한다.',
    controls: ['단계별(세포질·기질·내막) 확대 뷰', '산소 유무(유산소/발효) 전환'],
  },
  {
    id: 'bio-04',
    subjectId: 'biology',
    courseType: '진로선택',
    book: '생물의 유전',
    unit: 'Ⅰ. 유전자의 발현과 조절',
    title: '전사·번역 코돈 해독기 & 오페론 유전자 발현',
    tags: ['mRNA 코돈', 'tRNA 안티코돈', '젖당 오페론'],
    status: 'planned',
    objective:
      'DNA 주형 가닥의 염기 서열 변이(치환·결실)가 아미노산 서열에 미치는 영향을 코돈표를 통해 실시간으로 검증한다.',
    controls: ['염기 서열 직접 편집기', '젖당·포도당 농도별 오페론 조절 스위치'],
  },
];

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

const STORAGE_KEYS = {
  ROUTES: 'kscience_portal_routes_v1',
  COMPLETED: 'kscience_completed_modules_v1',
  OPEN_NEW_TAB: 'kscience_open_new_tab_v1',
};

const DEFAULT_ROUTES = {
  mainHub: '../home/index.html',
  chemistry: '../K-Chem/index.html',
  physics: '../K-Physics/index.html',
  biology: '../K-Biology/index.html',
};

export default function App() {
  // 연결 경로 상태 (localStorage 연동)
  const [routes, setRoutes] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ROUTES);
      return saved ? { ...DEFAULT_ROUTES, ...JSON.parse(saved) } : DEFAULT_ROUTES;
    } catch {
      return DEFAULT_ROUTES;
    }
  });

  // 새 탭 열기 옵션
  const [openInNewTab, setOpenInNewTab] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.OPEN_NEW_TAB);
      return saved ? JSON.parse(saved) : false;
    } catch {
      return false;
    }
  });

  // 학습 완료 체크리스트
  const [completedIds, setCompletedIds] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.COMPLETED);
      return saved ? JSON.parse(saved) : ['chem-01', 'chem-02'];
    } catch {
      return ['chem-01', 'chem-02'];
    }
  });

  // 필터 & 검색 상태
  const [selectedSubject, setSelectedSubject] = useState('all'); // 'all' | 'chemistry' | 'physics' | 'biology'
  const [selectedCourseType, setSelectedCourseType] = useState('all'); // 'all' | '일반선택' | '진로선택'
  const [searchQuery, setSearchQuery] = useState('');

  // 모달 & 드로어 상태
  const [isRouteModalOpen, setIsRouteModalOpen] = useState(false);
  const [draftRoutes, setDraftRoutes] = useState(routes);
  const [activeModule, setActiveModule] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const searchInputRef = useRef(null);
  const syllabusSectionRef = useRef(null);

  // localStorage 동기화
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ROUTES, JSON.stringify(routes));
    } catch {
      // ignore storage errors
    }
  }, [routes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.OPEN_NEW_TAB, JSON.stringify(openInNewTab));
    } catch {
      // ignore
    }
  }, [openInNewTab]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.COMPLETED, JSON.stringify(completedIds));
    } catch {
      // ignore
    }
  }, [completedIds]);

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
        setIsRouteModalOpen(false);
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
    const targetUrl = (routes[subject.id] || '').trim();
    if (!targetUrl) {
      triggerToast(
        `${subject.name} 실험실의 연결 경로가 아직 비어 있습니다.`,
        '경로 설정하기',
        () => {
          setDraftRoutes(routes);
          setIsRouteModalOpen(true);
        }
      );
      return;
    }

    if (openInNewTab) {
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
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // 필터링된 모듈 목록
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
    const completed = completedIds.length;
    const implemented = CURRICULUM_MODULES.filter((m) => m.status === 'completed').length;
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
            <a
              href={routes.mainHub || '../home/index.html'}
              className="inline-flex items-center gap-2 text-[#4B5563] hover:text-[#111827] transition-colors font-medium truncate"
              title="메인 통합 허브로 돌아가기"
            >
              <span className="w-5 h-5 rounded border border-[#D1D5DB] bg-[#F9FAFB] flex items-center justify-center shrink-0">
                <span className="w-2 h-2 bg-[#111827] rotate-45 block" />
              </span>
              <span className="truncate">Peak of Mountain</span>
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
            <span className="font-semibold text-[#111827] tracking-tight truncate">
              K-Science
            </span>
            <span className="hidden sm:inline-block font-mono text-[11px] px-1.5 py-0.5 rounded bg-[#F3F4F6] text-[#4B5563] border border-[#E5E7EB]">
              2022 개정
            </span>
          </nav>

          {/* 우측 검색 트리거 & 연결 경로 설정 */}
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

            <button
              type="button"
              onClick={() => {
                setDraftRoutes(routes);
                setIsRouteModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F9FAFB] text-xs font-medium text-[#111827] shadow-2xs transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#4B5563]" />
              <span>연결 경로 설정</span>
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
              화학·물리학·생명과학 각 포털은 독립적으로 개발되며 이곳에서 통합 관리됩니다.
            </p>
          </div>

          {/* 컴팩트 상태 요약 스트립 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-[#E5E7EB] border border-[#E5E7EB] rounded-xl overflow-hidden">
            <div className="bg-white px-4 py-3.5 flex items-center justify-between">
              <div>
                <div className="text-xs text-[#6B7280]">등록된 교과 시뮬레이션</div>
                <div className="text-lg font-bold text-[#111827] mt-0.5 font-mono">
                  {stats.total}개 모듈
                </div>
              </div>
              <span className="text-xs font-mono px-2 py-1 rounded bg-[#F3F4F6] text-[#374151]">
                구현 완료 {stats.implemented}종
              </span>
            </div>

            <div className="bg-white px-4 py-3.5 flex items-center justify-between">
              <div>
                <div className="text-xs text-[#6B7280]">과목별 포털 구축 현황</div>
                <div className="text-sm font-semibold text-[#111827] mt-1 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[#0F766E]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0F766E]" />
                    화학 운영
                  </span>
                  <span className="text-[#D1D5DB]">/</span>
                  <span className="inline-flex items-center gap-1 text-[#3730A3]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#3730A3]" />
                    물리·생명 제작
                  </span>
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
              const currentPath = routes[subject.id] || '';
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
                  <div className="px-5 py-3.5 bg-[#FAFAFA] border-t border-[#E5E7EB] space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#6B7280]">
                      <span className="truncate max-w-[210px]" title={currentPath || '경로 미지정'}>
                        {currentPath || '경로 미지정'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setDraftRoutes(routes);
                          setIsRouteModalOpen(true);
                        }}
                        className="text-[#4B5563] hover:text-[#111827] underline underline-offset-2 shrink-0"
                      >
                        경로 수정
                      </button>
                    </div>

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
                  조건에 일치하는 시뮬레이션 모듈이 없습니다.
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
                        {mod.status === 'completed' && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" />
                            <span className="hidden sm:inline">구현 완료</span>
                          </span>
                        )}
                        {mod.status === 'in_progress' && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                            <Clock className="w-3 h-3" />
                            <span className="hidden sm:inline">개발 중</span>
                          </span>
                        )}
                        {mod.status === 'planned' && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-[#F3F4F6] text-[#4B5563] border border-[#E5E7EB]">
                            <FileCode2 className="w-3 h-3" />
                            <span className="hidden sm:inline">기획 완료</span>
                          </span>
                        )}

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
              Peak-of-Mountain / K-Science Portal
            </div>
            <div>
              2022 개정 과학과 교육과정(일반선택·진로선택) 준거 인터랙티브 가상 실험실 통합 허브
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href={routes.mainHub || '../home/index.html'}
              className="hover:text-[#111827] transition-colors"
            >
              통합 허브 메인
            </a>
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
                    <span>교육과정 성취기준 및 탐구 목표</span>
                  </div>
                  <p className="text-xs sm:text-[13px] text-[#374151] leading-relaxed bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg p-3.5 break-keep">
                    {activeModule.objective}
                  </p>
                </div>

                {/* 시뮬레이터 조작 변수 */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#111827]">
                    <Sparkles className="w-3.5 h-3.5 text-[#4B5563]" />
                    <span>시뮬레이터 핵심 조작 변수</span>
                  </div>
                  <ul className="space-y-1.5">
                    {activeModule.controls.map((ctrl) => (
                      <li
                        key={ctrl}
                        className="text-xs text-[#374151] flex items-center gap-2 px-3 py-2 rounded-lg border border-[#E5E7EB] bg-white"
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: subj.accent }}
                        />
                        <span>{ctrl}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 핵심 개념 태그 */}
                <div className="space-y-2">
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
                </div>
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
                  <span>{isDone ? '탐구 이수 완료됨 (클릭 시 해제)' : '탐구 이수 완료로 표시'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNavigateSubject(subj)}
                  style={{ backgroundColor: subj.accent }}
                  className="w-full py-2.5 px-4 rounded-lg text-xs font-semibold text-white hover:opacity-95 transition-opacity flex items-center justify-center gap-1.5"
                >
                  <span>{subj.name} 가상 실험실 포털에서 열기</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </aside>
          </div>
        );
      })()}

      {/* 5. 연결 경로 설정 모달 */}
      {isRouteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35 backdrop-blur-[1px]">
          <div
            className="fixed inset-0"
            onClick={() => setIsRouteModalOpen(false)}
            aria-hidden="true"
          />
          <div className="relative bg-white border border-[#E5E7EB] rounded-xl max-w-lg w-full shadow-xl overflow-hidden z-10">
            <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-[#111827]" />
                <h3 className="text-sm font-bold text-[#111827]">
                  과목별 사이트 연결 경로 설정
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsRouteModalOpen(false)}
                className="text-[#6B7280] hover:text-[#111827] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs text-[#4B5563] leading-relaxed">
                GitHub 저장소 내 상대 경로(예: <code className="font-mono bg-[#F3F4F6] px-1 py-0.5 rounded">../K-Chem/index.html</code>) 또는
                별도 배포된 GitHub Pages·Vercel URL을 입력하면 브라우저에 저장됩니다.
              </p>

              <div className="space-y-3">
                {[
                  { key: 'chemistry', label: '화학 가상 실험실 경로', placeholder: '../K-Chem/index.html' },
                  { key: 'physics', label: '물리학 가상 실험실 경로', placeholder: '../K-Physics/index.html' },
                  { key: 'biology', label: '생명과학 가상 실험실 경로', placeholder: '../K-Biology/index.html' },
                  { key: 'mainHub', label: '메인 통합 허브 돌아가기 경로', placeholder: '../home/index.html' },
                ].map((field) => (
                  <div key={field.key} className="space-y-1">
                    <label className="block text-xs font-medium text-[#374151]">
                      {field.label}
                    </label>
                    <input
                      type="text"
                      value={draftRoutes[field.key] || ''}
                      onChange={(e) =>
                        setDraftRoutes((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      placeholder={field.placeholder}
                      className="w-full px-3 py-1.5 text-xs font-mono bg-[#F9FAFB] border border-[#D1D5DB] rounded-lg text-[#111827] focus:outline-none focus:bg-white focus:border-[#111827]"
                    />
                  </div>
                ))}
              </div>

              {/* 새 탭 열기 옵션 */}
              <div className="pt-2 border-t border-[#F3F4F6] flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-[#111827]">새 탭에서 실험실 열기</div>
                  <div className="text-[11px] text-[#6B7280]">
                    개요 페이지를 유지한 채 과목 사이트를 새 탭으로 엽니다.
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={openInNewTab}
                  onClick={() => setOpenInNewTab((prev) => !prev)}
                  className={`w-9 h-5 rounded-full transition-colors p-0.5 ${
                    openInNewTab ? 'bg-[#111827]' : 'bg-[#D1D5DB]'
                  }`}
                >
                  <span
                    className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                      openInNewTab ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-[#FAFAFA] border-t border-[#E5E7EB] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setDraftRoutes(DEFAULT_ROUTES)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#4B5563] hover:text-[#111827] hover:bg-[#F3F4F6]"
              >
                <RotateCcw className="w-3 h-3" />
                <span>기본 경로로 초기화</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsRouteModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-[#D1D5DB] bg-white text-xs font-medium text-[#374151] hover:bg-[#F3F4F6]"
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRoutes(draftRoutes);
                    setIsRouteModalOpen(false);
                    triggerToast('연결 경로 설정이 저장되었습니다.');
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-[#111827] text-xs font-semibold text-white hover:bg-black"
                >
                  저장하기
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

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