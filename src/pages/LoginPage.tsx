/***
 * 로그인 페이지 컴포넌트
 *
 * 작성이력
 * -2026-11-23: 파일 생성 및 작성
 * -2026-11-30: 최소 디자인 적용(F-09) — 가운데 카드, field · input, 가입 완료 안내는 notice
 ***/
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useAuth } from '../auth/useAuth';
import { Link, useLocation } from 'react-router';
import { getErrorMessage } from '../api/errors';
import common from '../styles/common.module.css';
import styles from './LoginPage.module.css';

function isSignedup(state: unknown): boolean {

    return typeof state === 'object' && state !== null && 'signedUp' in state && state.signedUp === true;
}

function LoginPage() {

    const auth = useAuth();
    const location = useLocation();
    
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    
    const loginMutation = useMutation({
        
        mutationFn: async (data: {email: string; password: string }) => {
            
            await auth.login(data.email, data.password);
        },
    });
    
    const signedUp = isSignedup(location.state);

    return (
        <section className={common.page}>
            <div className={`${common.card} ${styles.authCard}`}>
                <h1 className={common.pageTitle}>로그인</h1>
                {signedUp && <p className={common.notice}>회원가입이 완료되었습니다.</p>}
                <form className={styles.form} onSubmit={(e) => {

                    e.preventDefault();
                    loginMutation.mutate({ email, password });
                }}>
                    <div className={common.field}>
                        <label htmlFor='email'>이메일</label>
                        <input
                            id='email'
                            autoComplete='email'
                            value={email}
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
                            autoComplete='current-password'
                            onChange={(e) => setPassword(e.target.value)}
                            type='password'
                            className={common.input}
                        />
                    </div>
                    <button
                        type='submit'
                        disabled={loginMutation.isPending}
                        className={`${common.button} ${common.buttonPrimary} ${styles.submit}`}
                    >
                        {loginMutation.isPending ? '로그인 중...' : '로그인'}
                    </button>
                    {loginMutation.isError && <p className={common.error}>{getErrorMessage(loginMutation.error)}</p>}
                </form>
                <p className={`${common.muted} ${styles.signupLink}`}>계정이 없으신가요? <Link to='/signup'>회원가입</Link></p>
            </div>
        </section>
    );
}

export default LoginPage;