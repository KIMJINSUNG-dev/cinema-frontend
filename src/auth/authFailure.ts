/***
 * 인증(로그인) 실패시 호출하는 함수 관리를 담당하는 파일
 * 
 * 작성이력
 * -2026-11-19: 파일 생성 및 작성
 ***/

let handler: (() => void) | null = null;

export function setAuthFailureHandler(newHandler: (() => void) | null) {

    handler = newHandler;
}

export function notifyAuthFailure() {

    handler?.();
}