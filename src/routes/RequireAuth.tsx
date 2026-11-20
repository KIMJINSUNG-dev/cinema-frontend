/***
 * 로그인 상태를 확인하여 하위 컨텐츠 출력 여부를 결정하는 컴포넌트
 * 
 * 작성이력
 * -2026-11-20: 파일 생성 및 작성
 ***/
import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../auth/useAuth';

function RequireAuth() {

    const auth = useAuth();
    const location = useLocation();
    
    switch (auth.status) {

        case 'CHECKING':
            return <p>로그인 상태 확인 중...</p>;

        case 'GUEST':
            return <Navigate to='/login' replace state={{ from: location.pathname }} />;

        case 'AUTHENTICATED':
            return <Outlet />;

        default: {

            const unreachable: never = auth.status;
            return unreachable;
        }
    }
}

export default RequireAuth;