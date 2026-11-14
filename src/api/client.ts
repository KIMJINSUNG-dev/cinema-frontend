/***
 * 백엔드 API 호출 시 통과하는 공통 Axios 클라이언트
 * 
 * 작성이력
 * -2026-11-14: 파일 생성 및 작성
 ***/
import axios from 'axios';

export const apiClient = axios.create({
    
    baseURL: '/api',
});