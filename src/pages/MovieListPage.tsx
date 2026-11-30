/***
 * 영화 목록 페이지 컴포넌트
 *
 * 작성이력
 * -2026-11-20: 파일 생성 및 작성
 * -2026-11-24: 페이징 기능 적용
 * -2026-11-25: 영화 단건 상세정보 페이지 이동 Link 컴포넌트에
 *              목록으로 돌아왔을 때 원래 페이지를 찾아가기 위한 state 정보 추가
 * -2026-11-30: 최소 디자인 적용(F-09) — 카드 격자 · 상태 배지 · 페이지 이동 버튼 모양
 ***/
import { useQuery } from '@tanstack/react-query';
import { fetchMovies, MOVIE_RATING_LABEL, MOVIE_STATUS_LABEL } from '../api/movies';
import { Link, Navigate, useSearchParams } from 'react-router';
import common from '../styles/common.module.css';
import styles from './MovieListPage.module.css';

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

        return <p className={common.muted}>영화 목록을 불러오는 중...</p>;
    }

    if (isError) {

        return <p className={common.error}>영화 목록을 불러오지 못했습니다.</p>;
    }

    if (data.page.totalElements === 0) {

        return <p className={common.muted}>표시할 영화가 없습니다.</p>;
    }
    
    if (data.page.totalElements !== 0 && data.page.number + 1 > data.page.totalPages) {

        return <Navigate to={`/?page=${data.page.totalPages - 1}`} replace />;
    }

    return (

        <section className={common.page}>
            <h1 className={common.pageTitle}>상영 중인 영화</h1>
            {data.page.totalElements !== 0 &&
                <>
                    <ul className={styles.grid}>
                        {data.content.map((movie) => (
                            <li key={movie.id} className={`${common.card} ${styles.movieCard}`}>
                                <span className={common.badge}>{MOVIE_STATUS_LABEL[movie.movieStatus]}</span>
                                <p>
                                    <Link to={`/movies/${movie.id}`} state={{ page: page }} className={styles.movieTitle}>
                                        {movie.name}
                                    </Link>
                                </p>
                                <p className={common.muted}>
                                    관람등급: {movie.movieRating ? MOVIE_RATING_LABEL[movie.movieRating] : '등급미정'}
                                    {' · '}장르: {movie.genreNames.join(', ')}
                                    {' · '}상영시간: {movie.runningTime ? `${movie.runningTime}분` : '-' }
                                </p>
                            </li>
                        ))}
                    </ul>
                    <div className={styles.pagination}>
                        {data.page.number !== 0 &&
                            <Link to={`/?page=${data.page.number - 1}`} className={common.button}>이전 페이지</Link>
                        }
                        {Array.from({ length: data.page.totalPages }, (_, i) => i).map((pageNum) =>

                            pageNum === data.page.number
                                ? <span key={pageNum} aria-current='page' className={`${common.button} ${common.buttonPrimary}`}>{pageNum + 1}</span>
                                : <Link key={pageNum} to={`/?page=${pageNum}`} className={common.button}>{pageNum + 1}</Link>
                        )}
                        {data.page.number + 1 < data.page.totalPages &&
                            <Link to={`/?page=${data.page.number + 1}`} className={common.button}>다음 페이지</Link>
                        }
                    </div>
                </>
            }
        </section>
    );
}

export default MovieListPage;