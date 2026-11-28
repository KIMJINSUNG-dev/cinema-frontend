/***
 * 좌석 선택 페이지 컴포넌트
 *
 * 작성이력
 * -2026-11-26: 파일 생성 및 작성
 * -2026-11-28: 예약 요청 연결(5단계 5번) — 선택 좌석을 AVAILABLE 기준으로 다시 계산하고
 *              예매하기 버튼에 createOnlineReservation()을 연결, 성공 시 결과 화면으로 이동
 ***/
import { Link, useNavigate, useParams } from 'react-router';
import NotFoundPage from './NotFoundPage';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchShowtimeSeats } from '../api/showtimes';
import { createOnlineReservation, type CreateOnlineReservationParams } from '../api/reservations';
import { getErrorMessage } from '../api/errors';
import { extractTime } from '../utils/date';
import { useState } from 'react';
import { isAxiosError } from 'axios';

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

    const queryClient = useQueryClient();
    const navigate = useNavigate();

    const reservationMutation = useMutation({

        mutationFn: (params: CreateOnlineReservationParams) => createOnlineReservation(params),

        onSuccess: (response) => {

            // 결과 화면이 열리는 즉시 보여 줄 수 있도록 응답을 결과 화면의 쿼리 키에 미리 넣어 둔다
            queryClient.setQueryData(['myReservation', { reservationId: response.id }], response);
            void queryClient.invalidateQueries({ queryKey: ['showtimeSeats', { showtimeId: id }] });
            void navigate(`/reservations/${response.id}`, { replace: true });
        },

        onError: (mutationError) => {

            // 409(이미 예약된 좌석 등)는 그사이 다른 사람이 예약한 결과를 화면에 반영하기 위해 좌석을 다시 받아온다
            if (isAxiosError(mutationError) && mutationError.response?.status === 409) {

                void queryClient.invalidateQueries({ queryKey: ['showtimeSeats', { showtimeId: id }] });
            }
        },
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

    // 선택 id에 포함되고 현재 status가 AVAILABLE인 좌석만 유효한 선택으로 본다.
    // 다시 받아온 좌석에서 선택해 둔 좌석이 예약됨으로 바뀌면 이 계산으로 자동으로 빠진다.
    const selectedSeats = data.seats.filter(
        (seat) => selectedSeatIds.includes(seat.seatId) && seat.status === 'AVAILABLE'
    );
    const totalPrice = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);

    function toggleSeat(seatId: number) {

        reservationMutation.reset();

        if (!selectedSeatIds.includes(seatId)) {

            if (selectedSeats.length < MAX_SEATS) {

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

    const errMsg = limitMsg || (reservationMutation.isError ? getErrorMessage(reservationMutation.error) : '');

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
                {errMsg && <p>{errMsg}</p>}
                <button
                    type='button'
                    disabled={selectedSeats.length === 0 || reservationMutation.isPending}
                    onClick={() => reservationMutation.mutate({
                        showtimeId: id,
                        seatIds: selectedSeats.map((seat) => seat.seatId),
                    })}
                >
                    {reservationMutation.isPending ? '예매 중...' : '예매하기'}
                </button>
            </div>
        </section>
    );
}
export default SeatSelectPage;
