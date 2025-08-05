import Button from "@/components/common/button";
import FullAlertError from "@/components/common/error/FullAlertError";
import Card from "@/components/ui/card";
import Dropdown from "@/components/ui/dropdown";
import routePaths from "@/config/routePaths";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import DashboardCard from "@/pages/dashboard/dashboardCard";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import PolyhouseActions from "@/redux/polyhouse/action";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import UserActions from "@/redux/user/actions";
import UserSelectors from "@/redux/user/selectors";
import { getTranslation } from "@/translation/i18n";
import { successToast } from "@/utilities/toast";
import { DeleteOutlined } from "@ant-design/icons";
import { Flex, Popconfirm, Space, theme } from "antd";
import { MenuProps } from "antd/lib";
import React, { useEffect, useState } from "react";
import { BsThreeDots } from "react-icons/bs";
import { IoClose } from "react-icons/io5";
import { useNavigate, useParams } from "react-router-dom";
import AddSensorDataModal from "../../addSensorDataModal";
import AddSensorModal from "../../sensor/sensorModal";
import EditableZoneField from "./editableZoneFields";
import FarmSelectors from "@/redux/farm/farmSelectors";
import {
  ActiveLifecycleIcon,
  AreaIcon,
  PlantCapacityIcon,
} from "@/assets/images/polyhouse/polyhouseIcon";
import { FarmUtilizationIcon } from "@/assets/images/dashbord/dashboardIcons";
import { MdOutlineModeEdit } from "react-icons/md";

const selectError = makeSelectErrorModel();
const { useToken } = theme;

