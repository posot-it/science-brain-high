# K-Science · 고등 과학 가상 실험실

이 폴더는 저장소 루트와 따로 배포되는 Vite 프로젝트입니다. Vercel 프로젝트의 Root Directory가 `K-science`입니다.

| 주소 | 페이지 | 코드 |
| --- | --- | --- |
| `/` | 고등 과학 가상 실험실 포털 (React) | `src/App.jsx`, `src/main.tsx` |
| `/chemical/` | K-Chem Lab 고등 화학 실험실 | `src/chemical/` |

```bash
npm install
npm run dev      # 개발 서버
npm run build    # dist/ 에 정적 파일 생성
npm run lint     # oxlint
```

- Tailwind는 CDN 대신 npm Tailwind v3를 씁니다. 포털은 `tailwind.config.js`, 화학 실험실은 `src/chemical/tailwind.config.js`(`styles.css`에서 `@config`로 지정)를 씁니다.
- 화학 실험실 HTML의 `onclick`에서 부르는 함수는 `src/chemical/main.js`에서 `window`에 연결합니다.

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
