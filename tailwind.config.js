/** @type {import('tailwindcss').Config} */
// 포털(index.html) 페이지용 설정입니다. 원래 Tailwind CDN 기본 설정과 같습니다.
// 화학 실험실(chemical/) 페이지는 src/chemical/tailwind.config.js를 씁니다.
export default {
  content: ['./index.html', './src/*.{js,jsx,ts,tsx}'],
};
