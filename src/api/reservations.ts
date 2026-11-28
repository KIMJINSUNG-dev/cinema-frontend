/***
 * 백엔드 Reservation API 요청 및 응답 관리를 담당하는 파일
 *
 * 작성이력
 * -2026-11-28: 파일 생성 및 작성(온라인 예약 생성, 내 예약 단건 조회)
 ***/
import { apiClient } from './client';

export type ReservationStatus = 'PENDING' | 'CONFIRMED' | 'CANCELED' | 'EXPIRED';

export type ReservationChannel = 'ONLINE' | 'BOX_OFFICE';

export interface ReservationSeatResponse {

    seatId:   number;
    seatCode: string;
    price:    number;
}

export interface ReservationResponse {

    id:                number;
    reservationStatus: ReservationStatus;
    channel:           ReservationChannel;
    showtimeId:        number;
    movieName:         string;
    screenName:        string;
    startTime:         string;
    seats:             ReservationSeatResponse[];
    totalPrice:        number;
    reservedAt:        string;
}

export interface CreateOnlineReservationParams {

    showtimeId: number;
    seatIds:    number[];
}

export async function createOnlineReservation(params: CreateOnlineReservationParams) {

    const response = await apiClient.post<ReservationResponse>('/reservations/online', params);
    return response.data;
}

export async function fetchMyReservation(id: number) {

    const response = await apiClient.get<ReservationResponse>(`/reservations/me/${id}`);
    return response.data;
}

export const RESERVATION_STATUS_LABEL: Record<ReservationStatus, string> = {

    PENDING: '결제 대기',
    CONFIRMED: '예매 완료',
    CANCELED: '예매 취소',
    EXPIRED: '시간 초과 취소',
}
