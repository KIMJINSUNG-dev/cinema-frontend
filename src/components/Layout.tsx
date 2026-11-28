/***
 * 상단 메뉴 컴포넌트
 * 
 * 작성이력
 * -2026-11-20: 파일 생성 및 작성
 * -2026-11-28: DisplaySettings 컴포넌트 추가
 ***/
import { Link, Outlet } from 'react-router';
import { useAuth } from '../auth/useAuth';
import DisplaySettings from './DisplaySettings';

function Layout() {

    const auth = useAuth();

    return (

        <>
            <header>
                <nav>
                    <Link to='/'>영화</Link>
                    {auth.status === 'GUEST' &&
                        <>
                            <Link to='/login'>로그인</Link>
                            <Link to='/signup'>회원가입</Link>
                        </>
                    }
                    {auth.status === 'AUTHENTICATED' &&
                        <>
                            <span>{auth.user?.nickname}</span>
                            <Link to='/me'>내 정보</Link>
                            <button type='button' onClick={() => auth.logout()}>로그아웃</button>
                        </>
                    }
                    <DisplaySettings />
                </nav>
            </header>
            <main>
                <Outlet />
            </main>
        </>
    );
}

export default Layout;