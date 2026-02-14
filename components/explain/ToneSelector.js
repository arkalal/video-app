"use client";

import { RiSunLine, RiShieldLine, RiFlashlightLine } from "react-icons/ri";
import RadioGroup from "../ui/RadioGroup";

const TONE_OPTIONS = [
  {
    value: "calm",
    label: "Calm",
    description: "Relaxed, easy-going",
    icon: <RiSunLine />,
  },
  {
    value: "confident",
    label: "Confident",
    description: "Professional, assured",
    icon: <RiShieldLine />,
  },
  {
    value: "energetic",
    label: "Energetic",
    description: "Exciting, dynamic",
    icon: <RiFlashlightLine />,
  },
];

export default function ToneSelector({ value, onChange }) {
  return (
    <RadioGroup
      label="Tone"
      name="tone"
      options={TONE_OPTIONS}
      value={value}
      onChange={onChange}
    />
  );
}
