import React, { useRef } from "react";
import CloseIcon from "@mui/icons-material/Close";
import FullScreenIcon from "@mui/icons-material/Fullscreen";
import StopIcon from "@mui/icons-material/StopCircleOutlined";
import SoundIcon from "@mui/icons-material/VolumeUpOutlined";
import { useSpeech } from "../../lib/speech";
import "./question.css";

const LANGUAGES = { ja: "Japanese", ko: "Korean" };

export const Sentence = ({ children }) =>
  children.split("|").map((part, index) => (
    <React.Fragment key={part}>
      {index > 0 && <wbr />}
      {part}
    </React.Fragment>
  ));

const SpeakButton = ({ phrase, meaning, speech: { status, speak, stop } }) => {
  const isSpeaking = status === "speaking";
  return (
    <button
      type="button"
      className="button"
      aria-label={isSpeaking ? "Stop" : `Play aloud: ${meaning}`}
      onClick={() => (isSpeaking ? stop() : speak(phrase))}
    >
      {isSpeaking ? <StopIcon aria-hidden="true" /> : <SoundIcon aria-hidden="true" />}
      {isSpeaking ? "Stop" : "Play aloud"}
    </button>
  );
};

const NoVoice = ({ speech, lang }) => (
  <p className="question__no-voice" role="status">
    {speech.status === "missing" && `This device can't speak ${LANGUAGES[lang]}. Show the screen instead.`}
  </p>
);

// A question to play aloud or show full screen, with answers the staff can point at.
const Question = ({ question: { phrase, meaning, why, answers }, lang, isMain }) => {
  const dialog = useRef(null);
  const speech = useSpeech(lang);
  return (
    <li className={isMain ? "question question--main" : "question"}>
      <div className="question__bubble">
        <strong lang={lang}><Sentence>{phrase}</Sentence></strong>
        <span>{meaning}</span>
        {why && <small>{why}</small>}
      </div>
      <div className="question__actions">
        <button
          type="button"
          className="button button--primary"
          aria-label={`Full screen: ${meaning}`}
          onClick={() => dialog.current.showModal()}
        >
          <FullScreenIcon aria-hidden="true" />
          Full screen
        </button>
        <SpeakButton phrase={phrase} meaning={meaning} speech={speech} />
      </div>
      <NoVoice speech={speech} lang={lang} />
      <dialog ref={dialog} className="question-card" aria-label={meaning}>
        <div className="question-card__top">
          <SpeakButton phrase={phrase} meaning={meaning} speech={speech} />
          <button type="button" className="button" onClick={() => dialog.current.close()}>
            <CloseIcon aria-hidden="true" />
            Close
          </button>
        </div>
        <NoVoice speech={speech} lang={lang} />
        <p className={isMain ? "question-card__phrase question-card__phrase--long" : "question-card__phrase"} lang={lang}>
          <Sentence>{phrase}</Sentence>
        </p>
        <p>{meaning}</p>
        <ul>
          {answers.map(([answer, english, tone]) => (
            <li key={answer} className={`is-${tone}`}>
              <strong lang={lang}><Sentence>{answer}</Sentence></strong>
              <span>{english}</span>
            </li>
          ))}
        </ul>
      </dialog>
    </li>
  );
};

export default Question;
