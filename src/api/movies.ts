/***
 * 백엔드 Movie API 요청 및 응답 관리를 담당하는 파일
 * 
 * 작성이력
 * -2026-11-14: 파일 생성 및 작성
 * -2026-11-24: MovieStatus, MovieRating 타입의 출력 방식 라벨 추가(MOVIE_STATUS_LABEL, MOVIE_RATING_LABEL)
 * -2026-11-25: 영화 단건 조회 메서드 fetchMovie() 추가
 ***/
import { apiClient } from './client';
import type { PageResponse } from './types';

export type MovieStatus   = 'UPCOMING' | 'SHOWING' | 'ENDED';
export type DisplayStatus = 'ACTIVE' | 'DEACTIVATED';
export type MovieRating   = 'ALL' | 'OVER_12' | 'OVER_15' | 'OVER_19' | 'RESTRICTED';

export interface MovieResponse {

    id:            number;
    name:          string;
    releaseDate:   string | null;
    movieStatus:   MovieStatus;
    displayStatus: DisplayStatus;
    movieRating:   MovieRating | null;
    genreNames:    string[];
    runningTime:   number | null;
}

export interface MovieSearchParams {

    keyword?:     string;
    genreId?:     number;
    movieStatus?: MovieStatus;
    page?:        number;
    size?:        number;
}

export async function fetchMovies(params: MovieSearchParams) {

    const response = await apiClient.get<PageResponse<MovieResponse>>('/movies', { params });
    return response.data;
}

export async function fetchMovie(id: number) {

    const response = await apiClient.get<MovieResponse>(`/movies/${id}`);
    return response.data;
}

export const MOVIE_STATUS_LABEL: Record<MovieStatus, string> = {

    UPCOMING: '상영예정',
    SHOWING: '상영중',
    ENDED: '상영종료',
}

export const MOVIE_RATING_LABEL: Record<MovieRating, string> = {

    ALL: '전체 관람가',
    OVER_12: '12세 이상',
    OVER_15: '15세 이상',
    OVER_19: '청소년 관람불가',
    RESTRICTED: '제한 상영가',
}