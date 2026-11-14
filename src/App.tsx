/***
 * 프론트엔드 메인 컴포넌트
 * 
 * 작성이력
 * -2026-08-28: 파일 생성
 * -2026-11-14: 초기 작업을 위해 기존 코드 삭제 및 더미 코드 작성
 * -2026-11-14: 영화 목록을 불러오는 테스트 코드 작성
 ***/
import { useQuery } from '@tanstack/react-query';
import { fetchMovies } from './api/movies';

function App() {

  const { data, isPending, isError } = useQuery({

    queryKey: ['movies', {}],
    queryFn: () => fetchMovies({}),
  });

  if (isPending) {

    return <p>영화 목록을 불러오는 중...</p>;
  }

  if (isError) {

    return <p>영화 목록을 불러오지 못했습니다.</p>;
  }

  return (

    <ul>
      {data.content.map((movie) => (
        <li key={movie.id}>{movie.name}</li>
      ))}
    </ul>
  );
}

export default App;
