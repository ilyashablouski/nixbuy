import React from 'react';

const UserAvatarIcon: React.FC = () => {
    return (
        <svg
            width="44"
            height="44"
            viewBox="0 0 44 44"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <circle cx="22" cy="22" r="22" fill="#E0E0E0" /> {/* Фон круга */}
            <path
                d="M22 14C24.7614 14 27 16.2386 27 19C27 21.7614 24.7614 24 22 24C19.2386 24 17 21.7614 17 19C17 16.2386 19.2386 14 22 14Z"
                fill="#A0A0A0"
            />{' '}
            <path
                d="M14 30C14 26.6863 17.134 24 21 24H23C26.866 24 30 26.6863 30 30V32H14V30Z"
                fill="#A0A0A0"
            />{' '}
        </svg>
    );
};

export default UserAvatarIcon;
