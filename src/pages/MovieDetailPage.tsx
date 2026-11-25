/***
 * 영화 단건 상세정보 페이지 컴포넌트
 * 
 * 작성이력
 * -2026-11-25: 파일 생성 및 작성
 ***/
import { useQuery } from '@tanstack/react-query';
import { Link, useLocation, useParams } from 'react-router';
import { fetchMovie, MOVIE_RATING_LABEL, MOVIE_STATUS_LABEL } from '../api/movies';
import NotFoundPage from './NotFoundPage';
import { getErrorMessage } from '../api/errors';

function getListPage(state: unknown) {

    if (
        typeof state === 'object'
        && state !== null
        && 'page' in state
        && typeof state.page === 'number'
        && state.page >= 0
    ) {

        return state.page;
    }

    return 0;
}

function MovieDetailPage() {

    const { id } = useParams();
    const movieId = Number(id);
    const isValidId = Number.isInteger(movieId) && movieId > 0;

    const location = useLocation();
    
    const { data, isPending, isError, error } = useQuery({
        
        queryKey: ['movie', { movieId }],
        queryFn: () => fetchMovie( movieId ),
        enabled: isValidId,
    });

    if (!isValidId) {

        return <NotFoundPage />;
    }
        
    if (isPending) {
        
        return <p>영화 정보를 불러오는 중...</p>;
    }

    if (isError) {

        return <p>{getErrorMessage(error)}</p>;
    }
    
    if (data.displayStatus !== 'ACTIVE') {

        return <NotFoundPage />;
    }

    return (
        <section>
            <ul>
                <li>제목: {data.name}</li>
                <li>개봉일: {data.releaseDate ? data.releaseDate : '-'}</li>
                <li>관람등급: {data.movieRating ? MOVIE_RATING_LABEL[data.movieRating] : '등급미정'}</li>
                <li>장르: {data.genreNames.join(', ')}</li>
                <li>상영시간: {data.runningTime ? `${data.runningTime}분` : '-'}</li>
                <li>상영상태: {MOVIE_STATUS_LABEL[data.movieStatus]}</li>
            </ul>
            {data.movieStatus !== 'ENDED' && <Link to={`/movies/${data.id}/showtimes`}>예매하기</Link>}
            <Link to={`/?page=${getListPage(location.state)}`}>목록</Link>
        </section>
    );
}
export default MovieDetailPage;