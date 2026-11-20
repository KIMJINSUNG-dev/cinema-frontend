/***
 * 존재하지 않는 경로 입력 시 출력되는 페이지 컴포넌트
 * 
 * 작성이력
 * -2026-11-20: 파일 생성 및 작성
 ***/
import { Link } from 'react-router';

function NotFoundPage() {

    return (
        <>
            <p>페이지를 찾을 수 없습니다.</p>
            <Link to='/'>홈으로 이동</Link>
        </>
    );
}

export default NotFoundPage;