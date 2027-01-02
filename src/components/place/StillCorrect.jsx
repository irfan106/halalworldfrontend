import React, { useState } from "react";
import { Link } from "react-router-dom";
import RightIcon from "@mui/icons-material/CheckCircleOutlined";
import ClosedIcon from "@mui/icons-material/EventBusyOutlined";
import MovedIcon from "@mui/icons-material/MoveDownOutlined";
import NotHalalIcon from "@mui/icons-material/DoNotDisturbOnOutlined";
import ReportIcon from "@mui/icons-material/FlagOutlined";
import { describeProblem, sendAnswer, useAnswer } from "../../lib/listingReports";
import { describeChecked } from "../../lib/updates";
import "./still-correct.css";
import { t } from "../../lib/i18n";

const ANSWERS = [
  { key: "right", label: t("Yes, still correct"), Icon: RightIcon },
  { key: "closed", label: t("It has closed"), Icon: ClosedIcon },
  { key: "moved", label: t("It has moved"), Icon: MovedIcon },
  { key: "not-halal", label: t("No longer halal"), Icon: NotHalalIcon, only: "restaurants" },
];

const THANKS = {
  right: t("Thank you. The next traveller will see that you confirmed it today."),
  closed: t("Thank you. We'll check whether it has closed, then update this page."),
  moved: t("Thank you. If you know the new address, tell us and we'll update it sooner."),
  "not-halal": t("Thank you. We'll check this before anything else. If you can, tell us what changed."),
};

// One tap each. Nothing on the page changes until someone here has looked at it,
// except the date a visitor last confirmed it.
const StillCorrect = ({ place, reportUrl, Heading = "h2" }) => {
  const answer = useAnswer(place.id);
  const [status, setStatus] = useState({ sending: "", problem: "" });
  const checked = describeChecked(place);

  const choose = async (key) => {
    setStatus({ sending: key, problem: "" });
    try {
      await sendAnswer(place, key);
      setStatus({ sending: "", problem: "" });
    } catch (error) {
      setStatus({ sending: "", problem: describeProblem(error) });
    }
  };

  return (
    <section className="still-correct" aria-labelledby="still-correct-title">
      <Heading id="still-correct-title">{t("Is this still correct?")}</Heading>
      <p className={checked.isRecent ? "still-correct__date still-correct__date--recent" : "still-correct__date"}>{checked.text}</p>
      {!answer && (
        <div className="still-correct__answers">
          {ANSWERS.filter(({ only }) => !only || only === place.type).map(({ key, label, Icon }) => (
            <button
              key={key}
              type="button"
              className={key === "right" ? "button button--primary" : "button"}
              disabled={Boolean(status.sending)}
              onClick={() => choose(key)}
            >
              <Icon aria-hidden="true" />
              {status.sending === key ? t("Sending…") : label}
            </button>
          ))}
        </div>
      )}
      <p className="still-correct__reply" role="status">
        {status.problem || (answer && THANKS[answer])}
      </p>
      <Link className="icon-link" to={reportUrl}>
        <ReportIcon aria-hidden="true" />
        {answer && answer !== "right" ? t("Tell us more") : t("Something else is wrong")}
      </Link>
    </section>
  );
};

export default StillCorrect;
