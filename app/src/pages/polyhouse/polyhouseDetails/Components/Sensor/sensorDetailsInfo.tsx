import { Parameter, Sensor } from "@/pages/polyhouse/types";
import { getSensorUnit } from "@/pages/polyhouse/utills";
import { isSensorDefective } from "@/pages/polyhouse/utils";
import { getTranslation } from "@/translation/i18n";
import Fields from "@/utilities/fields/field";
import moment from "moment";

const SensorDetailsInfo = ({
  parameter,
  sensor,
}: {
  parameter: Parameter;
  sensor: Sensor;
}) => {
  return (
    <div>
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
                  <div>
                    {!parameter?.currentValue && "-"}
                    {parameter?.currentValue &&
                      !isSensorDefective(
                        parameter.parameterId,
                        Number(parameter.currentValue)
                      ) && (
                        <div>
                          {parameter.currentValue}{" "}
                          {getSensorUnit(parameter.unit)}
                        </div>
                      )}

                    {parameter?.currentValue &&
                      isSensorDefective(
                        parameter.parameterId,
                        Number(parameter.currentValue)
                      ) && (
                        <span style={{ color: "red" }}>
                          {getTranslation("global.defective")}
                        </span>
                      )}
                  </div>
                  {/* {parameter.currentValue ? (
                    <div>
                      {parameter.isGraph ? (
                        <div>
                          {parameter.currentValue}{" "}
                          {getSensorUnit(parameter.unit)}
                        </div>
                      ) : (
                        <>{getComponentStatusLabel(parameter.currentValue)}</>
                      )}
                    </div>
                  ) : (
                    "-"
                  )} */}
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
              label: getTranslation("polyhouse.addSensor.minValue"),
              value: (
                <span>
                  {parameter.minValue ? (
                    <div>
                      {parameter.minValue} {getSensorUnit(parameter.unit)}
                    </div>
                  ) : (
                    "-"
                  )}
                </span>
              ),
            },
            {
              label: getTranslation("polyhouse.addSensor.maxValue"),
              value: (
                <span>
                  {parameter.maxValue ? (
                    <div>
                      {parameter.maxValue} {getSensorUnit(parameter.unit)}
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

export default SensorDetailsInfo;
