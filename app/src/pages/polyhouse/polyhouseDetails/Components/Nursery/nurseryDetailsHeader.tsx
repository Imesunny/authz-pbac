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
import EditableNurseryField from "./editableNurseryField";
import {
  ActiveLifecycleIcon,
  AreaIcon,
  PlantCapacityIcon,
} from "@/assets/images/polyhouse/polyhouseIcon";
import { MdOutlineModeEdit } from "react-icons/md";

const selectError = makeSelectErrorModel();
const { useToken } = theme;

const NurseryDetailsHeaders = ({
  isSidebarOpen,
  setIsSidebarOpen,
}: {
  isSidebarOpen?: boolean;
  setIsSidebarOpen?: (k: boolean) => void;
}) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { token } = useToken();
  const param = useParams();
  const [nurseries, setNurseries] = useState<
    { name: string; icon: any; value: JSX.Element | string }[]
  >([]);
  const selectedNursery = useAppSelector(
    PolyhouseSelectors.SelectSelectedNursery
  );
  const [isAddSensorDataModalOpen, setIsAddSensorDataModalOpen] =
    useState(false);
  const [isAddSensorModalOpen, setIsAddSensorModalOpen] = useState(false);
  const selectedPolyhouse = useAppSelector(
    PolyhouseSelectors.SelectSelectedPolyhouse
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isActionDispatched, setIsActionDispatched] = useState(false);
  const users = useAppSelector(UserSelectors.selectUsers);
  const loading = useAppSelector((state) =>
    requestingSelector(state, [PolyhouseActions.DELETE_NURSERY])
  );

  const deleteError = useAppSelector((state) =>
    selectError(state, PolyhouseActions.DELETE_NURSERY_FINISHED)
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
    if (param.polyhouseId)
      navigate(routePaths.nurseries.replace(":polyhouseId", param.polyhouseId));
  };

  const deleteNursery = () => {
    dispatch(PolyhouseActions.deleteNursery(selectedNursery.nurseryId));
    setIsActionDispatched(true);
  };

  useEffect(() => {
    if (!loading && !deleteError && isActionDispatched) {
      successToast(
        getTranslation("polyhouse.polyhouseDetails.nurseryDeleteToast")
      );
      handleClose();
    }
  }, [loading, deleteError, isActionDispatched]);

  useEffect(() => {
    if (selectedNursery) {
      setNurseries([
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
                {/* <EditableNurseryField
                  fieldName="area"
                  isParseField
                  customValidator={numberValidator}
                  value={selectedNursery?.area}
                  nurseryId={selectedNursery.nurseryId}
                  polyhouseId={selectedPolyhouse?.polyhouseId}
                > */}
                <div style={{ fontSize: "22px" }}>{selectedNursery?.area}</div>
                {/* </EditableNurseryField> */}
              </div>
              <p style={{ fontSize: "10px" }}>
                {getTranslation("global.sqMeter")}
              </p>
            </div>
          ),
        },

        {
          name: getTranslation("global.activeLifeCycles"),
          icon: ActiveLifecycleIcon,
          value: selectedNursery.activeLifeCycles,
        },

        {
          name: getTranslation("global.plantCount"),
          icon: PlantCapacityIcon,
          value: selectedNursery?.plantCount,
        },
      ]);
    }
  }, [selectedNursery]);

  return (
    <div>
      {deleteError && <FullAlertError error={deleteError} />}
      {selectedNursery && (
        <>
          <Card
            title={
              <div className="heading1">
                <EditableNurseryField
                  fieldName="name"
                  value={selectedNursery?.name}
                  nurseryId={selectedNursery.nurseryId}
                  polyhouseId={selectedPolyhouse?.polyhouseId}
                >
                  {selectedNursery?.name}
                </EditableNurseryField>
              </div>
            }
            bordered={false}
            className="polyhouse-details"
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
                          onConfirm={deleteNursery}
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
                      data-testid="nursery-threeDots-icon"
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
                  data-testid="nursery-header-close-icon"
                  onClick={handleClose}
                />
              </Flex>
            }
          >
            <div className="polyhouse-content">
              <AddSensorDataModal
                isOpen={isAddSensorDataModalOpen}
                setIsOpen={setIsAddSensorDataModalOpen}
                sensorArea="nursery"
                polyhouse={{
                  id: selectedPolyhouse.polyhouseId,
                  nurseryId: selectedNursery.nurseryId,
                }}
              />
              <AddSensorModal
                isOpen={isAddSensorModalOpen}
                setIsOpen={setIsAddSensorModalOpen}
                zoneId={selectedNursery.nurseryId}
                sensorArea="nursery"
              />
            </div>
          </Card>
          <div
            className={`${
              isSidebarOpen ? "polyhouse_cards_responsive" : "polyhouse_cards"
            }`}
          >
            {nurseries.length > 0 &&
              nurseries.map((dashboard: any) => (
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

export default NurseryDetailsHeaders;
