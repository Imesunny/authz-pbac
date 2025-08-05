import { LANGUAGE_OPTIONS } from "@/config/consts";
import routePaths from "@/config/routePaths";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import Notifications from "@/pages/alertConfigs/alerts/notifications";
import AlertConfigActions from "@/redux/alertConfigs/action";
import AlertConfigsSelectors from "@/redux/alertConfigs/selectors";
import FarmActions from "@/redux/farm/action";
import FarmSelectors from "@/redux/farm/farmSelectors";
import FarmModel from "@/redux/farm/models/farmModel";
import OrganizationSelectors from "@/redux/organization/selectors";
import SessionActions from "@/redux/session/actions";
import SessionSelectors from "@/redux/session/selectors";
import { getTranslation } from "@/translation/i18n";
import { Images } from "@/utilities/imagesPath";
import { Avatar, Badge, Popover, notification } from "antd";
import { changeLanguage } from "i18next";
import { ElementType, useEffect, useState } from "react";
import { FaRegBell, FaRegUser } from "react-icons/fa";
import { GoOrganization } from "react-icons/go";
import { IoIosLogOut } from "react-icons/io";
import { IoLanguage, IoMenu } from "react-icons/io5";
import { Link, useNavigate } from "react-router-dom";
import Dropdown from "../ui/dropdown";
import Breadcrumb from "./Breadcrumb";
import "./style.scss";

const FarmLabel = ({ selectedFarm }: { selectedFarm: FarmModel }) => {
  return selectedFarm ? (
    <div className="bodyText farm_label">
      <span className="select_farm_text">
        {getTranslation("global.farm")} :{" "}
      </span>{" "}
      {selectedFarm?.name}
    </div>
  ) : (
    <span className="bodyText select_farm_text">
      {getTranslation("header.selectFarm")}
    </span>
  );
};

const UserProfileDropdownList = ({
  Icon,
  label,
  className,
  onClick,
}: {
  Icon: ElementType;
  label: string;
  className?: string;
  onClick?: () => void;
}) => {
  return (
    <div
      className={`user_profile_dropdown_list ${className && className}`}
      onClick={onClick}
    >
      <div className="user_profile_dropdown_icon">
        <Icon />
      </div>
      <p className="bodyText">{label}</p>
    </div>
  );
};
// const { useToken } = theme;

interface headerProps {
  toggleSidebar: () => void;
  isLogo?: boolean;
  isFarmHide?: boolean;
}

const Header = ({
  toggleSidebar,
  isLogo = false,
  isFarmHide = false,
}: headerProps) => {
  // const { token } = useToken();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isAlertActive = useAppSelector(
    AlertConfigsSelectors.selectIsAlertActive
  );
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [_, contextHolder] = notification.useNotification();
  const farmList = useAppSelector(FarmSelectors.SelectActiveFarmOptions);
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId)
  );
  const farms = useAppSelector(FarmSelectors.SelectDenormalizeFarm);
  const selectedLanguage = useAppSelector(
    SessionSelectors.SelectSelectedLanguage
  );
  const userDetails = useAppSelector(SessionSelectors.SelectUserDetails);

  const organizations = useAppSelector(
    OrganizationSelectors.SelectOrganization
  );

  const handleSelectFarm = (farmId: string) => {
    dispatch(FarmActions.selectFarm(farmId));
    dispatch(AlertConfigActions.requestAlertConfigs());
  };

  const onPopoverOpenChange = (open: boolean) => {
    setIsNotificationOpen(open);
    dispatch(AlertConfigActions.setAlertIsActive(false));
  };

  useEffect(() => {
    if (farms && farms.length === 1) handleSelectFarm(farms[0].farmId);
  }, [farms]);

  const handleSelectLanguage = (language: string) => {
    dispatch(SessionActions.changeLanguage(language));
    changeLanguage(language);
    navigate(0);
  };

  const handleLogout = () => {
    dispatch(SessionActions.logout());
  };

  useEffect(() => {
    if (!isFarmHide) {
      dispatch(FarmActions.fetchFarms());
    }
  }, []);

  return (
    <div className="header">
      {isLogo && (
        <div>
          <div>
            <img src={Images.LOGO} alt="logo" className="logo" />
          </div>
        </div>
      )}
      {contextHolder}
      <div className="header_title_container">
        <div className="sideBarMenuTab">
          <IoMenu onClick={toggleSidebar} fontSize={25} />
        </div>
        <Breadcrumb />
      </div>

      <div className="headerRight">
        {/* <div style={{ height: "40px", width: "55px" }}>
          <img
            src={Images.RELIANCE_LOGO}
            alt="logo"
            style={{ height: "100%", width: "100%" }}
          />
        </div> */}
        <Popover
          content={
            <Notifications setIsNotificationOpen={setIsNotificationOpen} />
          }
          trigger="click"
          open={isNotificationOpen}
          onOpenChange={onPopoverOpenChange}
          style={{ padding: 0 }}
        >
          <Badge
            offset={[-2, 5]}
            dot
            status="processing"
            color="red"
            style={{ display: !isAlertActive ? "none" : "" }}
          >
            <Avatar
              className="notification_container"
              style={{
                color: "#000",
                cursor: "pointer",
              }}
              icon={<FaRegBell fontSize={17} />}
            />
          </Badge>
        </Popover>

        {!isFarmHide && farmList.length > 0 && (
          <Dropdown
            value={selectedFarmId}
            label={<FarmLabel selectedFarm={selectedFarm} />}
            items={farmList}
            onChange={handleSelectFarm}
          />
        )}

        <div className="language_container">
          <Dropdown
            value={selectedLanguage}
            label={
              <div className="language_inside_container">
                <IoLanguage fontSize={16} />
                <p style={{ textTransform: "capitalize" }}>
                  {selectedLanguage?.toLowerCase()}
                </p>
              </div>
            }
            items={LANGUAGE_OPTIONS}
            onChange={handleSelectLanguage}
          />
        </div>

        {/* <div className="language_container notification_container">
          <IoIosNotifications fontSize={18} />
        </div> */}

        <Dropdown
          label={
            <div className="profile_container">
              {/* <Avatar shape="square" size={30} icon={<FaUser />} /> */}
              <div>
                <p className="bodyText profile_name">
                  {userDetails?.given_name ?? "-"} {userDetails?.family_name}
                </p>
                <p className="user_role">{userDetails?.["custom:role"]}</p>
              </div>
            </div>
          }
          dropdownRender={() => {
            return (
              <div className="user_profile_dropdown_container">
                <Link to={routePaths.profile}>
                  <UserProfileDropdownList
                    Icon={FaRegUser}
                    label={getTranslation("global.profile")}
                  />
                </Link>
                {organizations.length !== 1 && (
                  <Link to={routePaths.organization}>
                    <UserProfileDropdownList
                      Icon={GoOrganization}
                      label={getTranslation("global.organization")}
                    />
                  </Link>
                )}
                <UserProfileDropdownList
                  className="logout_container"
                  Icon={IoIosLogOut}
                  label={getTranslation("global.logout")}
                  onClick={handleLogout}
                />
              </div>
            );
          }}
        />
      </div>
    </div>
  );
};

export default Header;
