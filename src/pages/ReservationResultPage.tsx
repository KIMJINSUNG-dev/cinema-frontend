/***
 * 예약 요청 결과 화면 컴포넌트
 * 좌석 선택 화면에서 예매하기 요청이 성공하면 이 화면(/reservations/:reservationId)으로 이동한다.
 *
 * 작성이력
 * -2026-11-28: 파일 생성 및 작성
 ***/
import { Link, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import NotFoundPage from './NotFoundPage';
import { fetchMyReservation, RESERVATION_STATUS_LABEL } from '../api/reservations';
import { getErrorMessage } from '../api/errors';
import { formatDateTime } from '../utils/date';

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

        return <p>예매 정보를 불러오는 중...</p>;
    }

    if (isError) {

        return (
            <>
                <p>{getErrorMessage(error)}</p>
                <Link to='/'>영화 목록으로</Link>
            </>
        );
    }

    return (

        <section>
            <ul>
                <li>예매 번호: {data.id}</li>
                <li>상태: {RESERVATION_STATUS_LABEL[data.reservationStatus]}</li>
                <li>영화: {data.movieName}</li>
                <li>상영관: {data.screenName}</li>
                <li>상영 일시: {formatDateTime(data.startTime)}</li>
                <li>좌석: {data.seats.map((seat) => seat.seatCode).join(', ')}</li>
                <li>총액: {data.totalPrice.toLocaleString()}원</li>
                <li>예매 일시: {formatDateTime(data.reservedAt)}</li>
            </ul>
            <Link to='/'>영화 목록으로</Link>
        </section>
    );
}
export default ReservationResultPage;
