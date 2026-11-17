/***
 * 백엔드 Auth API 요청 및 응답 관리를 담당하는 파일
 * 
 * 작성이력
 * -2026-11-17: 파일 생성 및 작성
 ***/
import { apiClient } from './client';
import { getDeviceId } from '../auth/deviceId';

export interface LoginResponse {

    accessToken:  string;
    nickname:     string;
}

export type MemberRole = 'ADMIN' | 'MANAGER' | 'STAFF' | 'CUSTOMER';

export interface MyInfoResponse {

    id:            number;
    email:         string;
    nickname:      string;
    role:          MemberRole;
    emailVerified: boolean;
    isWithdrawn:   boolean;
}

export async function login(email: string, password: string) {

    const deviceId = getDeviceId();
    const response = await apiClient.post<LoginResponse>('/auths/login', { email, password, deviceId });
    return response.data;
}

export async function reissue() {

    const deviceId = getDeviceId();
    const response = await apiClient.post<string>('/auths/reissue', { deviceId });
    return response.data;
}

export async function logout() {

    const deviceId = getDeviceId();
    await apiClient.post<void>('/auths/logout', { deviceId });
}

export async function fetchMyInfo() {

    const response = await apiClient.get<MyInfoResponse>('/members/myinfo');
    return response.data;
}