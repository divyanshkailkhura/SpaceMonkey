import React from "react";
import { CONTROL_BUTTONS } from "../constants";
import type { StelEngine } from "../types";
import { StelButton } from "./stel-button";

interface ControlsBarProps {
  stel: StelEngine;
}

export const ControlsBar: React.FC<ControlsBarProps> = ({ stel }) => (
  <div
    className="sky-panel absolute inset-x-3 bottom-3 z-40 flex gap-0.5 p-1 sm:inset-x-auto sm:right-1/2 sm:bottom-6 sm:translate-x-1/2"
    role="toolbar"
    aria-label="Sky layer controls"
  >
    {CONTROL_BUTTONS.map((button) => (
      <StelButton
        key={button.label}
        label={button.label}
        img={button.img}
        attrs={button.attrs}
        obj={button.getModule(stel.core)}
      />
    ))}
  </div>
);
