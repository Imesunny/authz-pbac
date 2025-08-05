import {
  CropHealthIcon,
  IrrigationIcon,
  VideoCameraIcon,
} from "@/assets/images/dashbord/dashboardIcons";
import routePaths from "@/config/routePaths";
import { getTranslation } from "@/translation/i18n";
import { Link } from "react-router-dom";

const additionalCards = [
  {
    name: getTranslation("global.irrigation"),
    icon: IrrigationIcon,
    url: routePaths.irrigationControl,
    key: "irrigation",
  },
  {
    name: getTranslation("sidebar.cropHealth"),
    icon: CropHealthIcon,
    url: routePaths.cropHealth,
    key: "cropHealth",
  },
  {
    name: getTranslation("sidebar.cropMonitoring"),
    icon: VideoCameraIcon,
    url: routePaths.cropMonitoring,
    key: "cropMonitoring",
  },
];

const AdditionalCards = () => {
  return (
    <div className="additionalCardsContainer">
      {additionalCards.map((card, index) => (
        <Link to={card.url} key={index} className="additionalCard">
          {/* <div className="additionalCardIcon">
            <card.icon className="additionalIcon" />
          </div> */}
          <card.icon className="additionalIcon" />
          <div className="additionalCardContent">
            <h3 className="additionalCardTitle">{card.name}</h3>
          </div>
        </Link>
      ))}
    </div>
  );
};

export default AdditionalCards;
