/***
 * 백엔드 Movie API 요청 및 응답 관리를 담당하는 파일
 * 
 * 작성이력
 * -2026-11-14: 파일 생성 및 작성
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