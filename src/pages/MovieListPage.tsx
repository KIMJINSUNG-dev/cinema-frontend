/***
 * 영화 목록 페이지 컴포넌트
 * 
 * 작성이력
 * -2026-11-20: 파일 생성 및 작성
 * -2026-11-24: 페이징 기능 적용
 * -2026-11-25: 영화 단건 상세정보 페이지 이동 Link 컴포넌트에
 *              목록으로 돌아왔을 때 원래 페이지를 찾아가기 위한 state 정보 추가
 ***/
import { useQuery } from '@tanstack/react-query';
import { fetchMovies, MOVIE_RATING_LABEL, MOVIE_STATUS_LABEL } from '../api/movies';
import { Link, Navigate, useSearchParams } from 'react-router';

function parsePage(value: string | null): number {

    const parsedValue = Number(value);
    return Number.isInteger(parsedValue) && parsedValue >= 0 ? parsedValue : 0;
}

function MovieListPage() {
    
    const [searchParams] = useSearchParams();
    const page = parsePage(searchParams.get('page'));

    const { data, isPending, isError } = useQuery({
    
        queryKey: ['movies', { page }],
        queryFn: () => fetchMovies({ page }),
    });

    if (isPending) {
    
        return <p>영화 목록을 불러오는 중...</p>;
    }
    
    if (isError) {
    
        return <p>영화 목록을 불러오지 못했습니다.</p>;
    }
    
    if (data.page.totalElements === 0) {
    
        return <p>표시할 영화가 없습니다.</p>;
    }
    
    if (data.page.totalElements !== 0 && data.page.number + 1 > data.page.totalPages) {

        return <Navigate to={`/?page=${data.page.totalPages - 1}`} replace />;
    }

    return (
    
        <section>
            {data.page.totalElements !== 0 &&
                <>
                    <ul>
                        {data.content.map((movie) => (
                            <li key={movie.id}>
                                <p><Link to={`/movies/${movie.id}`} state={{ page: page }}>{movie.name}</Link></p>
                                <p>관람등급: {movie.movieRating ? MOVIE_RATING_LABEL[movie.movieRating] : '등급미정'}</p>
                                <p>장르: {movie.genreNames.join(', ')}</p>
                                <p>상영시간: {movie.runningTime ? `${movie.runningTime}분` : '-' }</p>
                                <p>상영상태: {MOVIE_STATUS_LABEL[movie.movieStatus]}</p>
                            </li>
                        ))}
                    </ul>
                    <p>
                        {data.page.number !== 0 &&
                            <Link to={`/?page=${data.page.number - 1}`}>이전 페이지</Link>
                        }
                        {Array.from({ length: data.page.totalPages }, (_, i) => i).map((pageNum) =>
                                
                            pageNum === data.page.number
                                ? <span key={pageNum}>{pageNum + 1}</span>
                                : <Link key={pageNum} to={`/?page=${pageNum}`}>{pageNum + 1}</Link>
                        )}
                        {data.page.number + 1 < data.page.totalPages &&
                            <Link to={`/?page=${data.page.number + 1}`}>다음 페이지</Link>
                        }
                    </p>
                </>
            }
        </section>
    );
}

export default MovieListPage;