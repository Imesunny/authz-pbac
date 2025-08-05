import { Card, Spin } from "antd";
import Fields from "@/utilities/fields/field";
import { LoadingOutlined } from "@ant-design/icons";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import PolyhouseActions from "@/redux/polyhouse/action";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";
import FarmActions from "@/redux/farm/action";
import { useNavigate } from "react-router-dom";
import routePaths from "@/config/routePaths";
import { Polyhouse } from "./types";
import { getTranslation } from "@/translation/i18n";
import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { deviceValue } from "../farm/utilities";
import {
  isActiveLifeCycle,
  LIFECYCLE_INDICATOR,
} from "@/utilities/isActiveLifeCycle";
import FarmSelectors from "@/redux/farm/farmSelectors";

const selectError = makeSelectErrorModel();

const PolyhouseCard = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const polyhouses = useAppSelector(
    PolyhouseSelectors.SelectDenormalizePolyhouse
  );

  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId)
  );

  const isFarmTypeOpen = selectedFarm && selectedFarm?.farmType === "OPEN";

  const loading = useAppSelector((state) =>
    requestingSelector(state, [
      PolyhouseActions.REQUEST_POLYHOUSES,
      FarmActions.REQUEST_FARMS,
    ])
  );

  const error = useAppSelector((state) =>
    selectError(state, PolyhouseActions.REQUEST_POLYHOUSES_FINISHED)
  );

  const handleOnClick = (polyhouse: Polyhouse) => {
    dispatch(PolyhouseActions.requestBatchCount(polyhouse.polyhouseId));
    dispatch(PolyhouseActions.setSelectedPolyhouse(polyhouse));
    navigate(
      isFarmTypeOpen
        ? routePaths.plotDetails.replace(":polyhouseId", polyhouse.polyhouseId)
        : routePaths.polyhouseDetails.replace(
            ":polyhouseId",
            polyhouse.polyhouseId
          )
    );
  };

  useEffect(() => {
    if (selectedFarm && selectedFarm.polyhouses.length !== 1)
      dispatch(PolyhouseActions.setSelectedPolyhouse(null));
  }, []);

  return (
    <div>
      {loading && (
        <span style={{ display: "flex", justifyContent: "center" }}>
          <Spin indicator={<LoadingOutlined spin />} size="large" />
        </span>
      )}

      {error && <FullAlertError error={error} />}

      {!loading && !error && polyhouses.length === 0 && (
        <span
          style={{
            color: "gray",
            display: "flex",
            justifyContent: "center",
            margin: "20px",
          }}
        >
          {getTranslation(
            isFarmTypeOpen ? "polyhouse.noPlot" : "polyhouse.noPolyhouse"
          )}
        </span>
      )}

      <div className="grid-container">
        {!loading &&
          polyhouses.map((polyhouse: Polyhouse, i: number) => (
            <div key={i} className="grid-item">
              <Card
                title={polyhouse?.name}
                bordered={false}
                className="inside-main-card cursor_pointer shadow-box"
                onClick={() => handleOnClick(polyhouse)}
              >
                <div>
                  <Fields
                    info={[
                      {
                        label: `${getTranslation("global.area")}`,
                        value: (
                          <span>
                            {polyhouse.polyhouseArea ? (
                              <span style={{ display: "flex", gap: "5px" }}>
                                {polyhouse.polyhouseArea}
                                <div>{getTranslation("global.sqMeter")}</div>
                              </span>
                            ) : (
                              "-"
                            )}
                          </span>
                        ),
                      },
                      {
                        label: getTranslation(
                          "farm.createFarm.polyhouse.climateContol"
                        ),
                        value: (
                          <span>
                            {polyhouse.climateContol ? (
                              <span>{polyhouse.climateContol}</span>
                            ) : (
                              "-"
                            )}
                          </span>
                        ),
                      },
                      {
                        label: `${getTranslation("farm.deviceStatus")}`,
                        value: (
                          <span style={{ textWrap: "nowrap" }}>
                            {selectedFarm &&
                              deviceValue(
                                selectedFarm.device,
                                selectedFarm.deviceIds
                              )}
                          </span>
                        ),
                      },
                      {
                        label: getTranslation("global.lifeCycleStatus"),
                        value:
                          polyhouse.activeLifeCycles &&
                          polyhouse.activeLifeCycles > 0
                            ? isActiveLifeCycle(LIFECYCLE_INDICATOR.ACTIVE)
                            : isActiveLifeCycle(LIFECYCLE_INDICATOR.IN_ACTIVE),
                      },
                    ]}
                  />
                </div>
              </Card>
            </div>
          ))}
      </div>
    </div>
  );
};

export default PolyhouseCard;
