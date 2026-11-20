/***
 * 프론트엔드 진입 포인트
 * 
 * 작성이력
 * -2026-08-28: 파일 생성
 * -2026-11-14: React Query 적용 작업
 * -2026-11-18: AuthProvider 적용 작업
 * -2026-11-20: React Router 적용 작업
 ***/
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { AuthProvider } from './auth/AuthProvider'
import { BrowserRouter } from 'react-router'

const queryClient = new QueryClient({

  defaultOptions: {

    queries: {

      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <App />
        </AuthProvider>
        <ReactQueryDevtools />
      </QueryClientProvider>
    </BrowserRouter>
  </StrictMode>,
)
