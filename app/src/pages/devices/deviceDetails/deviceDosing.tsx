import Button from "@/components/common/button";
import { FormItem } from "@/components/common/form";
import Input from "@/components/common/input";
import Card from "@/components/ui/card";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import DeviceActions from "@/redux/device/action";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import Fields from "@/utilities/fields/field";
import { Divider, Radio } from "antd";
import { useState } from "react";
import { FiEdit2 } from "react-icons/fi";
import { useParams } from "react-router-dom";
import "../style.scss";
import { getTranslation } from "@/translation/i18n";

const DeviceDosingECPH = () => {
  const dispatch = useAppDispatch();
  const param = useParams();

  const [isECDayNightSame, setIsECDayNight] = useState(false);
  const [isECEditable, setIsECEditable] = useState(false);
  const [isPHEditable, setIsPHEditable] = useState(false);

  const [ecDosingData, setECDosingData] = useState({
    daySetPoint: 0,
    nightSetPoint: 0,
    sameSetPoint: 0,
  });

  const [phSetPoint, setPhSetPoint] = useState(0);

  const updateLoading = useAppSelector((state) =>
    requestingSelector(state, [DeviceActions.UPDATE_DEVICE_CONFIG])
  );

  const deviceConfig = useAppSelector(DeviceSelectors.SelectDeviceConfig);

  const handleOpenCloseECUpdate = () => {
    setIsECEditable(!isECEditable);

    if (deviceConfig?.dosing) {
      setECDosingData({
        daySetPoint: deviceConfig?.dosing?.EC?.daySetPoint,
        nightSetPoint: deviceConfig?.dosing?.EC?.nightSetPoint,
        sameSetPoint:
          deviceConfig?.dosing?.EC?.daySetPoint ===
          deviceConfig?.dosing?.EC?.nightSetPoint
            ? deviceConfig?.dosing?.EC?.daySetPoint
            : 0,
      });
    }
  };
  const handleOpenClosePHUpdate = () => {
    setIsPHEditable(!isPHEditable);

    if (deviceConfig?.dosing) {
      setPhSetPoint(deviceConfig?.dosing?.PH?.setPoint);
    }
  };

  const handleChangeECDayAndNight = () => {
    setIsECDayNight(!isECDayNightSame);
  };

  const handleChangeECSetPoint = (value: string, name: string) => {
    setECDosingData({
      ...ecDosingData,
      [name]: value,
    });
  };

  const handleSubmit = (type: "EC" | "PH") => {
    const payload: any = {};

    if (type === "EC") {
      payload.daySetPoint = isECDayNightSame
        ? +ecDosingData.sameSetPoint
        : +ecDosingData.daySetPoint;
      payload.nightSetPoint = isECDayNightSame
        ? +ecDosingData.sameSetPoint
        : +ecDosingData.nightSetPoint;
    }

    if (type === "PH") {
      payload.setPoint = +phSetPoint;
    }

    dispatch(
      DeviceActions.updateDeviceConfig(
        param.deviceId as string,
        {
          dosing: {
            [type]: payload,
          },
        },
        () => {
          if (isECEditable) {
            handleOpenCloseECUpdate();
          }
          if (isPHEditable) {
            handleOpenClosePHUpdate();
          }
        }
      )
    );
  };

  return (
    <Card
      title={getTranslation("device.ecPhDosing")}
      style={{ marginTop: "15px" }}
    >
      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}
      >
        <Card
          title={getTranslation("device.ecDosing")}
          extra={
            <FiEdit2
              className="cursor_pointer"
              onClick={handleOpenCloseECUpdate}
            />
          }
        >
          {!isECEditable ? (
            <Fields
              info={[
                {
                  label: getTranslation("device.daySetPoint"),
                  value: deviceConfig?.dosing?.EC?.daySetPoint ?? 0,
                },
                {
                  label: getTranslation("device.nightSetPoint"),
                  value: deviceConfig?.dosing?.EC?.nightSetPoint ?? 0,
                },
              ]}
            />
          ) : (
            <>
              <FormItem
                label={getTranslation("device.ecDay&Night")}
                layout="vertical"
              >
                <Radio
                  checked={isECDayNightSame}
                  onChange={handleChangeECDayAndNight}
                >
                  {getTranslation("device.same")}
                </Radio>
                <Radio
                  checked={!isECDayNightSame}
                  onChange={handleChangeECDayAndNight}
                >
                  {getTranslation("device.different")}
                </Radio>
              </FormItem>

              <div style={{ marginTop: "20px" }}>
                {isECDayNightSame ? (
                  <Input
                    label={getTranslation("device.setPoint")}
                    placeholder={getTranslation("device.setPointPlaceholder")}
                    type="number"
                    value={ecDosingData.sameSetPoint}
                    onChange={(e) =>
                      handleChangeECSetPoint(e.target.value, "sameSetPoint")
                    }
                  />
                ) : (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "10px",
                    }}
                  >
                    <Input
                      type="number"
                      label={getTranslation("device.daySetPoint")}
                      placeholder={getTranslation(
                        "device.daySetPointPlaceholder"
                      )}
                      value={ecDosingData.daySetPoint}
                      onChange={(e) =>
                        handleChangeECSetPoint(e.target.value, "daySetPoint")
                      }
                    />
                    <Input
                      type="number"
                      label={getTranslation("device.nightSetPoint")}
                      placeholder={getTranslation(
                        "device.nightSetPointPlaceholder"
                      )}
                      value={ecDosingData.nightSetPoint}
                      onChange={(e) =>
                        handleChangeECSetPoint(e.target.value, "nightSetPoint")
                      }
                    />
                  </div>
                )}
              </div>
              {isECEditable && (
                <>
                  <Divider />
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      gap: "5px",
                    }}
                  >
                    <Button
                      type="default"
                      onClick={handleOpenCloseECUpdate}
                      label={getTranslation("global.cancel")}
                      style={{ padding: "0", width: "80px" }}
                    />
                    <Button
                      onClick={() => handleSubmit("EC")}
                      label={getTranslation("global.sync")}
                      style={{ padding: "0", width: "80px" }}
                      loading={updateLoading}
                      disabled={
                        isECDayNightSame
                          ? !Boolean(ecDosingData.sameSetPoint)
                          : !Boolean(ecDosingData.daySetPoint) ||
                            !Boolean(ecDosingData.nightSetPoint)
                      }
                    />
                  </div>
                </>
              )}
            </>
          )}
        </Card>
        <Card
          title={getTranslation("device.phDosing")}
          extra={
            <FiEdit2
              className="cursor_pointer"
              onClick={handleOpenClosePHUpdate}
            />
          }
        >
          <Fields
            info={[
              {
                label: getTranslation("device.setPoint"),
                value: !isPHEditable ? (
                  deviceConfig?.dosing?.PH?.setPoint ?? 0
                ) : (
                  <Input
                    placeholder={getTranslation("device.setPointPlaceholder")}
                    value={phSetPoint}
                    type="number"
                    onChange={(e) => setPhSetPoint(+e.target.value)}
                  />
                ),
              },
            ]}
          />

          {isPHEditable && (
            <>
              <Divider />
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "5px",
                }}
              >
                <Button
                  type="default"
                  onClick={handleOpenClosePHUpdate}
                  label={getTranslation("global.cancel")}
                  style={{ padding: "0", width: "80px" }}
                />
                <Button
                  label={getTranslation("global.sync")}
                  style={{ padding: "0", width: "80px" }}
                  onClick={() => handleSubmit("PH")}
                  loading={updateLoading}
                  disabled={!Boolean(phSetPoint)}
                />
              </div>
            </>
          )}
        </Card>
      </div>
    </Card>
  );
};

export default DeviceDosingECPH;
