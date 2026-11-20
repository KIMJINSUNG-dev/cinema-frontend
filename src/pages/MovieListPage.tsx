/***
 * 영화 목록 페이지 컴포넌트
 * 
 * 작성이력
 * -2026-11-20: 파일 생성 및 작성
 ***/
import { useQuery } from '@tanstack/react-query';
import { fetchMovies } from '../api/movies';

function MovieListPage() {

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

export default MovieListPage;