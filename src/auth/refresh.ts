/***
 * Access Token 재발급을 담당하는 파일
 * 
 * 작성이력
 * -2026-11-18: 파일 생성 및 작성
 ***/
import { reissue } from '../api/auths';
import { setAccessToken } from './tokenStore';

let pending: Promise<string> | null = null;

export function refreshAccessToken(): Promise<string> {

    if (pending === null) {

        pending = (async () => {

            try {

                const token = await reissue();
                setAccessToken(token);
                return token;
            } finally {

                pending = null;
            }
        })();
    }
    return pending;
}