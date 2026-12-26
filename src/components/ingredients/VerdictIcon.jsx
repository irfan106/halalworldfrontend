import React from "react";
import HalalIcon from "@mui/icons-material/CheckCircleOutline";
import DependsIcon from "@mui/icons-material/HelpOutline";
import DoubtfulIcon from "@mui/icons-material/ErrorOutline";
import HaramIcon from "@mui/icons-material/HighlightOff";

const ICONS = { halal: HalalIcon, haram: HaramIcon, doubtful: DoubtfulIcon };

const VerdictIcon = ({ status }) => {
  const Icon = ICONS[status] || DependsIcon;
  return <Icon aria-hidden="true" />;
};

export default VerdictIcon;
