/***
 * 날짜 계산을 담당하는 파일
 * toISOString()은 UTC 기준이라 한국 시각 00:00~08:59에는 전날 날짜가 나온다.
 * 그래서 이 파일의 함수들은 getFullYear() · getMonth() · getDate()처럼
 * 로컬(브라우저) 시간대를 기준으로 하는 Date 메서드만 사용한다.
 *
 * 작성이력
 * -2026-11-25: 파일 생성 및 작성(상영 일정 선택 화면의 날짜 탭 · 조회용)
 * -2026-11-28: 날짜 + 시각 표시용 formatDateTime() 추가(예약 결과 화면)
 * -2026-11-30: getDateTabLabel() 함수를 대체하는 getDateTabParts() 함수 추가 및
 *              기존 getDateTabLabel() 함수 제거
 ***/

const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'];

export function getLocalDateString(date: Date): string {

    const year  = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day   = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

export function addDays(dateString: string, days: number): string {

    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    date.setDate(date.getDate() + days);

    return getLocalDateString(date);
}

export function isValidDateString(value: string): boolean {

    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {

        return false;
    }

    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(year, month - 1, day);

    return (
        date.getFullYear() === year
        && date.getMonth() === month - 1
        && date.getDate() === day
    );
}

export function extractTime(dateTimeString: string): string {

    return dateTimeString.slice(11, 16);
}

export function formatDateTime(dateTimeString: string): string {

    return `${dateTimeString.slice(0, 10)} ${extractTime(dateTimeString)}`;
}

export function getDateTabParts(dateString: string, isToday: boolean): { day: string; date: string } {

    const [year, month, day] = dateString.split('-').map(Number);
    const dayName = DAY_NAMES[new Date(year, month - 1, day).getDay()];

    return { day: isToday ? '오늘' : dayName, date: `${month}/${day}`};
}