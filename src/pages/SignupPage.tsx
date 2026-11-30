/***
 * 회원가입 페이지 컴포넌트
 *
 * 작성이력
 * -2026-11-23: 파일 생성 및 작성
 * -2026-11-30: 최소 디자인 적용(F-09) — 가운데 카드, field · input
***/
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { signupRequest, type SignupParams } from '../api/members';
import { useNavigate } from 'react-router';
import { getErrorMessage } from '../api/errors';
import common from '../styles/common.module.css';
import styles from './SignupPage.module.css';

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

        <section className={common.page}>
            <div className={`${common.card} ${styles.authCard}`}>
                <h1 className={common.pageTitle}>회원가입</h1>
                <form className={styles.form} onSubmit={(e) => {

                    e.preventDefault();
                    if (password !== pwConfirm) {

                        signupMutation.reset();
                        setPwConfirmErrMsg('비밀번호가 일치하지 않습니다.');
                        return;
                    }
                    setPwConfirmErrMsg('');
                    signupMutation.mutate({email, password, nickname});
                }}>
                    <div className={common.field}>
                        <label htmlFor='email'>이메일</label>
                        <input
                            id='email'
                            value={email}
                            autoComplete='email'
                            onChange={(e) => setEmail(e.target.value)}
                            type='email'
                            className={common.input}
                        />
                    </div>
                    <div className={common.field}>
                        <label htmlFor='password'>비밀번호</label>
                        <input
                            id='password'
                            value={password}
                            autoComplete='new-password'
                            onChange={(e) => setPassword(e.target.value)}
                            type='password'
                            className={common.input}
                        />
                    </div>
                    <div className={common.field}>
                        <label htmlFor='pwConfirm'>비밀번호 확인</label>
                        <input
                            id='pwConfirm'
                            value={pwConfirm}
                            autoComplete='new-password'
                            onChange={(e) => setPwConfirm(e.target.value)}
                            type='password'
                            className={common.input}
                        />
                    </div>
                    <div className={common.field}>
                        <label htmlFor='nickname'>닉네임</label>
                        <input
                            id='nickname'
                            value={nickname}
                            autoComplete='nickname'
                            onChange={(e) => setNickname(e.target.value)}
                            type='text'
                            className={common.input}
                        />
                    </div>
                    <button
                        type='submit'
                        disabled={signupMutation.isPending}
                        className={`${common.button} ${common.buttonPrimary} ${styles.submit}`}
                    >
                        {signupMutation.isPending ? '회원가입 중...' : '회원가입'}
                    </button>
                    {errMsg && <p className={common.error}>{errMsg}</p>}
                </form>
            </div>
        </section>
    );
}

export default SignupPage;