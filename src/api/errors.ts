/***
 * 에러 처리를 담당하는 파일
 * 
 * 작성이력
 * -2026-11-19: 파일 생성 및 작성
 ***/
import axios from 'axios';

export function getErrorMessage(error: unknown) {

    if (
        axios.isAxiosError(error)
        && typeof error.response?.data === 'string'
        && error.response.data.trim() !== ''
    ) {

        return error.response.data;
    }

    return '요청에 실패했습니다.';
}