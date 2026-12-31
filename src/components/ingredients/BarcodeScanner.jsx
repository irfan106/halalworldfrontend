import React, { useEffect, useRef, useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import { createBarcodeReader } from "../../lib/barcodeReader";
import { expandShortCode, isBarcode } from "../../lib/products";

const LOOK_EVERY = 180;

const CAMERA_PROBLEMS = {
  NotAllowedError: "The camera is blocked. Allow it in your browser's settings, or type the number.",
  NotFoundError: "This device has no camera. Type the number under the barcode.",
  NotReadableError: "Another app is using the camera. Close it and try again, or type the number.",
};

// The camera window. Only the number leaves it: pictures stay on the device.
const BarcodeScanner = ({ onFound, onClose }) => {
  const dialog = useRef(null);
  const video = useRef(null);
  const found = useRef(onFound);
  const [problem, setProblem] = useState("");
  const [isReady, setIsReady] = useState(false);
  const [typed, setTyped] = useState("");
  const [typedProblem, setTypedProblem] = useState("");
  found.current = onFound;

  useEffect(() => {
    let stream;
    let timer;
    let isOpen = true;
    const element = video.current;
    dialog.current.showModal();

    const start = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setProblem("This browser can't open the camera. Type the number under the barcode.");
        return;
      }
      // The reader can download while the visitor answers the camera question.
      const reading = createBarcodeReader();
      reading.catch(() => {});
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        if (!isOpen) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        element.srcObject = stream;
        await element.play();
      } catch (error) {
        if (isOpen) setProblem(CAMERA_PROBLEMS[error.name] || "The camera didn't start. Type the number instead.");
        return;
      }
      let reader;
      try {
        reader = await reading;
      } catch {
        if (isOpen) setProblem("The barcode reader didn't load. Check your connection, or type the number.");
        return;
      }
      if (!isOpen) return;
      setIsReady(true);
      const look = async () => {
        const codes = await reader.detect(element).catch(() => []);
        if (!isOpen) return;
        const code = codes
          .map(({ rawValue, format }) => (format === "upc_e" ? expandShortCode(rawValue) : rawValue))
          .find(isBarcode);
        if (code) found.current(code);
        else timer = setTimeout(look, LOOK_EVERY);
      };
      look();
    };
    start();

    return () => {
      isOpen = false;
      clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const submit = (event) => {
    event.preventDefault();
    const code = typed.replace(/\D/g, "");
    if (isBarcode(code)) onFound(code);
    else setTypedProblem("That number doesn't look right. Check every digit under the barcode.");
  };

  return (
    <dialog ref={dialog} className="scanner" aria-labelledby="scanner-title" onClose={onClose}>
      <div className="scanner__top">
        <h2 id="scanner-title">Scan the barcode</h2>
        <button type="button" className="menu-button" aria-label="Close" onClick={onClose}>
          <CloseIcon />
        </button>
      </div>
      <div className="scanner__view">
        <video ref={video} muted playsInline aria-label="Camera" hidden={Boolean(problem)} />
        {problem ? <p role="alert">{problem}</p> : <span className="scanner__frame" aria-hidden="true" />}
      </div>
      {!problem && (
        <p className="scanner__hint" role="status">
          {isReady ? "Hold the barcode inside the frame." : "Starting the camera…"}
        </p>
      )}
      <form onSubmit={submit} noValidate>
        <label htmlFor="barcode-number">Or type the number under it</label>
        <div className="scanner__number">
          <input
            id="barcode-number"
            inputMode="numeric"
            autoComplete="off"
            maxLength="20"
            value={typed}
            aria-describedby={typedProblem ? "barcode-problem" : undefined}
            aria-invalid={Boolean(typedProblem)}
            onChange={(event) => {
              setTyped(event.target.value);
              setTypedProblem("");
            }}
          />
          <button type="submit" className="button button--primary">
            <SearchIcon aria-hidden="true" />
            Look up
          </button>
        </div>
        {typedProblem && <p id="barcode-problem" className="scanner__problem" role="alert">{typedProblem}</p>}
      </form>
    </dialog>
  );
};

export default BarcodeScanner;
