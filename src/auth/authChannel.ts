/***
 * 탭 간 인증(로그인) 정보 통신을 담당하는 파일
 * 
 * 작성이력
 * -2026-11-18: 파일 생성 및 작성
***/
export type AuthMessage = 'LOGIN' | 'LOGOUT';

const channel = new BroadcastChannel('cinema.auth');

export function broadcastAuth(message: AuthMessage) {

    channel.postMessage(message);
}

export function onAuthMessage(handler: (message: AuthMessage) => void) {

    const listener = (event: MessageEvent<AuthMessage>) => handler(event.data);
    channel.addEventListener('message', listener);
    return () => channel.removeEventListener('message', listener);
}