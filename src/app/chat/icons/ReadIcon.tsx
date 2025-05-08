import React from 'react';

interface ReadIconProps {
    width?: number | string;
    height?: number | string;
    stroke?: string;
    className?: string;
}

const ReadIcon: React.FC<ReadIconProps> = ({
    width = 24,
    height = 24,
    stroke = '#B1DE74',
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
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M20 7.56299L11.429 16.563L11 16"
                stroke={stroke}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
};

export default ReadIcon;
