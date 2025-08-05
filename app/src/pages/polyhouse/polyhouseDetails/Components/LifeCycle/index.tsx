import ScrollWrapper from "@/components/common/ScrollWrapper";
import Button from "@/components/common/button";
import FullAlertError from "@/components/common/error/FullAlertError";
import Card from "@/components/ui/card";
import { LIFECYCLE_STATUS } from "@/config/consts";
import routePaths from "@/config/routePaths";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { Lifecycle, Polyhouse } from "@/pages/polyhouse/types";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FarmSelectors from "@/redux/farm/farmSelectors";
import PolyhouseActions from "@/redux/polyhouse/action";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import Fields from "@/utilities/fields/field";
import { LoadingOutlined, ReloadOutlined } from "@ant-design/icons";
import { Spin } from "antd";
import { useEffect } from "react";
import { IoClose } from "react-icons/io5";
import { useNavigate, useParams } from "react-router-dom";
import "../../../style.scss";
import LifecycleStatus from "./LifecycleStatus";
import { findCurrentStepIndex } from "./startLifeCycle";
import Tooltip from "@/components/common/tooltip";

const selectError = makeSelectErrorModel();

const LifeCycle = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const param = useParams();

  const selectedPolyhouse = useAppSelector(
    PolyhouseSelectors.SelectSelectedPolyhouse
  );

  const selectedLifeCycles = useAppSelector(
    PolyhouseSelectors.SelectLifeCycles
  );

  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId || "")
  );

  const isFarmTypeOpen = selectedFarm && selectedFarm?.farmType === "OPEN";

  const loading = useAppSelector((state) =>
    requestingSelector(state, [
      PolyhouseActions.REQUEST_LIFE_CYCLE_FOR_POLYHOUSE,
    ])
  );

  const error = useAppSelector((state) =>
    selectError(state, PolyhouseActions.REQUEST_POLYHOUSE_FINISHED)
  );

  const onRefresh = () => {
    if (selectedPolyhouse)
      dispatch(
        PolyhouseActions.requestLifeCycleForPolyhouse(
          selectedPolyhouse.polyhouseId
        )
      );
  };

  useEffect(() => {
    if (selectedPolyhouse) {
      onRefresh();
    }
  }, [selectedPolyhouse]);

  const handleClose = () => {
    if (param.polyhouseId)
      navigate(
        isFarmTypeOpen
          ? routePaths.plotDetails.replace(":polyhouseId", param.polyhouseId)
          : routePaths.polyhouseDetails.replace(
              ":polyhouseId",
              param.polyhouseId
            )
      );
  };
  const handleRedirectToAddLifeCycle = () => {
    if (param.polyhouseId)
      navigate(
        isFarmTypeOpen
          ? routePaths.plotAddLifeCycle.replace(
              ":polyhouseId",
              param.polyhouseId
            )
          : routePaths.addLifeCycle.replace(":polyhouseId", param.polyhouseId)
      );
  };

  const handleRedirect = (lifeCycle: Lifecycle) => {
    const redirectPath =
      lifeCycle.status === "DRAFT"
        ? isFarmTypeOpen
          ? routePaths.plotUpdateLifeCycle
          : routePaths.updateLifeCycle
        : isFarmTypeOpen
        ? routePaths.plotStartLifeCycle
        : routePaths.startLifeCycle;

    navigate(
      redirectPath
        .replace(":lifeCycleId", lifeCycle.workflowInstanceId)
        .replace(":polyhouseId", lifeCycle.polyhouseId)
    );
  };

  useEffect(() => {
    if (!selectedPolyhouse && param.polyhouseId && selectedFarmId)
      dispatch(PolyhouseActions.requestPolyhouse(param.polyhouseId));
  }, [selectedFarmId]);

  useEffect(() => {
    if (selectedPolyhouse) {
      const isPolyhousesAreOfSameFarmId = selectedFarm.polyhouses.find(
        (polyhouse: Polyhouse) =>
          polyhouse.polyhouseId === selectedPolyhouse.polyhouseId
      );
      if (!isPolyhousesAreOfSameFarmId)
        navigate(isFarmTypeOpen ? routePaths.plot : routePaths.polyhouse);
    }
  }, [selectedPolyhouse, selectedFarm]);

  return (
    <ScrollWrapper maxHeight={`${window.innerHeight - 100}px`}>
      <div>
        {error && <FullAlertError error={error} />}
        {selectedPolyhouse && (
          <Card
            title={getTranslation("polyhouse.polyhouseDetails.lifeCycle")}
            className="shadow-box main-card-container"
            extra={
              <div
                style={{ display: "flex", alignItems: "center", gap: "10px" }}
              >
                <Tooltip title={getTranslation("global.refresh")}>
                  <Button
                    className="refreshButton"
                    onClick={onRefresh}
                    loading={loading}
                    icon={<ReloadOutlined />}
                    label={""}
                    data-testid="polyhouse-refresh-button"
                    type="default"
                  />
                </Tooltip>
                <Button
                  onClick={handleRedirectToAddLifeCycle}
                  label={getTranslation(
                    "polyhouse.polyhouseDetails.lifecycle.addLifeCycle"
                  )}
                  style={{ padding: "0 10px", fontSize: "14px" }}
                />
                <div
                  style={{
                    marginTop: "5px",
                  }}
                >
                  <IoClose
                    size={22}
                    data-testid="lifeCycle-close-icon"
                    onClick={handleClose}
                  />
                </div>
              </div>
            }
          >
            {loading && (
              <span
                style={{
                  display: "flex",
                  justifyContent: "center",
                  margin: "10vh 0",
                }}
              >
                <Spin indicator={<LoadingOutlined spin />} size="large" />
              </span>
            )}
            {!loading &&
              selectedLifeCycles &&
              selectedLifeCycles.length === 0 && (
                <span
                  style={{
                    color: "gray",
                    display: "flex",
                    justifyContent: "center",
                    margin: "20px",
                  }}
                >
                  {getTranslation(
                    "polyhouse.polyhouseDetails.lifecycle.noLifeCycle"
                  )}
                </span>
              )}
            <div className="grid-container">
              {!loading &&
                selectedLifeCycles &&
                selectedLifeCycles.map((lifeCycle: Lifecycle) => (
                  <div key={lifeCycle.id} className="grid-item">
                    <Card
                      title={lifeCycle.name}
                      className="shadow-box cursor_pointer inside-main-card"
                      onClick={() => handleRedirect(lifeCycle)}
                    >
                      <Fields
                        info={[
                          {
                            label: getTranslation(
                              "polyhouse.polyhouseDetails.lifecycle.crop"
                            ),
                            value: (
                              <span>
                                {lifeCycle?.inventory?.product?.name ?? "-"}
                              </span>
                            ),
                          },
                          {
                            label: getTranslation(
                              "polyhouse.polyhouseDetails.lifecycle.quantity"
                            ),
                            value: <span>{lifeCycle?.qty ?? "-"}</span>,
                          },
                          {
                            label: getTranslation(
                              "polyhouse.polyhouseDetails.lifecycle.currentStep"
                            ),
                            value: (
                              <>
                                {lifeCycle?.status === LIFECYCLE_STATUS.DRAFT &&
                                  getTranslation(
                                    "polyhouse.polyhouseDetails.lifecycle.notYetStarted"
                                  )}

                                {(lifeCycle?.status ===
                                  LIFECYCLE_STATUS.RUNNING &&
                                  lifeCycle?.workflowInstanceSteps[
                                    findCurrentStepIndex(
                                      lifeCycle?.workflowInstanceSteps
                                    )
                                  ]?.name) ??
                                  "-"}

                                {lifeCycle?.status ===
                                  LIFECYCLE_STATUS.COMPLETED &&
                                  getTranslation(
                                    "polyhouse.polyhouseDetails.lifecycle.completed"
                                  )}
                              </>
                            ),
                          },
                          {
                            label: getTranslation(
                              "polyhouse.polyhouseDetails.lifecycle.status"
                            ),
                            value: (
                              <LifecycleStatus status={lifeCycle?.status} />
                            ),
                          },
                        ]}
                      />
                    </Card>
                  </div>
                ))}
            </div>
          </Card>
        )}
      </div>
    </ScrollWrapper>
  );
};

export default LifeCycle;
