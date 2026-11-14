/***
 * 프론트엔드에서 공통적으로 사용되는 백엔드 응답 데이터 형식을 정의하는 인터페이스
 * 
 * 작성이력
 * -2026-11-14: 파일 생성 및 작성
 ***/
export interface PageResponse<T> {

    content: T[];
    page: {

        size:          number;
        number:        number;
        totalElements: number;
        totalPages:    number;
    };
}