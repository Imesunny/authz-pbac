import FullAlertError from "@/components/common/error/FullAlertError";
import Form, { FormItem, useForm } from "@/components/common/form";
import Input from "@/components/common/input";
import TextArea from "@/components/common/input/textArea";
import Modal from "@/components/ui/modal";
import Select from "@/components/ui/select";
import { isHigronicsFarm } from "@/config/consts";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { DeviceWorkflow } from "@/pages/devices/deviceWorkflows/type";
import {
  equipmentMap,
  equipmentOptions,
  ZoneType,
} from "@/pages/devices/types";
import { Polyhouse } from "@/pages/polyhouse/types";
import DeviceActions from "@/redux/device/action";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FarmActions from "@/redux/farm/action";
import FarmSelectors from "@/redux/farm/farmSelectors";
import OnboardingActions from "@/redux/onboarding/action";
import PolyhouseActions from "@/redux/polyhouse/action";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import Fields from "@/utilities/fields/field";
import { Form as AntdForm, Col, Row, TimePicker } from "antd";
import dayjs from "dayjs";

import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import { useEffect, useState } from "react";
import { IoIosCloseCircle, IoMdInformationCircleOutline } from "react-icons/io";
import { useParams } from "react-router-dom";
dayjs.extend(isSameOrAfter);

const selectError = makeSelectErrorModel();

interface GpioPinConfigrationModalProps {
  gpioPin: { [k: string]: string | boolean | any } | null;
  isModalOpen: boolean;
  handleCancel: () => void;
  handleModalDone: (values: { [k: string]: string | boolean }) => void;
  unconfigratedPins: { label: string; value: string }[];
}

