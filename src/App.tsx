/***
 * 프론트엔드 메인 컴포넌트
 * 
 * 작성이력
 * -2026-08-28: 파일 생성
 * -2026-11-14: 초기 작업을 위해 기존 코드 삭제 및 더미 코드 작성
 * -2026-11-14: 영화 목록을 불러오는 테스트 코드 작성
 * -2026-11-17: 로그인 기능 테스트용 AuthTest 컴포넌트 삽입
 * -2026-11-20: React Router 적용을 위해 기존 컴포넌트+HTML 구조를 Route 및 Routes 기반으로 리워크
 * -2026-11-23: 로그인 기능 구현을 위한 LoginPage 컴포넌트 삽입 및 기존 AuthTest 컴포넌트 제거
 *              회원가입 기능 구현을 위한 SignupPage 컴포넌트 삽입
 * -2026-11-25: 영화 단건 상세정보 조회용 MovieDetailPage 컴포넌트 삽입
 * -2026-11-25: 상영 일정 선택용 ShowtimeSelectPage 컴포넌트 삽입
 * -2026-11-26: 좌석 선택용 SeatSelectPage 컴포넌트 삽입
 * -2026-11-28: 예약 결과 조회용 ReservationResultPage 컴포넌트 삽입
 ***/
import Layout from './components/Layout';
import MovieListPage from './pages/MovieListPage';
import NotFoundPage from './pages/NotFoundPage';
import { Routes, Route } from 'react-router';
import RequireAuth from './routes/RequireAuth';
import MyPage from './pages/MyPage';
import RequireGuest from './routes/RequireGuest';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import MovieDetailPage from './pages/MovieDetailPage';
import ShowtimeSelectPage from './pages/ShowtimeSelectPage';
import SeatSelectPage from './pages/SeatSelectPage';
import ReservationResultPage from './pages/ReservationResultPage';

function App() {

  return (

    <Routes>
      <Route element={<Layout />}>
        <Route path='/' element={<MovieListPage />} />
        <Route element={<RequireAuth />}>
          <Route path='/me' element={<MyPage />} />
          <Route path='/showtimes/:showtimeId/seats' element={<SeatSelectPage />} />
          <Route path='/reservations/:reservationId' element={<ReservationResultPage />} />
        </Route>
        <Route element={<RequireGuest />}>
          <Route path='/login' element={<LoginPage />} />
          <Route path='/signup' element={<SignupPage />} />
        </Route>
        <Route path='/movies/:id' element={<MovieDetailPage />} />
        <Route path='/movies/:id/showtimes' element={<ShowtimeSelectPage />} />
        <Route path='*' element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
