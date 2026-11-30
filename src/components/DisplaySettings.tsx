/***
 * 디스플레이 설정 변경 컴포넌트
 * 
 * 작성이력
 * -2026-11-28: 파일 생성 및 작성
 * -2026-11-30: 스타일 적용을 위한 className 추가
 ***/
import { useEffect, useState } from 'react';
import common from '../styles/common.module.css';
import styles from './DisplaySettings.module.css';

type Theme = 'dark' | 'light';
type FontScale = 'normal' | 'large' | 'xlarge';

const FONT_SCALE_OPTIONS: { value: FontScale; label: string; ariaLabel: string }[] = [
    { value: 'normal', label: '가', ariaLabel: '글자 보통' },
    { value: 'large', label: '가+', ariaLabel: '글자 크게' },
    { value: 'xlarge', label: '가++', ariaLabel: '글자 아주 크게' },
];

function DisplaySettings() {

    const [theme, setTheme] = useState<Theme>(() =>
        
        document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
    );

    const [fontScale, setFontScale] = useState<FontScale>(() => 

        document.documentElement.dataset.fontScale === 'large' ? 'large'
            : document.documentElement.dataset.fontScale === 'xlarge' ? 'xlarge' : 'normal'
    );

    useEffect(() => {

        document.documentElement.dataset.theme = theme;
    }, [theme]);
    
    useEffect(() => {
        
        document.documentElement.dataset.fontScale = fontScale;
    }, [fontScale]);

    return (

        <div className={styles.settings}>
            <button
                type='button'
                className={`${common.button} ${styles.small}`}
                onClick={() => {
                
                    const next = theme === 'dark'? 'light' : 'dark';
                    try {

                        localStorage.setItem('cinema.theme', next);
                    } catch {

                        // localStorage 사용에 실패한 경우 이번 방문에만 적용
                    }
                    setTheme(next);
                }}
            >
                {theme === 'dark' ? '라이트모드' : '다크모드'}
            </button>
            <div className={styles.group}>
                {FONT_SCALE_OPTIONS.map((option) => (

                    <button
                        key={option.value}
                        type='button'
                        className={`${common.button} ${styles.small}`}
                        onClick={() => {

                            try {
                                
                                localStorage.setItem('cinema.fontScale', option.value);
                            } catch {
                                
                                // localStorage 사용에 실패한 경우 이번 방문에만 적용
                            }
                            setFontScale(option.value);
                        }}
                        aria-label={option.ariaLabel}
                        aria-pressed={fontScale === option.value}
                    >
                        {option.label}
                    </button>
                ))}
            </div>
        </div>
    );
}
export default DisplaySettings;