const GpioPinConfigrationModal = ({
  gpioPin,
  isModalOpen,
  handleCancel,
  handleModalDone,
  unconfigratedPins,
}: GpioPinConfigrationModalProps) => {
  const dispatch = useAppDispatch();

  const { deviceId } = useParams();

  const [form] = useForm();
  const [labelValue, setLabelValue] = useState("");
  const [deviceName, setDeviceName] = useState<string>("");

  const [scheduleValues, setScheduleValues] = useState<any>({
    startTime: "",
    endTime: "",
  });

  const [stepDetails, setStepDetails] = useState<any>({
    polyhouseId: "",
    zoneId: "",
    nurseryId: "",
  });

  const [workflowList, setWorkflowList] = useState<
    { label: string; value: string }[]
  >([]);

  const polyhouses = useAppSelector(PolyhouseSelectors.SelectPolyhouseOptions);
  const zoneList = useAppSelector(PolyhouseSelectors.SelectZoneOptions);
  const nurseryList = useAppSelector(PolyhouseSelectors.SelectNurseryOptions);
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId)
  );

  const workflows: DeviceWorkflow[] = useAppSelector(
    DeviceSelectors.SelectDenormalizeDeviceWorkflow
  );

  const isFarmTypeOpen = selectedFarm && selectedFarm?.farmType === "OPEN";

  const polyhouseList: Polyhouse[] = useAppSelector(
    PolyhouseSelectors.SelectDenormalizePolyhouse
  );

  const error = useAppSelector((state) =>
    selectError(state, OnboardingActions.UPDATE_GPIO_FINISHED)
  );

  const configError = useAppSelector((state) =>
    selectError(state, DeviceActions.CONFIGURE_GPIO_PIN_FINISHED)
  );

  const loading = useAppSelector((state) =>
    requestingSelector(state, [
      DeviceActions.CONFIGURE_GPIO_PIN,
      OnboardingActions.UPDATE_GPIO,
    ])
  );

  const onSelectZone = (zoneId: string) => {
    setStepDetails({
      ...stepDetails,
      zoneId,
    });
  };

  const onSelectNursery = (nurseryId: string) => {
    setStepDetails({
      ...stepDetails,
      nurseryId,
    });
  };

  const onSelectPolyhouse = (polyhouseId: string) => {
    const polyhouseDetails: Polyhouse | undefined = polyhouseList.find(
      (polyhouse) => polyhouse.polyhouseId === polyhouseId
    );

    dispatch(
      PolyhouseActions.setSelectedPolyhouse(polyhouseDetails as Polyhouse)
    );

    setStepDetails({
      ...stepDetails,
      polyhouseId,
    });
  };

  const handleOk = () => {
    form
      .validateFields()
      .then((values) => {
        handleModalDone({ ...values, ...scheduleValues, gpio: gpioPin?.id });
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (workflows.length > 0 && !workflowList.length) {
      const options = workflows
        .filter((workflow) => workflow.entityId === gpioPin?.controlId)
        .map((workflow) => ({
          label: workflow.name,
          value: workflow.id,
        }));
      setWorkflowList(options);
    } else {
      setWorkflowList([]);
    }
  }, [workflows, gpioPin?.controlId]);

  useEffect(() => {
    form.resetFields();
    setDeviceName("");
    setLabelValue("");
    setStepDetails({ polyhouseId: "", farmId: "", zoneId: "", nurseryId: "" });
    setScheduleValues({
      startTime: "",
      endTime: "",
    });
    dispatch(FarmActions.fetchFarms());

    if (gpioPin) {
      form.setFieldValue("gpio", gpioPin.name);
    }

    if (gpioPin && gpioPin.workflowId) {
      form.setFieldValue("workflowId", gpioPin.workflowId);
    }

    if (gpioPin && gpioPin.label) {
      setLabelValue(typeof gpioPin.label === "string" ? gpioPin.label : "");
      form.setFieldValue("label", gpioPin.label);
    }

    if (gpioPin && gpioPin.componentId != null) {
      setDeviceName(
        equipmentMap[
          Number(gpioPin.componentId) as keyof typeof equipmentMap
        ] || ""
      );
      form.setFieldValue("componentId", gpioPin.componentId);
    }
    if (gpioPin && gpioPin.description) {
      form.setFieldValue("description", gpioPin.description);
    }

    const newScheduleValues = { ...scheduleValues };

    if (gpioPin && gpioPin.startTime) {
      newScheduleValues.startTime = dayjs(
        gpioPin.startTime as string,
        "HH:mm:ss"
      );
      form.setFieldValue(
        "startTime",
        dayjs(gpioPin.startTime as string, "HH:mm:ss")
      );
    }

    if (gpioPin && gpioPin.endTime) {
      newScheduleValues.endTime = dayjs(gpioPin.endTime as string, "HH:mm:ss");
      form.setFieldValue(
        "endTime",
        dayjs(gpioPin.endTime as string, "HH:mm:ss")
      );
    }

    setScheduleValues(newScheduleValues);

    if (gpioPin && gpioPin.polyhouseId) {
      form.setFieldValue(
        "zoneId",
        gpioPin.areaType === ZoneType.ZONE ? gpioPin.areaId : null
      );
      form.setFieldValue("polyhouseId", gpioPin.polyhouseId);
      form.setFieldValue(
        "nurseryId",
        gpioPin.areaType === ZoneType.NURSERY ? gpioPin.areaId : null
      );

      onSelectPolyhouse(gpioPin.polyhouseId as string);

      dispatch(PolyhouseActions.fetchPolyhouses(gpioPin.farmId as string));

      setStepDetails({
        polyhouseId: gpioPin.polyhouseId,
        zoneId: gpioPin.areaType === ZoneType.ZONE ? gpioPin.areaId : "",
        nurseryId: gpioPin.areaType === ZoneType.NURSERY ? gpioPin.areaId : "",
      });
    }
  }, [isModalOpen, gpioPin]);

  useEffect(() => {
    if (selectedFarmId) {
      dispatch(PolyhouseActions.fetchPolyhouses());
    }
  }, [selectedFarmId]);

  useEffect(() => {
    if (selectedFarmId && !workflowList.length && deviceId) {
      dispatch(DeviceActions.requestDeviceWorkflows(deviceId as string));
    }
  }, [selectedFarmId]);

  return (
    <div>
      <Modal
        title="Configure GPIO"
        open={isModalOpen}
        onCancel={handleCancel}
        onOk={handleOk}
        okText={`Done`}
        confirmLoading={loading}
        className="modal"
      >
        {error && <FullAlertError error={error} />}
        {configError && <FullAlertError error={configError} />}
        <Form form={form} layout="vertical" style={{ marginTop: "20px" }}>
          <Row gutter={24}>
            <Col span={24}>
              <div style={{ marginBottom: "25px" }}>
                <AntdForm.Item
                  rules={[
                    {
                      required: true,
                      message: "Please select GPIO",
                    },
                  ]}
                  label={`GPIO`}
                  name={`gpio`}
                >
                  <Select
                    disabled={gpioPin?.id as any}
                    placeholder={"Select the GPIO"}
                    options={unconfigratedPins}
                    onChange={(e) => setDeviceName(e)}
                  />
                </AntdForm.Item>

                <Input
                  label={"Label"}
                  name={`label`}
                  placeholder={"Enter the label"}
                  formStyle={{ margin: "0px", padding: "0px" }}
                  onChange={(e) => setLabelValue(e.target.value)}
                />
                {!labelValue && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                      color: "gray",
                      marginTop: "3px",
                    }}
                  >
                    <IoMdInformationCircleOutline />
                    <p>
                      enter the label that you want to see instead of{" "}
                      {/* {gpioPin.name} */}
                    </p>
                  </div>
                )}
              </div>
            </Col>

            <Col span={24}>
              <div style={{ marginBottom: "25px" }}>
                <AntdForm.Item
                  rules={[
                    {
                      required: true,
                      message: "Please select device",
                    },
                  ]}
                  label={`Device`}
                  name={`componentId`}
                >
                  <Select
                    placeholder={"Select the device"}
                    options={equipmentOptions}
                    onChange={(e) => setDeviceName(e)}
                  />
                </AntdForm.Item>
                {!deviceName && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                      color: "gray",
                      marginTop: "3px",
                    }}
                  >
                    <IoMdInformationCircleOutline />
                    <p>
                      enter the device name that you are connecting to{" "}
                      {/* {gpioPin.name} */}
                    </p>
                  </div>
                )}
              </div>
            </Col>

            {gpioPin && isHigronicsFarm(selectedFarmId) && (
              <Col span={24}>
                <div style={{ marginBottom: "25px" }}>
                  <AntdForm.Item
                    // rules={[
                    //   {
                    //     required: true,
                    //     message: "Please select workflow",
                    //   },
                    // ]}
                    label={`Workflow`}
                    name={`workflowId`}
                  >
                    <Select
                      placeholder={"Select the workflow"}
                      options={workflowList}
                      onChange={(e) => setDeviceName(e)}
                    />
                  </AntdForm.Item>
                </div>
              </Col>
            )}
            <Col span={24}>
              <p className="location-text">GPIO Location</p>
              <div style={{ margin: "10px 0px", width: "50%" }}>
                <Fields
                  info={[
                    {
                      label: getTranslation("global.farm"),
                      value: selectedFarm?.name || "-",
                    },
                  ]}
                />
              </div>
              <div className="gpio-location-container">
                <FormItem
                  label={isFarmTypeOpen ? "Plot" : "Polyhouse"}
                  name="polyhouseId"
                >
                  <Select
                    onChange={onSelectPolyhouse}
                    style={{ width: "100%" }}
                    placeholder={
                      isFarmTypeOpen ? "Select plot" : "Select polyhouse"
                    }
                    options={polyhouses}
                    allowClear={{
                      clearIcon: (
                        <IoIosCloseCircle
                          fontSize={20}
                          style={{
                            marginTop: "-4px",
                            color: "red",
                            marginRight: "10px",
                          }}
                        />
                      ),
                    }}
                  />
                </FormItem>
                <FormItem label="Zone" name="zoneId">
                  <Select
                    onChange={onSelectZone}
                    style={{ width: "100%" }}
                    placeholder="Select Zone"
                    options={zoneList}
                    allowClear={{
                      clearIcon: (
                        <IoIosCloseCircle
                          fontSize={20}
                          style={{
                            marginTop: "-4px",
                            color: "red",
                            marginRight: "10px",
                          }}
                        />
                      ),
                    }}
                    disabled={
                      Boolean(stepDetails.nurseryId) ||
                      !Boolean(stepDetails.polyhouseId)
                    }
                  />
                </FormItem>

                {nurseryList.length > 0 && (
                  <FormItem label="Nursery" name="nurseryId">
                    <Select
                      onChange={onSelectNursery}
                      style={{ width: "100%" }}
                      placeholder="Select Nursery"
                      options={nurseryList}
                      allowClear={{
                        clearIcon: (
                          <IoIosCloseCircle
                            fontSize={20}
                            style={{
                              marginTop: "-4px",
                              color: "red",
                              marginRight: "10px",
                            }}
                          />
                        ),
                      }}
                      disabled={
                        Boolean(stepDetails.zoneId) ||
                        !Boolean(stepDetails.polyhouseId)
                      }
                    />
                  </FormItem>
                )}
              </div>
            </Col>

            <Col span={24}>
              <p className="location-text">Scheduling</p>
              <div className="gpio-location-container">
                <AntdForm.Item
                  label="Start time"
                  name={`startTime`}
                  rules={[
                    {
                      required: true,
                      message: "Please select start time",
                    },
                  ]}
                >
                  <TimePicker
                    style={{ width: "100%" }}
                    placeholder="select start time"
                    use12Hours
                    format="h:mm a"
                    size="large"
                    changeOnScroll
                    defaultOpenValue={dayjs()}
                    needConfirm={false}
                    onChange={(time) => {
                      setScheduleValues({
                        ...scheduleValues,
                        startTime: time,
                      });
                    }}
                  />
                </AntdForm.Item>
                <AntdForm.Item
                  label={"Stop time"}
                  name={`endTime`}
                  rules={[
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        const startTime = getFieldValue("startTime");

                        if (!value) {
                          return Promise.reject("Please select stop time");
                        }

                        if (!startTime) {
                          return Promise.resolve();
                        }

                        const startTimeStr = dayjs(startTime).format("HH:mm");
                        const endTimeStr = dayjs(value).format("HH:mm");

                        if (startTimeStr === endTimeStr) {
                          return Promise.reject(
                            "Start and stop time cannot be the same"
                          );
                        }

                        if (dayjs(value).isBefore(dayjs(startTime))) {
                          return Promise.reject(
                            "Stop time must be greater than start time"
                          );
                        }

                        return Promise.resolve();
                      },
                    }),
                  ]}
                >
                  <TimePicker
                    size="large"
                    placeholder="select stop time"
                    style={{ width: "100%" }}
                    use12Hours
                    format="h:mm a"
                    changeOnScroll
                    defaultOpenValue={dayjs()}
                    needConfirm={false}
                    onChange={(time) => {
                      setScheduleValues({
                        ...scheduleValues,
                        endTime: time,
                      });
                    }}
                    disabled={!Boolean(scheduleValues.startTime)}
                  />
                </AntdForm.Item>
              </div>
            </Col>

            <Col span={24}>
              <div style={{ marginBottom: "25px" }}>
                <TextArea
                  label={getTranslation("device.description")}
                  name={`description`}
                  placeholder={getTranslation("device.descriptionPlaceholder")}
                  formStyle={{ margin: "0px", padding: "0px" }}
                />
              </div>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
};

export default GpioPinConfigrationModal;