const ZoneDetailsHeaders = ({
  isSidebarOpen,
  setIsSidebarOpen,
}: {
  isSidebarOpen?: boolean;
  setIsSidebarOpen?: (k: boolean) => void;
}) => {
  const dispatch = useAppDispatch();
  const param = useParams();
  const navigate = useNavigate();
  const { token } = useToken();
  const [zone, setZone] = useState<
    { name: string; icon: any; value: JSX.Element | string }[]
  >([]);
  const selectedZone = useAppSelector(PolyhouseSelectors.SelectSelectedZone);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isActionDispatched, setIsActionDispatched] = useState(false);
  const [isAddSensorDataModalOpen, setIsAddSensorDataModalOpen] =
    useState(false);
  const [isAddSensorModalOpen, setIsAddSensorModalOpen] = useState(false);
  const selectedPolyhouse = useAppSelector(
    PolyhouseSelectors.SelectSelectedPolyhouse
  );

  const users = useAppSelector(UserSelectors.selectUsers);
  const loading = useAppSelector((state) =>
    requestingSelector(state, [PolyhouseActions.DELETE_ZONE])
  );

  const deleteError = useAppSelector((state) =>
    selectError(state, PolyhouseActions.DELETE_ZONE_FINISHED)
  );
  const contentStyle: React.CSSProperties = {
    backgroundColor: token.colorBgElevated,
    borderRadius: token.borderRadiusLG,
    boxShadow: token.boxShadowSecondary,
    display: "flex",
    flexDirection: "column",
    width: "100%",
  };
  const menuStyle: React.CSSProperties = {
    boxShadow: "none",
  };
  const menuItems: MenuProps["items"] = [];

  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId || "")
  );

  const isFarmTypeOpen = selectedFarm && selectedFarm?.farmType === "OPEN";

  // may require in future
  // const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  // const currentFarm: Farm = useAppSelector((state) =>
  //   FarmSelectors.SelectFarmByFarmId(state, currentFarmId)
  // );
  // if (currentFarm.device?.name === SYSTEM_GENERATED_DEVICE) {
  //   menuItems.push({ key: "0", label: getTranslation("polyhouse.addSensor") });
  // }

  const onMenuOptionClick: MenuProps["onClick"] = (info) => {
    if (info.key === "0") {
      setIsAddSensorModalOpen(true);
    }
  };

  useEffect(() => {
    if (users.length === 0) dispatch(UserActions.fetchUsers());
  }, [users]);

  const handleClose = () => {
    if (param.polyhouseId) {
      navigate(
        isFarmTypeOpen
          ? routePaths.plotZones.replace(":polyhouseId", param.polyhouseId)
          : routePaths.zones.replace(":polyhouseId", param.polyhouseId)
      );
    }
  };

  const deleteZone = () => {
    dispatch(PolyhouseActions.deleteZone(selectedZone.zoneId));
    setIsActionDispatched(true);
  };

  useEffect(() => {
    if (!loading && isActionDispatched) {
      if (!deleteError) {
        successToast(
          getTranslation("polyhouse.polyhouseDetails.zoneDeleteToast")
        );
        handleClose();
      }
    }
  }, [loading, deleteError, isActionDispatched]);

  useEffect(() => {
    if (selectedZone) {
      setZone([
        {
          name: getTranslation("global.area"),
          icon: AreaIcon,
          value: (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
              }}
            >
              <div>
                {/* <EditableZoneField
                  fieldName="area"
                  value={selectedZone?.area}
                  zoneId={selectedZone?.zoneId}
                  polyhouseId={selectedPolyhouse?.polyhouseId}
                  isParseField
                  customValidator={numberValidator}
                > */}
                <div style={{ fontSize: "22px" }}>{selectedZone?.area}</div>
                {/* </EditableZoneField> */}
              </div>
              <p style={{ fontSize: "10px" }}>
                {getTranslation("global.sqMeter")}
              </p>
            </div>
          ),
        },
        {
          name: getTranslation("global.capacity"),
          icon: PlantCapacityIcon,
          value: `${
            selectedZone.growingArea.rowCount *
            selectedZone.growingArea.plantCountPerRow
          }`,
        },
        {
          name: getTranslation("global.utilisation"),
          icon: FarmUtilizationIcon,
          value: selectedZone.zoneUtilisation,
        },
        {
          name: getTranslation("global.activeLifeCycles"),
          icon: ActiveLifecycleIcon,
          value: selectedZone.activeLifeCycles,
        },
      ]);
    }
  }, [selectedZone]);

  return (
    <div>
      {deleteError && <FullAlertError error={deleteError} />}
      {selectedZone && (
        <>
          <Card
            className="polyhouse-details"
            title={
              <div className="heading1">
                <EditableZoneField
                  fieldName="name"
                  value={selectedZone?.name}
                  zoneId={selectedZone?.zoneId}
                  polyhouseId={selectedPolyhouse?.polyhouseId}
                  // ispaddingEnable={true}
                >
                  {selectedZone?.name}
                </EditableZoneField>
              </div>
            }
            bordered={false}
            extra={
              <Flex
                style={{ width: "100%", alignItems: "center" }}
                gap={20}
                justify="center"
              >
                <Button
                  style={{ padding: "5px 15px" }}
                  label={getTranslation("polyhouse.manualEntry")}
                  onClick={() => setIsAddSensorDataModalOpen(true)}
                />
                <Dropdown
                  trigger={["click"]}
                  open={isMenuOpen}
                  onOpenChange={setIsMenuOpen}
                  dropdownRender={(menu) => (
                    <div style={contentStyle}>
                      {React.cloneElement(menu as React.ReactElement, {
                        style: menuStyle,
                      })}
                      <Space direction="vertical" style={{ padding: 3 }}>
                        <Popconfirm
                          title={getTranslation("global.areYouSure")}
                          okText={getTranslation("global.yes")}
                          cancelText={getTranslation("global.cancel")}
                          onCancel={() => setIsMenuOpen(false)}
                          onConfirm={deleteZone}
                        >
                          <Button
                            icon={<DeleteOutlined />}
                            type="primary"
                            label={getTranslation("global.delete")}
                            loading={loading}
                            style={{ padding: "0px 15px" }}
                            danger
                            iconPosition="start"
                          />
                        </Popconfirm>
                        <Button
                          icon={<MdOutlineModeEdit />}
                          type="primary"
                          label={getTranslation("global.edit")}
                          loading={loading}
                          style={{ padding: "0px 15px" }}
                          iconPosition="start"
                          onClick={() => {
                            if (setIsSidebarOpen) {
                              setIsSidebarOpen(!isSidebarOpen);
                            }
                            setIsMenuOpen(false);
                          }}
                        />
                      </Space>
                    </div>
                  )}
                  label={
                    <BsThreeDots
                      style={{
                        cursor: "pointer",
                        marginRight: "10px",
                      }}
                      fontSize={20}
                      data-testid="zone-threeDots-icon"
                    />
                  }
                  isDownDropIconHide={true}
                  menu={{
                    onClick: onMenuOptionClick,
                    items: menuItems,
                    selectable: false,
                  }}
                />
                <IoClose
                  size={40}
                  className="close-icon"
                  data-testid="zone-header-close-icon"
                  onClick={handleClose}
                />
              </Flex>
            }
          >
            <div className="polyhouse-content">
              <AddSensorDataModal
                isOpen={isAddSensorDataModalOpen}
                setIsOpen={setIsAddSensorDataModalOpen}
                sensorArea="zone"
                polyhouse={{
                  id: selectedPolyhouse.polyhouseId,
                  zoneId: selectedZone.zoneId,
                }}
              />
              <AddSensorModal
                isOpen={isAddSensorModalOpen}
                setIsOpen={setIsAddSensorModalOpen}
                sensorArea="zone"
                zoneId={selectedZone.zoneId}
              />
            </div>
          </Card>

          <div
            className={`${
              isSidebarOpen ? "polyhouse_cards_responsive" : "polyhouse_cards"
            }`}
          >
            {zone.length > 0 &&
              zone.map((dashboard: any) => (
                <DashboardCard
                  name={dashboard.name}
                  Icon={dashboard.icon}
                  value={dashboard.value}
                />
              ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ZoneDetailsHeaders;
