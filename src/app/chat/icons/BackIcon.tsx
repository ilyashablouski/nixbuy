import React from 'react';

interface BackIconProps {
    onClick: () => void;
}

const BackIcon: React.FC<BackIconProps> = ({ onClick }) => {
    return (
        <button onClick={onClick}>
            <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M10 8L6 12M6 12L10 16M6 12L18 12"
                    stroke="white"
                    strokeOpacity="0.54"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </button>
    );
};

export default BackIcon;
