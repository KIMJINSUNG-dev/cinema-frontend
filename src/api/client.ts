/***
 * 백엔드 API 호출 시 통과하는 공통 Axios 클라이언트
 * 
 * 작성이력
 * -2026-11-14: 파일 생성 및 작성
 * -2026-11-17: 헤더에 Access Token을 담는 Axios 요청 인터셉터 추가
 * -2026-11-19: Access Token 재발급 시도 조건을 검증하는 Axios 응답 인터셉터 추가
 ***/
import axios, { type InternalAxiosRequestConfig } from 'axios';
import { getAccessToken } from '../auth/tokenStore';
import { refreshAccessToken } from '../auth/refresh';
import { notifyAuthFailure } from '../auth/authFailure';

type RetryableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

export const apiClient = axios.create({
    
    baseURL: '/api',
});

apiClient.interceptors.request.use((config) => {

    const token = getAccessToken();
    if (token !== null && token !== "") {

        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

apiClient.interceptors.response.use(
    
    (response) => response,
    async (error) => {
        
        if (!axios.isAxiosError(error) || error.response?.status !== 401 || !error.config) {
            
            throw error;
        }

        const original = error.config as RetryableConfig;

        if (original.url?.startsWith('/auths/') || original._retry === true) {

            throw error;
        }
        
        original._retry = true;
        
        try {
            
            await refreshAccessToken();
        } catch (refreshError) {
            
            if (axios.isAxiosError(refreshError) && refreshError.response?.status === 401) {
                
                notifyAuthFailure();
            }
            throw error;
        }
        return apiClient(original);
    },
);