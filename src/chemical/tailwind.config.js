/** @type {import('tailwindcss').Config} */
export default {
  // 원래 페이지의 tailwind.config 내용을 그대로 옮기고 content만 더했습니다.
  content: {
    relative: true,
    files: ['../../K-chem/index.html', './**/*.js', '../lab-kit/**/*.js'],
  },
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Pretendard', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        chemteal: '#0F766E',
        matterindigo: '#4338CA',
        reactrose: '#BE185D',
      }
    }
  },
};
