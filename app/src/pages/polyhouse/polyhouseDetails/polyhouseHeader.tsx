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
import { useNavigate } from "react-router-dom";
import AddSensorDataModal from "./addSensorDataModal";
import EditablePolyhouseField from "./editablePolyhouseField";
import AddSensorModal from "./sensor/sensorModal";
import FarmSelectors from "@/redux/farm/farmSelectors";
import {
  FarmUtilizationIcon,
  ZoneIcon,
} from "@/assets/images/dashbord/dashboardIcons";
import {
  ActiveLifecycleIcon,
  AreaIcon,
  BatchesIcon,
  PlantCapacityIcon,
} from "@/assets/images/polyhouse/polyhouseIcon";

const selectError = makeSelectErrorModel();
const { useToken } = theme;
const PolyhouseHeader = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { token } = useToken();
  const [polyhouse, setPolyhouse] = useState<
    { name: string; icon: any; value: JSX.Element | string; url?: string }[]
  >([]);
  useState(false);
  const [isPolyhouseDeleteDispatch, setIsPolyhouseDeleteDispatch] =
    useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAddSensorDataModalOpen, setIsAddSensorDataModalOpen] =
    useState(false);
  const [isAddSensorModalOpen, setIsAddSensorModalOpen] = useState(false);
  const selectedPolyhouse = useAppSelector(
    PolyhouseSelectors.SelectSelectedPolyhouse
  );
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId || "")
  );

  const isFarmTypeOpen = selectedFarm && selectedFarm?.farmType === "OPEN";
  const loading = useAppSelector((state) =>
    requestingSelector(state, [PolyhouseActions.DELETE_POLYHOUSE])
  );

  const deleteError = useAppSelector((state) =>
    selectError(state, PolyhouseActions.DELETE_POLYHOUSE_FINISHED)
  );

  const error = useAppSelector((state) =>
    selectError(state, PolyhouseActions.REQUEST_POLYHOUSE_FINISHED)
  );
  const batchCount = useAppSelector(PolyhouseSelectors.SelectBatchCount);
  const users = useAppSelector(UserSelectors.selectUsers);
  const contentStyle: React.CSSProperties = {
    backgroundColor: token.colorBgElevated,
    borderRadius: token.borderRadiusLG,
    boxShadow: token.boxShadowSecondary,
  };
  const menuStyle: React.CSSProperties = {
    boxShadow: "none",
  };
  const menuItems: MenuProps["items"] = [];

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
    dispatch(PolyhouseActions.setSelectedPolyhouse(null));
    navigate(isFarmTypeOpen ? routePaths.plot : routePaths.polyhouse);
  };

  const deleteFarm = () => {
    setIsPolyhouseDeleteDispatch(true);
    dispatch(PolyhouseActions.deletePolyhouse(selectedPolyhouse.polyhouseId));
  };

  useEffect(() => {
    if (!loading && isPolyhouseDeleteDispatch) {
      if (!deleteError) {
        successToast(
          getTranslation("polyhouse.polyhouseDetails.polyhouseDeleteToast")
        );
        navigate(isFarmTypeOpen ? routePaths.plot : routePaths.polyhouse);
      }
    }
  }, [loading, deleteError, isPolyhouseDeleteDispatch]);

  useEffect(() => {
    if (selectedPolyhouse) {
      setPolyhouse([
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
              <p>
                <EditablePolyhouseField
                  fieldName="polyhouseArea"
                  isParseField
                  value={selectedPolyhouse?.polyhouseArea}
                >
                  <div style={{ fontSize: "22px" }}>
                    {selectedPolyhouse.polyhouseArea || "-"}
                  </div>
                </EditablePolyhouseField>
              </p>
              <p style={{ fontSize: "10px" }}>
                {getTranslation("global.sqMeter")}
              </p>
            </div>
          ),
        },
        {
          name: getTranslation("global.capacity"),
          icon: PlantCapacityIcon,
          value:
            selectedFarmId === "fm80d707f3" &&
            selectedPolyhouse.polyhouseId === "pl30b96502"
              ? "25000"
              : selectedPolyhouse.plantCapacity,
        },
        {
          name: getTranslation("global.utilisation"),
          icon: FarmUtilizationIcon,
          value:
            selectedFarmId === "fm80d707f3" &&
            selectedPolyhouse.polyhouseId === "pl30b96502"
              ? "100 %"
              : selectedPolyhouse.polyhouseUtilisation,
        },
        {
          name: getTranslation("global.activeLifeCycles"),
          icon: ActiveLifecycleIcon,
          value: selectedPolyhouse.activeLifeCycles,
          url: isFarmTypeOpen ? routePaths.plotLifeCycle : routePaths.lifeCycle,
        },
        {
          name: getTranslation("polyhouse.batches"),
          icon: BatchesIcon,
          value: batchCount || 0,
        },
        {
          name: getTranslation("global.zones"),
          icon: ZoneIcon,
          value: selectedPolyhouse?.zones?.length || 0,
          url: isFarmTypeOpen ? routePaths.plotZones : routePaths.zones,
        },
      ]);
    }
  }, [selectedPolyhouse, batchCount]);

  const handleOnClick = (url: string) => {
    if (url.includes(":polyhouseId") && selectedPolyhouse) {
      navigate(url.replace(":polyhouseId", selectedPolyhouse.polyhouseId));
    } else if (!url.includes(":polyhouseId")) {
      navigate(url);
    }
  };

  return (
    <div>
      {error && <FullAlertError error={error} />}
      {deleteError && <FullAlertError error={deleteError} />}
      {selectedPolyhouse && (
        <>
          <Card
            title={
              <div className="heading1" style={{ width: "50%" }}>
                <EditablePolyhouseField
                  fieldName="name"
                  value={selectedPolyhouse?.name}
                >
                  {selectedPolyhouse?.name}
                </EditablePolyhouseField>
              </div>
            }
            bordered={false}
            className="polyhouse-details"
            extra={
              <Flex style={{ width: "100%" }} gap={20} justify="center">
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
                      <Space style={{ padding: 3 }}>
                        <Popconfirm
                          title={getTranslation("global.areYouSure")}
                          okText={getTranslation("global.yes")}
                          cancelText={getTranslation("global.cancel")}
                          onCancel={() => setIsMenuOpen(false)}
                          onConfirm={deleteFarm}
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
                      </Space>
                    </div>
                  )}
                  label={
                    <BsThreeDots
                      style={{
                        cursor: "pointer",
                        marginRight: "10px",
                      }}
                      data-testid="polyhouse-threeDots-icon"
                      fontSize={20}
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
                  data-testid="polyhouse-close-icon"
                  onClick={handleClose}
                />
              </Flex>
            }
          >
            <div className="polyhouse-content">
              <AddSensorDataModal
                isOpen={isAddSensorDataModalOpen}
                setIsOpen={setIsAddSensorDataModalOpen}
                sensorArea="polyhouse"
                polyhouse={{ id: selectedPolyhouse.polyhouseId }}
              />
              <AddSensorModal
                isOpen={isAddSensorModalOpen}
                setIsOpen={setIsAddSensorModalOpen}
                zoneId={selectedPolyhouse.polyhouseId}
                sensorArea="polyhouse"
              />
            </div>
          </Card>

          <div className="polyhouse_cards">
            {polyhouse.length > 0 &&
              polyhouse.map((dashboard: any) => (
                <div
                  key={dashboard.name}
                  onClick={() => {
                    if (dashboard.url) handleOnClick(dashboard.url);
                  }}
                  style={{ cursor: "pointer" }}
                >
                  <DashboardCard
                    name={dashboard.name}
                    Icon={dashboard.icon}
                    value={dashboard.value}
                  />
                </div>
                // <DashboardCard
                //   name={dashboard.name}
                //   Icon={dashboard.icon}
                //   value={dashboard.value}
                // />
              ))}
          </div>
        </>
      )}
    </div>
  );
};

export default PolyhouseHeader;
