/***
 * 로그인 상태를 확인하여 하위 컨텐츠 출력 여부를 결정하는 컴포넌트 2
 * CHECKING:      확인 중 안내 메시지 출력
 * GUEST:         하위 컨텐츠 출력
 * AUTHENTICATED: 원래 화면으로 이동(없으면 메인 페이지로)
 * 
 * 작성이력
 * -2026-11-23: 파일 생성 및 작성
 ***/
import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../auth/useAuth';

function getFrom(state: unknown): string {

    if (
        typeof state === 'object'
        && state !== null
        && 'from' in state
        && typeof state.from === 'string'
    ) {

        return state.from;
    }

    return '/';
}

function RequireGuest() {

    const auth = useAuth();
    const location = useLocation();
    
    switch (auth.status) {

        case 'CHECKING':
            return <p>로그인 상태 확인 중...</p>;

        case 'GUEST':
            return <Outlet />;
            
        case 'AUTHENTICATED':
            return <Navigate to={getFrom(location.state)} replace />;

        default: {

            const unreachable: never = auth.status;
            return unreachable;
        }
    }
}

export default RequireGuest;