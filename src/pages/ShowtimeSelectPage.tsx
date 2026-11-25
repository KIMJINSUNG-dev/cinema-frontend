/***
 * 영화 상영 일정 선택 페이지 컴포넌트
 * 예매 흐름: 영화 상세 → 상영 일정 선택(이 화면) → 좌석 선택(아직 없음)
 *
 * 작성이력
 * -2026-11-25: 파일 생성 및 작성
 ***/
import { useQuery } from '@tanstack/react-query';
import { Link, useParams, useSearchParams } from 'react-router';
import { fetchMovie, MOVIE_RATING_LABEL } from '../api/movies';
import { fetchTimetable } from '../api/showtimes';
import { addDays, extractTime, getDateTabLabel, getLocalDateString, isValidDateString } from '../utils/date';
import NotFoundPage from './NotFoundPage';
import { getErrorMessage } from '../api/errors';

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

        return <p>영화 정보를 불러오는 중...</p>;
    }

    if (movieQuery.isError) {

        return <p>{getErrorMessage(movieQuery.error)}</p>;
    }

    if (movieQuery.data.displayStatus !== 'ACTIVE') {

        return <NotFoundPage />;
    }

    return (
        <section>
            <p>{movieQuery.data.name}({movieQuery.data.movieRating ? MOVIE_RATING_LABEL[movieQuery.data.movieRating] : '등급미정'})</p>
            <Link to={`/movies/${movieId}`}>상세로 돌아가기</Link>
            {movieQuery.data.movieStatus === 'ENDED'
                ? <p>예매할 수 없는 영화입니다.</p>
                : (
                    <>
                        <ul>
                            {tabDates.map((date, i) => (
                                <li key={date}>
                                    {date === selectedDate
                                        ? <span>{getDateTabLabel(date, i === 0)}</span>
                                        : <Link to={`/movies/${movieId}/showtimes?date=${date}`}>{getDateTabLabel(date, i === 0)}</Link>
                                    }
                                </li>
                            ))}
                        </ul>
                        {timetableQuery.isPending && <p>상영 일정을 불러오는 중...</p>}
                        {timetableQuery.isError && <p>{getErrorMessage(timetableQuery.error)}</p>}
                        {timetableQuery.isSuccess && (
                            timetableQuery.data.length === 0
                                ? <p>상영 일정이 없습니다.</p>
                                : (
                                    <ul>
                                        {timetableQuery.data.map((showtime) => (
                                            <li key={showtime.id}>
                                                <Link to={`/showtimes/${showtime.id}/seats`}>
                                                    {extractTime(showtime.startTime)} ~ {extractTime(showtime.endTime)} · {showtime.screenName}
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
