/** @type {import('tailwindcss').Config} */
// 물리 실험실(K-phys/index.html) 페이지용 설정입니다. 색은 Tailwind 기본 색만 씁니다.
export default {
  content: {
    relative: true,
    files: ['../../K-phys/index.html', './**/*.js', '../lab-kit/**/*.js'],
  },
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Pretendard', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
};
