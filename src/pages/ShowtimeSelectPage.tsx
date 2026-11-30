/***
 * 영화 상영 일정 선택 페이지 컴포넌트
 * 예매 흐름: 영화 상세 → 상영 일정 선택(이 화면) → 좌석 선택(아직 없음)
 *
 * 작성이력
 * -2026-11-25: 파일 생성 및 작성
 * -2026-11-30: 최소 디자인 적용(F-09) — 날짜 탭 · 시간표 칸 격자, 버튼 · 배지 모양
 * -2026-11-30: 배치 정리 — 돌아가기 링크를 제목 위 작은 글자로, 날짜 탭을 Grid로, 공통 간격(page) 적용
 * -2026-11-30: 날짜 탭 부분을 date.getDateTabLabel()에서 date.getDateTabParts() 기반으로 변경
 ***/
import { useQuery } from '@tanstack/react-query';
import { Link, useParams, useSearchParams } from 'react-router';
import { fetchMovie, MOVIE_RATING_LABEL } from '../api/movies';
import { fetchTimetable } from '../api/showtimes';
import { addDays, extractTime, getDateTabParts, getLocalDateString, isValidDateString } from '../utils/date';
import NotFoundPage from './NotFoundPage';
import { getErrorMessage } from '../api/errors';
import common from '../styles/common.module.css';
import styles from './ShowtimeSelectPage.module.css';

function ShowtimeSelectPage() {

    const { id } = useParams();
    const movieId = Number(id);
    const isValidId = Number.isInteger(movieId) && movieId > 0;

    const [searchParams] = useSearchParams();

    const today = getLocalDateString(new Date());
    const tabDates = Array.from({ length: 7 }, (_, i) => addDays(today, i));

    const dateParam = searchParams.get('date');
    const selectedDate =
        dateParam !== null && isValidDateString(dateParam) && tabDates.includes(dateParam)
            ? dateParam
            : today;

    const movieQuery = useQuery({

        queryKey: ['movie', { movieId }],
        queryFn: () => fetchMovie(movieId),
        enabled: isValidId,
    });

    const timetableQuery = useQuery({

        queryKey: ['timetable', { movieId, date: selectedDate }],
        queryFn: () => fetchTimetable({ date: selectedDate, movieId }),
        enabled: isValidId,
    });

    if (!isValidId) {

        return <NotFoundPage />;
    }

    if (movieQuery.isPending) {

        return <p className={common.muted}>영화 정보를 불러오는 중...</p>;
    }

    if (movieQuery.isError) {

        return <p className={common.error}>{getErrorMessage(movieQuery.error)}</p>;
    }

    if (movieQuery.data.displayStatus !== 'ACTIVE') {

        return <NotFoundPage />;
    }

    return (
        <section className={common.page}>
            <div className={styles.titleBlock}>
                <Link to={`/movies/${movieId}`} className={styles.backLink}>← 영화 정보</Link>
                <h1 className={common.pageTitle}>{movieQuery.data.name}</h1>
                <p className={common.muted}>
                    {movieQuery.data.movieRating ? MOVIE_RATING_LABEL[movieQuery.data.movieRating] : '등급미정'}
                </p>
            </div>
            {movieQuery.data.movieStatus === 'ENDED'
                ? <p className={common.notice}>예매할 수 없는 영화입니다.</p>
                : (
                    <>
                        <ul className={styles.dateTabs}>
                            {tabDates.map((date, i) => {

                                const parts = getDateTabParts(date, i === 0);
                                const label = (
                                    <>
                                        <span className={styles.tabDay}>{parts.day}</span>
                                        <span className={styles.tabDate}>{parts.date}</span>
                                    </>
                                );

                                return (

                                    <li key={date}>
                                        {date === selectedDate
                                            ? <span aria-current='date' className={`${common.button} ${common.buttonPrimary} ${styles.dateTab}`}>{label}</span>
                                            : <Link to={`/movies/${movieId}/showtimes?date=${date}`} className={`${common.button} ${styles.dateTab}`}>{label}</Link>
                                        }
                                    </li>
                                );
                            })}
                        </ul>
                        {timetableQuery.isPending && <p className={common.muted}>상영 일정을 불러오는 중...</p>}
                        {timetableQuery.isError && <p className={common.error}>{getErrorMessage(timetableQuery.error)}</p>}
                        {timetableQuery.isSuccess && (
                            timetableQuery.data.length === 0
                                ? <p className={common.muted}>상영 일정이 없습니다.</p>
                                : (
                                    <ul className={styles.timetableGrid}>
                                        {timetableQuery.data.map((showtime) => (
                                            <li key={showtime.id}>
                                                <Link to={`/showtimes/${showtime.id}/seats`} className={styles.timetableItem}>
                                                    <span className={styles.startTime}>{extractTime(showtime.startTime)}</span>
                                                    <span className={common.muted}>~ {extractTime(showtime.endTime)} · {showtime.screenName}</span>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                )
                        )}
                    </>
                )
            }
        </section>
    );
}

export default ShowtimeSelectPage;
