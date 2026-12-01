/***
 * 좌석 선택 페이지 컴포넌트
 *
 * 작성이력
 * -2026-11-26: 파일 생성 및 작성
 * -2026-11-28: 예약 요청 연결(5단계 5번) — 선택 좌석을 AVAILABLE 기준으로 다시 계산하고
 *              예매하기 버튼에 createOnlineReservation()을 연결, 성공 시 결과 화면으로 이동
 * -2026-11-30: 최소 디자인 적용(F-09) — SCREEN 표시 · 좌석 격자 가로 스크롤 상자 · 좌석 상태별
 *              클래스(seatSelected · seatReserved · seatUnavailable) · 범례 · 요약 줄.
 *              인라인 style은 서버 값인 gridRow · gridColumn · gridTemplateColumns만 남긴다
 * -2026-12-01: 프리미엄 좌석 관련 필드 추가 및 HTML 구조 수정
 ***/
import { Link, useNavigate, useParams } from 'react-router';
import NotFoundPage from './NotFoundPage';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchShowtimeSeats } from '../api/showtimes';
import { createOnlineReservation, type CreateOnlineReservationParams } from '../api/reservations';
import { getErrorMessage } from '../api/errors';
import { formatDateTime } from '../utils/date';
import { useState } from 'react';
import { isAxiosError } from 'axios';
import common from '../styles/common.module.css';
import styles from './SeatSelectPage.module.css';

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

        return <p className={common.muted}>좌석 목록을 불러오는 중...</p>;
    }

    if (isError) {

        return (

            <section className={common.page}>
                <p className={common.error}>{getErrorMessage(error)}</p>
                <div className={common.actions}>
                    <Link to='/' className={common.button}>영화 목록으로</Link>
                </div>
            </section>
        );
    }

    if (data.seats.length === 0) {

        return <p className={common.muted}>좌석 정보가 없습니다.</p>;
    }

    const maxColumn = Math.max(...data.seats.map((seat) => seat.column));
    const minPrice = Math.min(...data.seats.map((seat) => seat.price));

    // 선택 id에 포함되고 현재 status가 AVAILABLE인 좌석만 유효한 선택으로 본다.
    // 다시 받아온 좌석에서 선택해 둔 좌석이 예약됨으로 바뀌면 이 계산으로 자동으로 빠진다.
    const selectedSeats = data.seats.filter(
        (seat) => selectedSeatIds.includes(seat.seatId) && seat.status === 'AVAILABLE'
    );
    const totalPrice = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);
    const seatGrades = 
        [...new Map(data.seats.map((seat) => [seat.seatGradeName, seat])).values()]
            .sort((a, b) => a.price - b.price);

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

        <section className={common.page}>
            <div className={styles.titleBlock}>
                <h1 className={common.pageTitle}>{data.movieName}</h1>
                <p className={common.muted}>{data.screenName} · {formatDateTime(data.startTime)}</p>
            </div>
            <div className={`${common.card} ${styles.seatCard}`}>
                <div className={styles.seatScroll}>
                    <div className={styles.seatArea}>
                        <div className={styles.screen}>
                            <div className={styles.screenBar} />
                            <span className={styles.screenLabel}>SCREEN</span>
                        </div>
                        <div className={styles.seatGrid} style={{ gridTemplateColumns: `repeat(${maxColumn}, 2.25rem)` }}>
                            {data.seats.map((seat) => (

                                <button
                                    key={seat.seatId}
                                    type='button'
                                    disabled={seat.status !== 'AVAILABLE'}
                                    className={`
                                        ${styles.seat}
                                        ${seat.price > minPrice ? styles.seatPremium : ''}
                                        ${seat.status === 'RESERVED' ? styles.seatReserved
                                            : seat.status === 'UNAVAILABLE' ? styles.seatUnavailable
                                                : selectedSeatIds.includes(seat.seatId) ? styles.seatSelected
                                                    : ''
                                        }
                                    `}
                                    style={{ gridRow: seat.row, gridColumn: seat.column }}
                                    title={`${seat.seatCode} · ${seat.seatGradeName} · ${seat.price.toLocaleString()}원`}
                                    onClick={() => toggleSeat(seat.seatId)}
                                >
                                    {seat.status === 'UNAVAILABLE' ? '✕' : seat.seatCode}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
                <div className={styles.legendGroup}>
                    <ul className={styles.legend}>
                        <li className={styles.legendItem}><span className={`${styles.swatch} ${styles.swatchAvailable}`} />선택 가능</li>
                        <li className={styles.legendItem}><span className={`${styles.swatch} ${styles.swatchSelected}`} />선택</li>
                        <li className={styles.legendItem}><span className={`${styles.swatch} ${styles.swatchReserved}`} />예매 완료</li>
                        <li className={styles.legendItem}><span className={`${styles.swatch} ${styles.swatchUnavailable}`} />사용 불가</li>
                    </ul>
                    <ul className={styles.legend}>
                        {seatGrades.map((grade) => (
                            
                            <li className={styles.legendItem} key={grade.seatGradeName}>
                                {grade.price > minPrice && <span className={styles.gradeMark}/>}
                                {grade.seatGradeName} {grade.price.toLocaleString()}원
                            </li>
                        ))}
                    </ul>
                </div>
                <div className={styles.summary}>
                    <div className={styles.selected}>
                        <p className={common.muted}>선택한 좌석 ({selectedSeats.length}/{MAX_SEATS})</p>
                        {selectedSeats.length === 0
                            ? <p className={common.muted}>좌석을 선택해 주세요.</p>
                            : (
                                <ul className={styles.chips}>
                                    {selectedSeats.map((seat) => (

                                        <li key={seat.seatId} className={styles.chip}>{seat.seatCode}</li>
                                    ))}
                                </ul>
                            )
                        }
                    </div>
                    <p className={styles.total}>합계: {totalPrice.toLocaleString()}원</p>
                    <button
                        type='button'
                        disabled={selectedSeats.length === 0 || reservationMutation.isPending}
                        className={`${common.button} ${common.buttonPrimary}`}
                        onClick={() => reservationMutation.mutate({
                            showtimeId: id,
                            seatIds: selectedSeats.map((seat) => seat.seatId),
                        })}
                    >
                        {reservationMutation.isPending ? '예매 중...' : '예매하기'}
                    </button>
                </div>
                {errMsg && <p className={common.error}>{errMsg}</p>}
            </div>
        </section>
    );
}
export default SeatSelectPage;
