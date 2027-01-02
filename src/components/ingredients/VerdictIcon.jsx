import React from "react";
import HalalIcon from "../../icons/CheckCircleOutline";
import DependsIcon from "../../icons/HelpOutline";
import DoubtfulIcon from "../../icons/ErrorOutline";
import UnratedIcon from "../../icons/RemoveCircleOutline";
import DifferIcon from "../../icons/Balance";
import HaramIcon from "../../icons/HighlightOff";

const ICONS = { halal: HalalIcon, haram: HaramIcon, doubtful: DoubtfulIcon, differ: DifferIcon, unrated: UnratedIcon };

const VerdictIcon = ({ status }) => {
  const Icon = ICONS[status] || DependsIcon;
  return <Icon aria-hidden="true" />;
};

export default VerdictIcon;
