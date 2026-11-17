/***
 * Access Token 보관 및 관리, 로그인 이력 표시(localStorage 기반)를 담당하는 파일
 * 
 * 작성이력
 * -2026-11-17: 파일 생성 및 작성
 ***/
const hasLoginHistoryKey = 'cinema.hasLoginHistory';

let accessToken: string | null = null;

export function getAccessToken() {

    return accessToken;
}

export function setAccessToken(token: string) {

    accessToken = token;
}

export function clearAccessToken() {

    accessToken = null;
}

export function hasLoginHistory(): boolean {

    return localStorage.getItem(hasLoginHistoryKey) !== null;
}

export function markLoginHistory() {

    localStorage.setItem(hasLoginHistoryKey, 'hasLoginHistory');
}

export function clearLoginHistory() {

    localStorage.removeItem(hasLoginHistoryKey);
}