/***
 * 프론트엔드 설정 파일
 * 
 * 작성이력
 * -2026-08-28: 파일 생성
 * -2026-11-14: 프록시 설정 추가
 ***/
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': { target: 'http://localhost:8080', changeOrigin: true },
    },
  },
})
