/***
 * 내 회원정보 페이지 컴포넌트
 * 
 * 작성이력
 * -2026-11-20: 파일 생성 및 작성
 ***/
import { useAuth } from '../auth/useAuth';

function MyPage() {
    
    const auth = useAuth();
    
    return (
        <div>
            <p>이메일: {auth.user?.email}</p>
            <p>닉네임: {auth.user?.nickname}</p>
            <p>역할: {auth.user?.role}</p>
        </div>
    );
}

export default MyPage;