/***
 * 백엔드 Showtime API 요청 및 응답 관리를 담당하는 파일
 *
 * 작성이력
 * -2026-11-25: 파일 생성 및 작성(상영 일정 조회용 fetchTimetable())
 * -2026-11-26: 좌석 배치도 및 좌석 선택 기능 구현을 위한 코드 추가
 *              -SeatAvailabilityStatus
 *              -SeatAvailabilityResponse
 *              -ShowtimeSeatsResponse
 *              -fetchShowtimeSeats()
 ***/
import { apiClient } from './client';

export type ShowtimeStatus = 'ACTIVE' | 'DEACTIVATED';

export type SeatAvailabilityStatus = 'AVAILABLE' | 'RESERVED' | 'UNAVAILABLE';

export interface ShowtimeResponse {

    id:            number;
    movieId:       number;
    screenId:      number;
    movieName:     string;
    screenName:    string;
    startTime:     string;
    endTime:       string;
    showtimeStatus: ShowtimeStatus;
}

export interface SeatAvailabilityResponse {

    seatId:        number;
    seatCode:      string;
    row:           number;
    column:        number;
    seatGradeName: string;
    price:         number;
    status:        SeatAvailabilityStatus;
}

export interface ShowtimeSeatsResponse {

    showtimeId: number;
    movieName:  string;
    screenName: string;
    startTime:  string;
    endTime:    string;
    seats:      SeatAvailabilityResponse[];
}

export interface TimetableSearchParams {

    date:     string;
    movieId?: number;
}

export async function fetchTimetable(params: TimetableSearchParams) {

    const response = await apiClient.get<ShowtimeResponse[]>('/showtimes/timetable', { params });
    return response.data;
}

export async function fetchShowtimeSeats(showtimeId: number) {

    const response = await apiClient.get<ShowtimeSeatsResponse>(`/showtimes/${showtimeId}/seats`);
    return response.data;
}
