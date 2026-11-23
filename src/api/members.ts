/***
 * 회원가입 요청 파일
 * 
 * 작성이력
 * -2026-11-23: 파일 생성 및 작성
 ***/
import { apiClient } from './client';
import type { MyInfoResponse } from './auths';

export interface SignupParams {

    email:    string;
    password: string;
    nickname: string;
}

export async function signupRequest(params: SignupParams) {

    const response = await apiClient.post<MyInfoResponse>('/members', params);
    return response.data;
}