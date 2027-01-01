import { useEffect, useRef, useState } from "react";

export const toCircle = (degrees) => ((degrees % 360) + 360) % 360;

// The shortest way from one direction to another: below 0 is to the left.
export const turnTo = (from, to) => toCircle(to - from + 180) - 180;

// Which way the top of the screen points, clockwise from magnetic north, for a
// phone that lies flat. Null when the device only knows that it moved.
export const readHeading = (event, screenAngle = 0) => {
  // Safari on iPhone.
  if (event.webkitCompassHeading >= 0) return toCircle(event.webkitCompassHeading + screenAngle);
  if (event.absolute && typeof event.alpha === "number") return toCircle(360 - event.alpha + screenAngle);
  return null;
};

// Past this the phone is being held upright, where a compass can't be read.
const TOO_STEEP = 60;
// A phone answers at once. Without an answer there is no compass in it.
const WAIT = 3000;
// How much of each new reading counts, so the needle doesn't shake.
const WEIGHT = 0.2;

const screenAngle = () => window.screen.orientation?.angle ?? window.orientation ?? 0;

export const canHaveCompass = () =>
  typeof window.DeviceOrientationEvent !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

/**
 * The phone's compass: { status, heading, isSteep, isRough, start, stop }.
 * Status is idle, starting, on, denied or missing.
 */
export const useCompass = () => {
  const [status, setStatus] = useState("idle");
  const [reading, setReading] = useState({ heading: null, isSteep: false, isRough: false });
  const last = useRef(null);
  const isOn = status === "starting" || status === "on";

  useEffect(() => {
    if (!isOn) return undefined;
    last.current = null;
    const handle = (event) => {
      const measured = readHeading(event, screenAngle());
      if (measured === null) return;
      const heading = last.current === null ? measured : toCircle(last.current + turnTo(last.current, measured) * WEIGHT);
      last.current = heading;
      setReading({
        heading,
        isSteep: Math.abs(event.beta || 0) > TOO_STEEP,
        // iPhones say how many degrees they may be wrong, or -1 for no idea.
        isRough: event.webkitCompassAccuracy < 0 || event.webkitCompassAccuracy > 25,
      });
      setStatus("on");
    };
    const type = "ondeviceorientationabsolute" in window ? "deviceorientationabsolute" : "deviceorientation";
    window.addEventListener(type, handle);
    const timer = setTimeout(() => last.current === null && setStatus("missing"), WAIT);
    return () => {
      window.removeEventListener(type, handle);
      clearTimeout(timer);
    };
  }, [isOn]);

  // iPhones ask the visitor first, and only after a tap.
  const start = async () => {
    try {
      const answer = await window.DeviceOrientationEvent?.requestPermission?.();
      setStatus(answer === "denied" ? "denied" : "starting");
    } catch {
      setStatus("denied");
    }
  };
  const stop = () => {
    setStatus("idle");
    setReading({ heading: null, isSteep: false, isRough: false });
  };
  return { status, ...reading, start, stop };
};

// A compass points to magnetic north. That is 8° off in Tokyo and 15° the other
// way in Vancouver, so this is how much to add to get true north.
export const loadDeclination = async ({ lat, lng }, date = new Date()) => {
  const { default: geomagnetism } = await import("geomagnetism");
  return geomagnetism.model(date, { allowOutOfBoundsModel: true }).point([lat, lng]).decl;
};
