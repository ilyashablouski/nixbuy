import React from 'react';

interface StatusIndicatorIconProps {
    online?: boolean;
    className?: string;
}

const StatusIcon = ({ online, className }: StatusIndicatorIconProps) => {
    return (
        <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
        >
            <rect
                x="1"
                y="1"
                width="12"
                height="12"
                rx="6"
                fill={online ? '#B1DE74' : '#777777'}
            />
            <rect
                x="1"
                y="1"
                width="12"
                height="12"
                rx="6"
                stroke="#01072B"
                strokeWidth="2"
            />
        </svg>
    );
};

export default StatusIcon;