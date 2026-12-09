import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' 로 두면 GitHub Pages의 어느 저장소 경로에서도 동작합니다.
export default defineConfig({
  plugins: [react()],
  base: './',
})
