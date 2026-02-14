"use client";

import { RiRecordCircleLine, RiStopCircleLine, RiPauseLine, RiPlayLine } from "react-icons/ri";
import Button from "../ui/Button";
import RecordingTimer from "./RecordingTimer";
import styles from "./RecordControls.module.scss";

export default function RecordControls({
  isRecording,
  isPaused,
  onStart,
  onStop,
  onPause,
  onResume,
}) {
  return (
    <div className={styles.controls}>
      <RecordingTimer isRecording={isRecording} isPaused={isPaused} />

      <div className={styles.buttons}>
        {!isRecording && (
          <Button
            variant="primary"
            size="lg"
            icon={<RiRecordCircleLine />}
            onClick={onStart}
            className={styles.recordBtn}
          >
            Start Recording
          </Button>
        )}

        {isRecording && !isPaused && (
          <Button
            variant="secondary"
            size="lg"
            icon={<RiPauseLine />}
            onClick={onPause}
          >
            Pause
          </Button>
        )}

        {isRecording && isPaused && (
          <Button
            variant="secondary"
            size="lg"
            icon={<RiPlayLine />}
            onClick={onResume}
          >
            Resume
          </Button>
        )}

        {isRecording && (
          <Button
            variant="danger"
            size="lg"
            icon={<RiStopCircleLine />}
            onClick={onStop}
          >
            Stop Recording
          </Button>
        )}
      </div>
    </div>
  );
}
