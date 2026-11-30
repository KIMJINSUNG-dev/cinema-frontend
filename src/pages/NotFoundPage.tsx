/***
 * 존재하지 않는 경로 입력 시 출력되는 페이지 컴포넌트
 *
 * 작성이력
 * -2026-11-20: 파일 생성 및 작성
 * -2026-11-30: 최소 디자인 적용(F-09) — 가운데 정렬, 홈 링크 버튼 모양
 * -2026-11-30: 공통 간격(common.page) 적용
 ***/
import { Link } from 'react-router';
import common from '../styles/common.module.css';
import styles from './NotFoundPage.module.css';

function NotFoundPage() {

    return (
        <div className={`${common.page} ${styles.container}`}>
            <p>페이지를 찾을 수 없습니다.</p>
            <Link to='/' className={common.button}>홈으로 이동</Link>
        </div>
    );
}

export default NotFoundPage;