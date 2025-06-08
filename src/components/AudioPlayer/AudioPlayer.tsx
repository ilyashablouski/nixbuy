import React, { useState, useEffect, useRef, useCallback } from "react";

import styles from './AudioPlayed.module.scss';
import { getTimeFromSeconds } from "@/utils/dates";

import PauseIcon from '@/assets/icons/PauseIcon.svg';
import PlayIcon from '@/assets/icons/PlayIcon.svg';

interface IProps {
  audioSrc: string,
  recordingTime: number,
}

export const AudioPlayer = ({ audioSrc, recordingTime }: IProps) => {
  const [trackProgress, setTrackProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const audio = new Audio(audioSrc);
  const audioRef = useRef(audio);
  const intervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { duration } = audioRef.current;
  const [voiceMessageTime, setVoiceMessageTime] = useState(() => getTimeFromSeconds(recordingTime));

  const currentPercentage = duration
    ? `${(trackProgress / duration) * 100}%`
    : "0%";
  const trackStyling = `
    -webkit-gradient(linear, 0% 0%, 100% 0%, color-stop(${currentPercentage}, #fff), color-stop(${currentPercentage}, #777))
  `;

  const startTimer = useCallback(() => {
    clearTimer()

    intervalRef.current = setInterval(() => {
      const currentTime = audioRef.current.currentTime;
      const diffTime = duration - currentTime;
      setTrackProgress(currentTime);
      setVoiceMessageTime(() => getTimeFromSeconds(diffTime))
    }, 1000);
  }, [duration]);

  const clearTimer = () => {
    clearInterval(intervalRef.current as ReturnType<typeof setTimeout>);
  }

  const onScrub = (value: any) => {
    clearTimer();
    audioRef.current.currentTime = value;
    setTrackProgress(audioRef.current.currentTime);
  };

  const onScrubEnd = () => {
    if (!isPlaying) {
      setIsPlaying(true);
    }
    startTimer();
    audioRef.current.play();
  };

  useEffect(() => {
    if (isPlaying) {
      audioRef.current.play();
      startTimer();
    } else {
      audioRef.current.pause();
      clearTimer();
    }
  }, [isPlaying, startTimer]);

  const renderControls = () => {
    if (isPlaying && !audioRef.current.ended) {
      return (
        <button className={styles.playerButton} onClick={() => setIsPlaying(false)}>
          <PauseIcon />
        </button>
      )
    }
    return (
      <button className={styles.playerButton} onClick={() => setIsPlaying(true)}>
        <PlayIcon />
      </button>
    )
  }

  useEffect(() => {
    return () => {
      audioRef.current.pause();
      clearTimer();
    };
  }, []);

  return (
    <div className={styles.audioPlayer}>
      <div className={styles.trackInfo}>
        {renderControls()}
        {voiceMessageTime}
        <input
          type="range"
          value={trackProgress}
          step="1"
          min="0"
          max={duration || recordingTime}
          className={styles.progress}
          onChange={(e) => onScrub(e.target.value)}
          onMouseUp={onScrubEnd}
          onKeyUp={onScrubEnd}
          style={{ background: trackStyling }}
        />
      </div>
    </div>
  );
};
