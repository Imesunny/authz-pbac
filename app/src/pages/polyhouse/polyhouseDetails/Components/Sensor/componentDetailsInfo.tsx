import FullAlertError from "@/components/common/error/FullAlertError";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import {
  componentUpdatePayload,
  Parameter,
  Sensor,
} from "@/pages/polyhouse/types";
import { getSensorUnit } from "@/pages/polyhouse/utills";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import PolyhouseActions from "@/redux/polyhouse/action";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import Fields from "@/utilities/fields/field";
import { Switch } from "antd";
import moment from "moment";

const selectError = makeSelectErrorModel();

const ComponentDetailsInfo = ({
  parameter,
  sensor,
}: {
  parameter: Parameter;
  sensor: Sensor;
}) => {
  const dispatch = useAppDispatch();

  const loading = useAppSelector((state) =>
    requestingSelector(state, [PolyhouseActions.REQUEST_UPDATE_COMPONENT_VALUE])
  );

  const error = useAppSelector((state) =>
    selectError(state, PolyhouseActions.REQUEST_UPDATE_COMPONENT_VALUE_FINISHED)
  );

  const handleUpdateComponent = (value: boolean) => {
    const payload: componentUpdatePayload = {
      sensorId: sensor.sensorId,
      parameterId: parameter.parameterId,
      payload: {
        currentValue: value ? "1" : "0",
        writeDataType: "string",
      },
    };

    dispatch(PolyhouseActions.updateComponentValue(payload));
  };

  return (
    <div>
      {error && <FullAlertError error={error} />}
      {parameter && (
        <Fields
          info={[
            {
              label: getTranslation("global.name"),
              value: (
                <span>
                  <div>{parameter.uiLabel}</div>
                </span>
              ),
            },
            {
              label: getTranslation("global.description"),
              value: (
                <span>
                  <div>{parameter.description}</div>
                </span>
              ),
            },
            {
              label: getTranslation(
                "polyhouse.polyhouseDetails.sensorDetails.currentValues"
              ),
              value: (
                <span>
                  {parameter.currentValue ? (
                    <div>
                      {parameter.isGraph ? (
                        <div>
                          {parameter.currentValue}{" "}
                          {getSensorUnit(parameter.unit)}
                        </div>
                      ) : (
                        <>
                          <Switch
                            loading={loading}
                            checkedChildren={getTranslation("global.on")}
                            unCheckedChildren={getTranslation("global.off")}
                            checked={
                              parameter.currentValue === "1" ? true : false
                            }
                            onChange={handleUpdateComponent}
                          />
                        </>
                      )}
                    </div>
                  ) : (
                    "-"
                  )}
                </span>
              ),
            },
            {
              label: getTranslation(
                "polyhouse.polyhouseDetails.sensorDetails.defaultValue"
              ),
              value: (
                <span>
                  {parameter.defaultValue ? (
                    <div>
                      {parameter.defaultValue} {getSensorUnit(parameter.unit)}
                    </div>
                  ) : (
                    "-"
                  )}
                </span>
              ),
            },

            {
              label: getTranslation("global.createdDate"),
              value: (
                <span>
                  <div>
                    {moment(new Date(sensor.createdDate)).format("DD-MM-YYYY")}
                  </div>
                </span>
              ),
            },

            {
              label: getTranslation("global.updatedDate"),
              value: (
                <span>
                  <div>
                    {moment(new Date(sensor.updatedDate)).format("DD-MM-YYYY")}
                  </div>
                </span>
              ),
            },
          ]}
        />
      )}
    </div>
  );
};

export default ComponentDetailsInfo;
