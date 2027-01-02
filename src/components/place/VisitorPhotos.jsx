import React, { useRef, useState } from "react";
import AddPhotoIcon from "@mui/icons-material/AddAPhotoOutlined";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/SendOutlined";
import { describeProblem, PHOTO_KINDS, photoUrl, preparePhoto, sendPhoto } from "../../lib/listingReports";
import { monthText } from "../../lib/updates";
import "./still-correct.css";
import { t } from "../../lib/i18n";

const nameOf = (kind) => PHOTO_KINDS.find(([key]) => key === kind)?.[1] || t("Photo");

const Photo = ({ photo: { id, kind, on }, place }) => {
  const dialog = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const label = `${nameOf(kind)}, ${monthText(on)}`;
  return (
    <li>
      <button
        type="button"
        aria-label={t("Open photo: {label}", { label })}
        onClick={() => {
          setIsOpen(true);
          dialog.current.showModal();
        }}
      >
        <img src={photoUrl(id)} alt={`${nameOf(kind)} of ${place.name}`} loading="lazy" width="200" height="150" />
        <span>{label}</span>
      </button>
      <dialog ref={dialog} className="photo-view" aria-label={label} onClose={() => setIsOpen(false)}>
        <div>
          <p>{label}</p>
          <button type="button" className="button" onClick={() => dialog.current.close()}>
            <CloseIcon aria-hidden="true" />
            {t("Close")}
          </button>
        </div>
        {isOpen && <img src={photoUrl(id)} alt={`${nameOf(kind)} of ${place.name}`} />}
      </dialog>
    </li>
  );
};

const PhotoForm = ({ place, photo, onDone, onCancel }) => {
  const [kind, setKind] = useState("menu");
  const [status, setStatus] = useState({ isSending: false, problem: "" });

  const send = async () => {
    setStatus({ isSending: true, problem: "" });
    try {
      await sendPhoto(place, kind, photo);
      onDone();
    } catch (error) {
      setStatus({ isSending: false, problem: describeProblem(error) });
    }
  };

  return (
    <div className="photo-form">
      <img src={photo} alt={t("The one you chose")} />
      <div>
        <fieldset>
          <legend>{t("What does it show?")}</legend>
          <div className="pills">
            {PHOTO_KINDS.map(([key, label]) => (
              <button key={key} type="button" aria-pressed={kind === key} onClick={() => setKind(key)}>{label}</button>
            ))}
          </div>
        </fieldset>
        <p>{t("Only send a photo you took yourself, without anyone's face in it. We look at each one before it appears here.")}</p>
        <div className="photo-form__actions">
          <button type="button" className="button button--primary" disabled={status.isSending} onClick={send}>
            <SendIcon aria-hidden="true" />
            {status.isSending ? t("Sending…") : t("Send photo")}
          </button>
          <button type="button" className="button" disabled={status.isSending} onClick={onCancel}>{t("Cancel")}</button>
        </div>
        <p className="photo-form__problem" role="status">{status.problem}</p>
      </div>
    </div>
  );
};

// Menus and certificates photographed by visitors, each one approved first.
const VisitorPhotos = ({ place, Heading = "h2" }) => {
  const input = useRef(null);
  const [photo, setPhoto] = useState("");
  const [message, setMessage] = useState("");
  const photos = place.photos || [];

  const choose = async (event) => {
    const [file] = event.target.files;
    event.target.value = "";
    if (!file) return;
    setMessage("");
    try {
      setPhoto(await preparePhoto(file));
    } catch (error) {
      setMessage(describeProblem(error));
    }
  };

  return (
    <section className="visitor-photos">
      <Heading>{place.type === "restaurants" ? t("Menu and certificate photos") : t("Photos from visitors")}</Heading>
      {photos.length > 0 && (
        <ul className="visitor-photos__list">
          {photos.map((item) => <Photo key={item.id} photo={item} place={place} />)}
        </ul>
      )}
      {photo ? (
        <PhotoForm
          place={place}
          photo={photo}
          onDone={() => {
            setPhoto("");
            setMessage(t("Thank you. Your photo appears here once we've looked at it."));
          }}
          onCancel={() => setPhoto("")}
        />
      ) : (
        <>
          {photos.length === 0 && (
            <p>{place.type === "restaurants" ? t("None yet. A photo of the menu or certificate helps the next person decide.") : t("None yet. A photo of the entrance helps the next person find it.")}</p>
          )}
          <button type="button" className="button" onClick={() => input.current.click()}>
            <AddPhotoIcon aria-hidden="true" />
            {t("Add a photo")}
          </button>
        </>
      )}
      <input ref={input} type="file" accept="image/*" hidden onChange={choose} aria-label={t("Choose a photo")} />
      <p className="photo-form__problem" role="status">{message}</p>
    </section>
  );
};

export default VisitorPhotos;
