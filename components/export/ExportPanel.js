"use client";

import { RiDownloadLine } from "react-icons/ri";
import RadioGroup from "../ui/RadioGroup";
import Button from "../ui/Button";
import styles from "./ExportPanel.module.scss";

const FORMAT_OPTIONS = [
  { value: "mp4", label: "MP4", description: "Best compatibility" },
  { value: "webm", label: "WebM", description: "Smaller file size" },
];

export default function ExportPanel({
  format,
  onFormatChange,
  onExport,
  exporting = false,
  disabled = false,
}) {
  return (
    <div className={styles.panel}>
      <h3 className={styles.title}>Export Settings</h3>

      <RadioGroup
        label="Format"
        name="exportFormat"
        options={FORMAT_OPTIONS}
        value={format}
        onChange={onFormatChange}
      />

      <Button
        size="lg"
        fullWidth
        icon={<RiDownloadLine />}
        onClick={onExport}
        loading={exporting}
        disabled={disabled || exporting}
      >
        {exporting ? "Rendering..." : "Export Video"}
      </Button>
    </div>
  );
}
