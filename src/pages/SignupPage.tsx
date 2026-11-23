/***
 * 회원가입 페이지 컴포넌트
 * 
 * 작성이력
 * -2026-11-23: 파일 생성 및 작성
***/
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { signupRequest, type SignupParams } from '../api/members';
import { useNavigate } from 'react-router';
import { getErrorMessage } from '../api/errors';

function SignupPage(){

    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [pwConfirm, setPwConfirm] = useState('');
    const [pwConfirmErrMsg, setPwConfirmErrMsg] = useState('');
    const [nickname, setNickname] = useState('');
    
    const signupMutation = useMutation({
        
        mutationFn: (data: SignupParams) => signupRequest(data),
        
        onSuccess: () => {
            
            void navigate('/login', { replace: true, state: { signedUp: true } });
        }
    });
    
    const errMsg = pwConfirmErrMsg || (signupMutation.isError ? getErrorMessage(signupMutation.error) : '');

    return (

        <section>
            <form onSubmit={(e) => {

                e.preventDefault();
                if (password !== pwConfirm) {

                    signupMutation.reset();
                    setPwConfirmErrMsg('비밀번호가 일치하지 않습니다.');
                    return;
                }
                setPwConfirmErrMsg('');
                signupMutation.mutate({email, password, nickname});
            }}>
                <label htmlFor='email'>이메일</label>
                <input
                    id='email'
                    value={email} 
                    autoComplete='email'
                    onChange={(e) => setEmail(e.target.value)} 
                    type='email'
                />
                <label htmlFor='password'>비밀번호</label>
                <input 
                    id='password'
                    value={password} 
                    autoComplete='new-password'
                    onChange={(e) => setPassword(e.target.value)} 
                    type='password' 
                    />
                <label htmlFor='pwConfirm'>비밀번호 확인</label>
                <input 
                    id='pwConfirm'
                    value={pwConfirm} 
                    autoComplete='new-password'
                    onChange={(e) => setPwConfirm(e.target.value)} 
                    type='password' 
                />
                <label htmlFor='nickname'>닉네임</label>
                <input
                    id='nickname'
                    value={nickname} 
                    autoComplete='nickname'
                    onChange={(e) => setNickname(e.target.value)} 
                    type='text'
                />
                <button type='submit' disabled={signupMutation.isPending}>
                    {signupMutation.isPending ? '회원가입 중...' : '회원가입'}
                </button>
                {errMsg && <p>{errMsg}</p>}
            </form>
        </section>
    );
}

export default SignupPage;