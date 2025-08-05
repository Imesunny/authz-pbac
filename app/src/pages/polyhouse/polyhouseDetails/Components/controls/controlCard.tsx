import { NoImage } from "@/assets/images";
import Select from "@/components/ui/select";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { equipmentMap, GPIOIcon } from "@/pages/devices/types";
import { Control } from "@/pages/polyhouse/types";
import PolyhouseActions from "@/redux/polyhouse/action";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import EllipsisedName from "@/utilities/ellipsisedName";
import Fields from "@/utilities/fields/field";
import { addSpaceBetweenStringAndNumber } from "@/utilities/regex";
import { Divider, Form, Switch, TimePicker } from "antd";
import dayjs from "dayjs";
import { useState } from "react";
import "./style.scss";

interface ControlCardProps {
  data: Control;
  isRuleAttached?: boolean;
  editingValues?: {
    [k: string]: {
      isOn?: boolean | string;
      controlId: string;
      duration?: string;
    };
  };
  setEditingValues?: (p: any) => void;
}
const ControlCard = ({
  data,
  isRuleAttached,
  editingValues,
  setEditingValues,
}: ControlCardProps) => {
  const dispatch = useAppDispatch();
  const [isRunning, setIsRunning] = useState(data.active);
  const loading = useAppSelector((state) =>
    requestingSelector(state, [PolyhouseActions.UPDATE_CONTROL_VALUE])
  );

  const handleToggle = () => {
    dispatch(
      PolyhouseActions.updateControl(
        {
          control: {
            active: !isRunning,
            gpio: data.gpio,
            deviceId: data.deviceId,
          },
          schedule: {
            startTime: data.startTime,
            endTime: data.endTime,
          },
        },
        data.controlId,
        (result: any) => {
          setIsRunning(result.active);
        }
      )
    );
  };

  const Icon =
    data.componentId &&
    typeof data.componentId === "number" &&
    GPIOIcon[data.componentId as keyof typeof GPIOIcon]
      ? GPIOIcon[data.componentId as keyof typeof GPIOIcon]
      : NoImage;

  if (isRuleAttached)
    return (
      <div className="setFormMarginZero">
        <div
          style={{
            background: "white",
            borderRadius: "10px",
            boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
            padding: "20px",
            maxWidth: "100%",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <div style={{ flex: 1 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "10px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <Icon className="gpioIcon" />

                <EllipsisedName
                  name={
                    equipmentMap[data.componentId as keyof typeof equipmentMap]
                  }
                  width="160px"
                />
              </div>
              <div>
                <h5 style={{ textTransform: "uppercase" }}>
                  {addSpaceBetweenStringAndNumber(data.gpio)}
                </h5>
              </div>
            </div>
            <Divider style={{ margin: "10px 0px" }} />
            <Fields
              style={{ alignItems: "center" }}
              info={[
                {
                  label: getTranslation("global.location"),
                  value: data.areaName || "-",
                },
                {
                  label: getTranslation("global.value"),
                  value: (
                    <Form.Item>
                      <Select
                        style={{
                          height: "30px !important",
                        }}
                        placeholder={getTranslation("global.selectValue")}
                        options={[
                          { value: "ON", label: "ON" },
                          { value: "OFF", label: "OFF" },
                        ]}
                        value={
                          editingValues?.[data.gpio]
                            ? editingValues[data.gpio]?.isOn
                            : null
                        }
                        allowClear
                        onChange={(e) => {
                          if (!e) {
                            const editingValuesObj = { ...editingValues };
                            delete editingValuesObj[data.gpio];
                            setEditingValues &&
                              setEditingValues(editingValuesObj);
                          } else {
                            const updatedValues = {
                              ...editingValues,
                              [data.gpio as string]: {
                                ...editingValues?.[data.gpio as string],
                                isOn: e,
                                controlId: data.controlId,
                              },
                            };
                            setEditingValues && setEditingValues(updatedValues);
                          }
                        }}
                      />
                    </Form.Item>
                  ),
                },
                {
                  label: getTranslation("global.duration"),
                  value: (
                    <Form.Item>
                      <TimePicker
                        style={{ width: "100%", borderRadius: "6px" }}
                        value={
                          editingValues && editingValues?.[data.gpio]?.duration
                            ? dayjs(
                                editingValues[data.gpio].duration,
                                "HH:mm:ss"
                              )
                            : null
                        }
                        onChange={(_, dateString) => {
                          const updatedValues = {
                            ...editingValues,
                            [data.gpio as string]: {
                              ...editingValues?.[data.gpio as string],
                              controlId: data.controlId,
                              duration: Array.isArray(dateString)
                                ? dateString[0]
                                : dateString,
                            },
                          };
                          setEditingValues && setEditingValues(updatedValues);
                        }}
                        placeholder={getTranslation("global.selectTime")}
                      />
                    </Form.Item>
                  ),
                },
              ]}
            />
          </div>
        </div>
      </div>
    );
  return (
    <div>
      <div className="fan-system">
        <div>
          <div style={{ marginBottom: "10px" }}>
            <EllipsisedName
              name={equipmentMap[data.componentId as keyof typeof equipmentMap]}
              width="120px"
              style={{
                color: "black",
                fontSize: "16px",
                fontWeight: 600,
              }}
            />
            <h5>{addSpaceBetweenStringAndNumber(data.gpio)}</h5>
          </div>
          <Switch
            loading={loading}
            checked={isRunning}
            onChange={handleToggle}
          />
        </div>

        <Icon className="gpioComponentIcon" />
      </div>
    </div>
  );
};
export default ControlCard;
