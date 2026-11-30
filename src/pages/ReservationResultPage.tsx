/***
 * 예약 요청 결과 화면 컴포넌트
 * 좌석 선택 화면에서 예매하기 요청이 성공하면 이 화면(/reservations/:reservationId)으로 이동한다.
 *
 * 작성이력
 * -2026-11-28: 파일 생성 및 작성
 * -2026-11-30: 최소 디자인 적용(F-09) — 카드 안 제목 · 상태 배지 · 정보 목록 · 총액 강조
 ***/
import { Link, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import NotFoundPage from './NotFoundPage';
import { fetchMyReservation, RESERVATION_STATUS_LABEL } from '../api/reservations';
import { getErrorMessage } from '../api/errors';
import { formatDateTime } from '../utils/date';
import common from '../styles/common.module.css';
import styles from './ReservationResultPage.module.css';

function ReservationResultPage() {

    const { reservationId } = useParams();
    const id = Number(reservationId);
    const isValidId = Number.isInteger(id) && id > 0;

    const { data, isPending, isError, error } = useQuery({

        queryKey: ['myReservation', { reservationId: id }],
        queryFn: () => fetchMyReservation(id),
        enabled: isValidId,
    });

    if (!isValidId) {

        return <NotFoundPage />;
    }

    if (isPending) {

        return <p className={common.muted}>예매 정보를 불러오는 중...</p>;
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

    return (

        <section className={common.page}>
            <div className={common.card}>
                <h1 className={common.pageTitle}>예매가 완료되었습니다</h1>
                <span className={common.badge}>{RESERVATION_STATUS_LABEL[data.reservationStatus]}</span>
                <ul className={styles.infoList}>
                    <li><span className={common.muted}>예매 번호:</span> {data.id}</li>
                    <li><span className={common.muted}>영화:</span> {data.movieName}</li>
                    <li><span className={common.muted}>상영관:</span> {data.screenName}</li>
                    <li><span className={common.muted}>상영 일시:</span> {formatDateTime(data.startTime)}</li>
                    <li><span className={common.muted}>좌석:</span> {data.seats.map((seat) => seat.seatCode).join(', ')}</li>
                    <li><span className={common.muted}>예매 일시:</span> {formatDateTime(data.reservedAt)}</li>
                </ul>
                <p className={styles.total}>총액: {data.totalPrice.toLocaleString()}원</p>
                <div className={common.actions}>
                    <Link to='/' className={common.button}>영화 목록으로</Link>
                </div>
            </div>
        </section>
    );
}
export default ReservationResultPage;
