/***
 * 백엔드 API 호출 시 통과하는 공통 Axios 클라이언트
 * 
 * 작성이력
 * -2026-11-14: 파일 생성 및 작성
 * -2026-11-17: 헤더에 Access Token을 담는 Axios 인터셉터 추가
 ***/
import axios from 'axios';
import { getAccessToken } from '../auth/tokenStore';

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