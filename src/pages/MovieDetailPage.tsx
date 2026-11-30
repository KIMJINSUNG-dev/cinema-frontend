/***
 * 영화 단건 상세정보 페이지 컴포넌트
 *
 * 작성이력
 * -2026-11-25: 파일 생성 및 작성
 * -2026-11-30: 최소 디자인 적용(F-09) — 카드 안 제목 · 상태 배지 · 정보 목록, 버튼 모양 링크
 ***/
import { useQuery } from '@tanstack/react-query';
import { Link, useLocation, useParams } from 'react-router';
import { fetchMovie, MOVIE_RATING_LABEL, MOVIE_STATUS_LABEL } from '../api/movies';
import NotFoundPage from './NotFoundPage';
import { getErrorMessage } from '../api/errors';
import common from '../styles/common.module.css';
import styles from './MovieDetailPage.module.css';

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

        return <p className={common.muted}>영화 정보를 불러오는 중...</p>;
    }

    if (isError) {

        return <p className={common.error}>{getErrorMessage(error)}</p>;
    }
    
    if (data.displayStatus !== 'ACTIVE') {

        return <NotFoundPage />;
    }

    return (
        <section className={common.page}>
            <div className={common.card}>
                <h1 className={common.pageTitle}>{data.name}</h1>
                <span className={common.badge}>{MOVIE_STATUS_LABEL[data.movieStatus]}</span>
                <ul className={styles.infoList}>
                    <li><span className={common.muted}>개봉일:</span> {data.releaseDate ? data.releaseDate : '-'}</li>
                    <li><span className={common.muted}>관람등급:</span> {data.movieRating ? MOVIE_RATING_LABEL[data.movieRating] : '등급미정'}</li>
                    <li><span className={common.muted}>장르:</span> {data.genreNames.join(', ')}</li>
                    <li><span className={common.muted}>상영시간:</span> {data.runningTime ? `${data.runningTime}분` : '-'}</li>
                </ul>
                <div className={styles.actions}>
                    {data.movieStatus !== 'ENDED' &&
                        <Link to={`/movies/${data.id}/showtimes`} className={`${common.button} ${common.buttonPrimary}`}>예매하기</Link>
                    }
                    <Link to={`/?page=${getListPage(location.state)}`} className={common.button}>목록</Link>
                </div>
            </div>
        </section>
    );
}
export default MovieDetailPage;