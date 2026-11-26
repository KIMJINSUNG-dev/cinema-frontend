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
import { useState } from 'react';

// 백엔드 설정 cinema.reservation.max-reservation-seat-count와 같은 값. 서버가 다시 검사함
const MAX_SEATS = 8;

function SeatSelectPage() {

    const { showtimeId } = useParams();
    const id = Number(showtimeId);
    const isValidId = Number.isInteger(id) && id > 0;
    
    const { data, isPending, isError, error } = useQuery({

        queryKey: ['showtimeSeats', { showtimeId: id }],
        queryFn: () => fetchShowtimeSeats(id),
        enabled: isValidId,
    });

    const [selectedSeatIds, setSelectedSeatIds] = useState<number[]>([]);
    const [limitMsg, setLimitMsg] = useState('');
    
    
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

    function toggleSeat(seatId: number) {

        if (!selectedSeatIds.includes(seatId)) {

            if (selectedSeatIds.length < MAX_SEATS) {

                setSelectedSeatIds([...selectedSeatIds, seatId]);
                setLimitMsg('');
                return;
            }

            setLimitMsg(`예매 1건당 최대 ${MAX_SEATS}석까지 선택할 수 있습니다.`);
            return;
        }
        setLimitMsg('');
        setSelectedSeatIds(selectedSeatIds.filter((selectedId) => selectedId !== seatId));
    }

    const selectedSeats = data.seats.filter((seat) => selectedSeatIds.includes(seat.seatId));
    const totalPrice = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);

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
                            backgroundColor: seat.status === 'RESERVED' ? '#888'
                                : selectedSeatIds.includes(seat.seatId) ? '#AA3BFF' : '#FFF' 
                        }}
                        onClick={() => toggleSeat(seat.seatId)}
                    >
                        {seat.status === 'UNAVAILABLE' ? '✕' : seat.seatCode}
                    </button>
                ))}
            </div>
            <div>
                <p>선택한 좌석: {selectedSeats.map((seat) => seat.seatCode).join(', ')} ({selectedSeats.length}석)</p>
                <p>합계: {totalPrice.toLocaleString()}원</p>
                {limitMsg && <p>{limitMsg}</p>}
                <button type='button' disabled>예매하기</button>
            </div>
        </section>
    );
}
export default SeatSelectPage;