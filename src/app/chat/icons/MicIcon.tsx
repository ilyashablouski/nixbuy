import { FC } from 'react';

const MicIcon: FC<{ className?: string }> = ({ className }) => (
    <svg
        className={className}
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path
            d="M15.163 6.9155C15.163 5.30531 13.8577 4 12.2475 4C10.6373 4 9.33203 5.30531 9.33203 6.9155V12.33C9.33203 13.9402 10.6373 15.2455 12.2475 15.2455C13.8577 15.2455 15.163 13.9402 15.163 12.33V6.9155Z"
            stroke="white"
            strokeOpacity="0.54"
            strokeWidth="1.66667"
            strokeLinejoin="round"
        />
        <path
            d="M6 11.9136C6 15.3639 8.79721 18.1611 12.2475 18.1611M12.2475 18.1611C15.6978 18.1611 18.495 15.3639 18.495 11.9136M12.2475 18.1611V20.6601"
            stroke="white"
            strokeOpacity="0.54"
            strokeWidth="1.66667"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);

export default MicIcon;