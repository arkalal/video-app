"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { RiComputerLine } from "react-icons/ri";
import RecordControls from "./RecordControls";
import { useToast } from "../ui/Toast";
import styles from "./ScreenRecorder.module.scss";

const CHUNK_INTERVAL_MS = 5000;

export default function ScreenRecorder({ projectId }) {
  const router = useRouter();
  const toast = useToast();

  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);

  const mediaStreamRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const chunkIndexRef = useRef(0);
  const eventsRef = useRef([]);
  const startTimeRef = useRef(0);
  const resolutionRef = useRef({ width: 1920, height: 1080 });

  const recordEvent = useCallback((type, data) => {
    const t = Date.now() - startTimeRef.current;
    eventsRef.current.push({ type, ...data, t });
  }, []);

  const lastMoveRef = useRef(0);

  const handleMouseMove = useCallback(
    (e) => {
      const now = Date.now();
      if (now - lastMoveRef.current < 50) return;
      lastMoveRef.current = now;
      recordEvent("move", { x: e.clientX, y: e.clientY });
    },
    [recordEvent],
  );

  const handleClick = useCallback(
    (e) => {
      recordEvent("click", { x: e.clientX, y: e.clientY, button: "left" });
    },
    [recordEvent],
  );

  const handleScroll = useCallback(
    (e) => {
      recordEvent("scroll", { deltaX: e.deltaX, deltaY: e.deltaY });
    },
    [recordEvent],
  );

  const handleKeyDown = useCallback(
    (e) => {
      recordEvent("key", { key: e.key });
    },
    [recordEvent],
  );

  function attachEventListeners() {
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("click", handleClick);
    window.addEventListener("wheel", handleScroll);
    window.addEventListener("keydown", handleKeyDown);
  }

  function detachEventListeners() {
    window.removeEventListener("mousemove", handleMouseMove);
    window.removeEventListener("click", handleClick);
    window.removeEventListener("wheel", handleScroll);
    window.removeEventListener("keydown", handleKeyDown);
  }

  async function uploadChunk(blob, index, isLast) {
    const formData = new FormData();
    formData.append("projectId", projectId);
    formData.append("chunk", blob, `chunk_${index}.webm`);
    formData.append("chunkIndex", index.toString());
    formData.append("isLastChunk", isLast.toString());

    try {
      await fetch("/api/recording/upload", {
        method: "POST",
        body: formData,
      });
    } catch (err) {
      console.error(`Failed to upload chunk ${index}:`, err);
    }
  }

  async function handleStart() {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          cursor: "never",
          frameRate: 30,
        },
        audio: false,
      });

      mediaStreamRef.current = stream;

      const videoTrack = stream.getVideoTracks()[0];
      const settings = videoTrack.getSettings();
      resolutionRef.current = {
        width: settings.width || 1920,
        height: settings.height || 1080,
      };

      const recorder = new MediaRecorder(stream, {
        mimeType: "video/webm;codecs=vp9",
      });

      mediaRecorderRef.current = recorder;
      chunksRef.current = [];
      chunkIndexRef.current = 0;
      eventsRef.current = [];
      startTimeRef.current = Date.now();

      recorder.ondataavailable = async (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
          const idx = chunkIndexRef.current;
          chunkIndexRef.current += 1;
          await uploadChunk(e.data, idx, false);
        }
      };

      recorder.onstop = async () => {
        detachEventListeners();

        const fullBlob = new Blob(chunksRef.current, { type: "video/webm" });
        const url = URL.createObjectURL(fullBlob);
        setPreviewUrl(url);

        if (chunksRef.current.length > 0) {
          const finalFormData = new FormData();
          finalFormData.append("projectId", projectId);
          finalFormData.append("chunk", fullBlob, "final.webm");
          finalFormData.append("chunkIndex", "0");
          finalFormData.append("isLastChunk", "true");
          finalFormData.append("isFinalBlob", "true");

          try {
            await fetch("/api/recording/upload", {
              method: "POST",
              body: finalFormData,
            });
          } catch (err) {
            console.error("Failed to upload final recording:", err);
          }
        }
      };

      stream.getVideoTracks()[0].onended = () => {
        handleStop();
      };

      recorder.start(CHUNK_INTERVAL_MS);
      attachEventListeners();
      setIsRecording(true);
      setIsPaused(false);
      toast.success("Recording started");
    } catch (err) {
      console.error("Failed to start recording:", err);
      if (err.name !== "NotAllowedError") {
        toast.error("Failed to start screen recording");
      }
    }
  }

  function handlePause() {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === "recording"
    ) {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      toast.info("Recording paused");
    }
  }

  function handleResume() {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === "paused"
    ) {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      toast.info("Recording resumed");
    }
  }

  function handleStop() {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
    }
    setIsRecording(false);
    setIsPaused(false);
    toast.success("Recording stopped");
  }

  async function handleSaveAndContinue() {
    setIsUploading(true);
    try {
      const duration =
        eventsRef.current.length > 0
          ? eventsRef.current[eventsRef.current.length - 1].t
          : 0;

      await fetch("/api/recording/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          events: eventsRef.current,
          resolution: resolutionRef.current,
          duration,
        }),
      });

      toast.success("Recording saved!");
      router.push(`/project/${projectId}/explain`);
    } catch (err) {
      console.error("Failed to save events:", err);
      toast.error("Failed to save recording data");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className={styles.recorder}>
      <div className={styles.previewArea}>
        {!isRecording && !previewUrl && (
          <motion.div
            className={styles.placeholder}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <RiComputerLine className={styles.placeholderIcon} />
            <h3>Ready to Record</h3>
            <p>
              Click &ldquo;Start Recording&rdquo; to capture your screen, cursor
              movements, and clicks.
            </p>
          </motion.div>
        )}

        {isRecording && (
          <motion.div
            className={styles.recordingIndicator}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className={styles.recordingDot} />
            <span>Recording your screen...</span>
            <p className={styles.recordingHint}>
              Navigate your product naturally. We&apos;re capturing every cursor
              movement and click.
            </p>
          </motion.div>
        )}

        {previewUrl && !isRecording && (
          <motion.div
            className={styles.preview}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <video src={previewUrl} controls className={styles.previewVideo} />
            <div className={styles.previewInfo}>
              <span>
                Resolution: {resolutionRef.current.width}x
                {resolutionRef.current.height}
              </span>
              <span>Events captured: {eventsRef.current.length}</span>
            </div>
          </motion.div>
        )}
      </div>

      <RecordControls
        isRecording={isRecording}
        isPaused={isPaused}
        onStart={handleStart}
        onStop={handleStop}
        onPause={handlePause}
        onResume={handleResume}
      />

      {previewUrl && !isRecording && (
        <motion.div
          className={styles.actions}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <button
            className={styles.rerecordBtn}
            onClick={() => {
              setPreviewUrl(null);
              chunksRef.current = [];
              eventsRef.current = [];
            }}
          >
            Re-record
          </button>
          <button
            className={styles.continueBtn}
            onClick={handleSaveAndContinue}
            disabled={isUploading}
          >
            {isUploading ? "Saving..." : "Save & Continue →"}
          </button>
        </motion.div>
      )}
    </div>
  );
}
