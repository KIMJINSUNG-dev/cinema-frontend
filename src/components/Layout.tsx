/***
 * 상단 메뉴 컴포넌트
 * 
 * 작성이력
 * -2026-11-20: 파일 생성 및 작성
 * -2026-11-28: DisplaySettings 컴포넌트 추가
 * -2026-11-30: 로고 Link 컴포넌트 추가
 * -2026-11-30: 스타일 적용을 위한 className 추가 및 기존 Link(로고 제외)를 NavLink로 대체,
 *              navLink에 공통으로 적용되는 스타일을 위한 navLinkClass() 함수 추가
 * -2026-12-01: 닉네임 부분에 스타일 적용 및 title 추가
 ***/
import { Link, NavLink, Outlet } from 'react-router';
import { useAuth } from '../auth/useAuth';
import DisplaySettings from './DisplaySettings';
import common from '../styles/common.module.css';
import styles from './Layout.module.css';

function navLinkClass({ isActive }: { isActive: boolean }) {

    return `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`;
}

function Layout() {

    const auth = useAuth();

    return (

        <>
            <header className={styles.header}>
                <Link to='/' className={styles.logo}>
                    CINE<span className={styles.logoAccent}>MA</span>
                </Link>
                <nav className={styles.nav}>
                    <NavLink to='/' className={navLinkClass}>영화</NavLink>
                    {auth.status === 'GUEST' &&
                        <>
                            <NavLink to='/login' className={navLinkClass}>로그인</NavLink>
                            <NavLink to='/signup' className={navLinkClass}>회원가입</NavLink>
                        </>
                    }
                    {auth.status === 'AUTHENTICATED' &&
                        <>
                            <span className={`${common.muted} ${styles.nickname}`} title={auth.user?.nickname}>{auth.user?.nickname}</span>
                            <NavLink to='/me' className={navLinkClass}>내 정보</NavLink>
                            <button className={common.button} type='button' onClick={() => auth.logout()}>로그아웃</button>
                        </>
                    }
                    <DisplaySettings />
                </nav>
            </header>
            <main className={styles.main}>
                <Outlet />
            </main>
        </>
    );
}

export default Layout;