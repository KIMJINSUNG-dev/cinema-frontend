/***
 * 좌석 선택 페이지 컴포넌트
 * 
 * 작성이력
 * -2026-11-26: 파일 생성 및 작성
 ***/
import { Link, useParams } from 'react-router';
import NotFoundPage from './NotFoundPage';
import { useQuery } from '@tanstack/react-query';
import { fetchShowtimeSeats } from '../api/showtimes';
import { getErrorMessage } from '../api/errors';
import { extractTime } from '../utils/date';

function SeatSelectPage() {

    const { showtimeId } = useParams();
    const id = Number(showtimeId);
    const isValidId = Number.isInteger(id) && id > 0;
    const { data, isPending, isError, error } = useQuery({

        queryKey: ['showtimeSeats', { showtimeId: id }],
        queryFn: () => fetchShowtimeSeats(id),
        enabled: isValidId,
    });

    
    if (!isValidId) {
        
        return <NotFoundPage />;
    }
    
    if (isPending) {
        
        return <p>좌석 목록을 불러오는 중...</p>;
    }

    if (isError) {

        return (
            
            <>
                <p>{getErrorMessage(error)}</p>
                <Link to='/'>영화 목록으로</Link>
            </>
        );
    }
    
    if (data.seats.length === 0) {
        
        return <p>좌석 정보가 없습니다.</p>;
    }
    
    const maxColumn = Math.max(...data.seats.map((seat) => seat.column));

    return (

        <section>
            <ul>
                <li>제목: {data.movieName}</li>
                <li>상영관: {data.screenName}</li>
                <li>상영일자: {data.startTime.slice(0, 10)}</li>
                <li>상영시각: {extractTime(data.startTime)}</li>
            </ul>
            <p>SCREEN</p>
            <div style={{

                display: 'grid',
                gridTemplateColumns: `repeat(${maxColumn}, 2.5rem)`,
                gap: '0.25rem',
            }}>
                {data.seats.map((seat) => (

                    <button
                        key={seat.seatId}
                        type='button'
                        disabled={seat.status !== 'AVAILABLE'}
                        style={{
                            gridRow: seat.row, 
                            gridColumn: seat.column,
                            backgroundColor: seat.status === 'RESERVED' ? '#888' : '#FFF' 
                        }}
                    >
                        {seat.status === 'UNAVAILABLE' ? '✕' : seat.seatCode}
                    </button>
                ))}
            </div>
        </section>
    );
}
export default SeatSelectPage;