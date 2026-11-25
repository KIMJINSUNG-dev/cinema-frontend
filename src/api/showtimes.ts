/***
 * 백엔드 Showtime API 요청 및 응답 관리를 담당하는 파일
 *
 * 작성이력
 * -2026-11-25: 파일 생성 및 작성(상영 일정 조회용 fetchTimetable())
 ***/
import { apiClient } from './client';

export type ShowtimeStatus = 'ACTIVE' | 'DEACTIVATED';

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

export interface TimetableSearchParams {

    date:     string;
    movieId?: number;
}

export async function fetchTimetable(params: TimetableSearchParams) {

    const response = await apiClient.get<ShowtimeResponse[]>('/showtimes/timetable', { params });
    return response.data;
}
