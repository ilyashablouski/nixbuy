import React from 'react';

interface UnReadIconProps {
    width?: number | string;
    height?: number | string;
    stroke?: string;
    strokeOpacity?: string | number;
    className?: string;
}

const UnReadIcon: React.FC<UnReadIconProps> = ({
    width = 24,
    height = 24,
    stroke = 'white',
    strokeOpacity = 0.54,
    className = '',
}) => {
    return (
        <svg
            width={width}
            height={height}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
            style={{ verticalAlign: 'middle' }}
        >
            <path
                d="M4 12.9L7.143 16.5L15 7.5"
                stroke={stroke}
                strokeOpacity={strokeOpacity}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M20 7.56299L11.429 16.563L11 16"
                stroke={stroke}
                strokeOpacity={strokeOpacity}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
};

export default UnReadIcon;
