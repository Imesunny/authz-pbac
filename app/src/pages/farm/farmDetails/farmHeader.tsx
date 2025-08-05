import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import FarmSelectors from "@/redux/farm/farmSelectors";
import { Farm } from "../types";
import "./style.scss";
import { deviceValueWithStatus } from "../utilities";
import Dropdown from "@/components/ui/dropdown";
import { useEffect, useState } from "react";
import { Popconfirm, Spin } from "antd";
import { getTranslation } from "@/translation/i18n";
import Button from "@/components/common/button";
import { BsThreeDots } from "react-icons/bs";
import { IoClose } from "react-icons/io5";
import FarmActions from "@/redux/farm/action";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { DeleteOutlined, LoadingOutlined } from "@ant-design/icons";
import { useNavigate, useParams } from "react-router-dom";
import routePaths from "@/config/routePaths";
import FullAlertError from "@/components/common/error/FullAlertError";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import EditableFarmField from "../SideBar/edititableFarmField";
import { numberValidator, ratioValidationRegex } from "../CreateFarm/const";

const selectError = makeSelectErrorModel();

const FarmHeader = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const param = useParams();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const selectedFarm: Farm | null = useAppSelector(
    FarmSelectors.SelectSelectedFarm
  );
  const farms = useAppSelector(FarmSelectors.SelectDenormalizeFarm);
  const deleteLoading = useAppSelector((state) =>
    requestingSelector(state, [FarmActions.DELETE_FARM])
  );
  const error = useAppSelector((state) =>
    selectError(state, FarmActions.REQUEST_FARMS_FINISHED)
  );

  const loading = useAppSelector((state) =>
    requestingSelector(state, [
      FarmActions.REQUEST_FARMS,
      FarmActions.SET_SELECTED_FARM,
    ])
  );

  const isFarmOpen = selectedFarm && selectedFarm?.farmType === "OPEN";

  useEffect(() => {
    if (farms && farms.length > 0 && !selectedFarm) {
      const farm = farms.find((farm: Farm) => farm.farmId === param.farmId);
      if (farm) {
        dispatch(FarmActions.setSelectedFarm(farm));
      }
    } else if (farms && farms.length === 0) {
      dispatch(FarmActions.fetchFarms());
    }
  }, [farms, selectedFarm]);

  const closeSidebar = () => {
    dispatch(FarmActions.setSelectedFarm(null));
    navigate(routePaths.farm);
  };

  const nutrientType = [
    {
      label: `${getTranslation(
        "farm.createFarm.addFarm.nutrientType2PartMix"
      )}`,
      value: "2 part mix",
    },
    {
      label: `${getTranslation(
        "farm.createFarm.addFarm.nutrientType3PartMix"
      )}`,
      value: "3 part mix",
    },
    {
      label: `${getTranslation(
        "farm.createFarm.addFarm.nutrientTypeCustomNutrientMix"
      )}`,
      value: "Custom nutrient mix",
    },
  ];

  useEffect(() => {
    return () => {
      dispatch(FarmActions.setSelectedFarm(null));
    };
  }, []);

  const deleteFarm = () => {
    dispatch(
      FarmActions.deleteFarm(() => {
        navigate(routePaths.farm);
        dispatch(FarmActions.setSelectedFarm(null));
      })
    );
  };

  return (
    <div>
      {loading && (
        <span style={{ display: "flex", justifyContent: "center" }}>
          <Spin indicator={<LoadingOutlined spin />} size="large" />
        </span>
      )}

      {error && <FullAlertError error={error} />}

      {selectedFarm && (
        <div className="farm-header">
          <div className="farm-header-container">
            <div className="farm-header-title">
              <div className="farmTitleIcon">
                <EditableFarmField
                  fieldName="name"
                  value={selectedFarm?.name}
                  placeholder="Enter the name"
                  farmId={selectedFarm.farmId}
                  data-testid="editable-farm-field-name"
                >
                  <h1>{selectedFarm?.name}</h1>
                </EditableFarmField>
              </div>

              <span>
                <div className="farm-header-close-icon">
                  <Dropdown
                    trigger={["click"]}
                    open={isMenuOpen}
                    onOpenChange={setIsMenuOpen}
                    dropdownRender={() => (
                      <div style={{ marginRight: "10px" }}>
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
                            loading={deleteLoading}
                            style={{ padding: "0px 15px" }}
                            danger
                            iconPosition="start"
                          />
                        </Popconfirm>
                      </div>
                    )}
                    label={
                      <BsThreeDots
                        style={{
                          cursor: "pointer",
                          marginRight: "10px",
                        }}
                        fontSize={25}
                        data-testid="farm-sidebar-threeDots-icon"
                      />
                    }
                    isDownDropIconHide={true}
                  />
                  <IoClose
                    style={{ cursor: "pointer" }}
                    onClick={closeSidebar}
                    data-testid="farm-sidebar-close-btn"
                    fontSize={25}
                  />
                </div>
              </span>
            </div>

            <div className="farm-header-details">
              <div className="detail-item">
                <span className="detail-label">
                  {getTranslation("farm.farmArea")}:
                </span>
                <span>
                  <EditableFarmField
                    fieldName="area"
                    value={`${selectedFarm?.area}`}
                    placeholder="Enter the area"
                    farmId={selectedFarm.farmId}
                    isParseField={true}
                    customValidator={numberValidator}
                  >
                    <div className="detail-value">
                      <div> {selectedFarm?.area}</div>
                      <div>{getTranslation("global.sqMeter")}</div>
                    </div>
                  </EditableFarmField>
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">
                  {getTranslation("farm.cultivableArea")}:
                </span>
                <span>
                  <EditableFarmField
                    fieldName="cultivableArea"
                    value={`${selectedFarm?.cultivableArea}`}
                    placeholder="Enter the cultivable area"
                    farmId={selectedFarm.farmId}
                    isParseField={true}
                    customValidator={numberValidator}
                  >
                    <div className="detail-value">
                      <div> {selectedFarm?.cultivableArea}</div>
                      <div>{getTranslation("global.sqMeter")}</div>
                    </div>
                  </EditableFarmField>
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">
                  {getTranslation("farm.nutrientType")}:
                </span>
                <span>
                  <EditableFarmField
                    fieldName="nutrient.type"
                    value={selectedFarm?.nutrient?.type}
                    placeholder="Enter the nutrient type"
                    farmId={selectedFarm.farmId}
                    udf={{
                      options: nutrientType,
                      onlyFromLov: true,
                      listOfValues: nutrientType,
                    }}
                    type="string"
                  >
                    <div className="detail-value">
                      {selectedFarm?.nutrient?.type}
                    </div>
                  </EditableFarmField>
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">
                  {getTranslation("farm.dilutionRatio")}:
                </span>
                <span>
                  <EditableFarmField
                    fieldName="nutrient.dilutionRatio"
                    value={
                      selectedFarm?.nutrient?.dilutionRatio
                        ? selectedFarm.nutrient.dilutionRatio?.numerator +
                          ":" +
                          selectedFarm.nutrient.dilutionRatio?.denominator
                        : "-"
                    }
                    placeholder="Enter the dilution ratio"
                    farmId={selectedFarm.farmId}
                    customValidator={ratioValidationRegex}
                  >
                    <div className="detail-value">
                      {selectedFarm?.nutrient?.dilutionRatio
                        ? selectedFarm.nutrient.dilutionRatio?.numerator +
                          ":" +
                          selectedFarm.nutrient.dilutionRatio?.denominator
                        : "-"}
                    </div>
                  </EditableFarmField>
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Farm type:</span>
                <span className="detail-value">
                  {selectedFarm.farmType || "-"}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Reservoirs:</span>
                <span className="detail-value">
                  {selectedFarm.reservoirs?.length}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">
                  {isFarmOpen ? "Plots" : "Polyhouses"}:
                </span>
                <span className="detail-value">
                  {selectedFarm?.polyhouses?.length}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Device status:</span>
                <span
                  className={`detail-value ${
                    deviceValueWithStatus(
                      selectedFarm?.device,
                      selectedFarm?.deviceIds
                    )?.status
                      ? "status"
                      : "status-not-configured"
                  }`}
                >
                  {
                    deviceValueWithStatus(
                      selectedFarm?.device,
                      selectedFarm?.deviceIds
                    )?.value
                  }
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FarmHeader;
