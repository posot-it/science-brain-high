# K-Science · 고등 과학 가상 실험실

이 저장소(science-brain-high)는 Vite 멀티 페이지 프로젝트입니다. Vercel 프로젝트 `science-brain-high`가 저장소 루트를 https://science-brain-high.vercel.app 에 배포합니다.

| 주소 | 페이지 | 코드 |
| --- | --- | --- |
| `/` | 고등 과학 가상 실험실 포털 (React) | `src/App.jsx`, `src/portal/catalog.js` |
| `/K-chem/` | K-Chem Lab 고등 화학 실험실 | `src/chemical/` |
| `/K-phys/` | K-Phys Lab 고등 물리 실험실 | `src/physics/` |
| `/K-bio/` | K-Bio Lab 고등 생명과학 실험실 | `src/biology/` |

```bash
npm install
npm run dev      # 개발 서버
npm run build    # dist/ 에 정적 파일 생성
npm run lint     # oxlint
```

- Tailwind는 CDN 대신 npm Tailwind v3를 씁니다. 포털은 `tailwind.config.js`, 화학·물리·생명 실험실은 각 폴더의 `tailwind.config.js`(`styles.css`에서 `@config`로 지정)를 씁니다.
- 화학 실험실 HTML의 `onclick`에서 부르는 함수는 `src/chemical/main.js`에서 `window`에 연결합니다.
- `src/lab-kit/`: 실험실들이 함께 쓰는 조각 (`ui.js` 버튼·슬라이더·카드, `animation.js`, `storage.js`, `app.js` 단원 모듈만으로 도는 실험실 앱).
- 포털의 단원 목록과 단원 수는 `src/portal/catalog.js`가 세 실험실의 교육과정(`src/chemical/data/units.js`, `src/physics/curriculum.js`, `src/biology/curriculum.js`)에서 읽어 옵니다. 포털의 '이해 완료' 체크는 각 실험실의 체크 기록(localStorage)과 같습니다.
- 실험실 주소 뒤에 `#단원id`를 붙이면 그 단원이 바로 열립니다 (예: `/K-bio/#life-2-6`).
- 단원 하나 = 파일 하나: 화학은 `src/chemical/sims/`, 물리는 `src/physics/sims/`, 생명은 `src/biology/sims/`. 물리·생명 단원을 더하려면 `src/physics/sims/`에 모듈을 만들어 `sims/index.js`에 넣고 같은 폴더 위의 `curriculum.js`에 단원 정보를 적습니다. 모듈이 없는 단원은 허브에 '준비 중' 카드로 보입니다.

---

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
