/***
 * 내 회원정보 페이지 컴포넌트
 *
 * 작성이력
 * -2026-11-20: 파일 생성 및 작성
 * -2026-11-30: 최소 디자인 적용(F-09) — 카드 안 제목 · 정보 목록
 ***/
import { useAuth } from '../auth/useAuth';
import common from '../styles/common.module.css';
import styles from './MyPage.module.css';

function MyPage() {

    const auth = useAuth();

    return (
        <section className={common.page}>
            <div className={common.card}>
                <h1 className={common.pageTitle}>내 정보</h1>
                <ul className={styles.infoList}>
                    <li><span className={common.muted}>이메일:</span> {auth.user?.email}</li>
                    <li><span className={common.muted}>닉네임:</span> {auth.user?.nickname}</li>
                    <li><span className={common.muted}>역할:</span> {auth.user?.role}</li>
                </ul>
            </div>
        </section>
    );
}

export default MyPage;