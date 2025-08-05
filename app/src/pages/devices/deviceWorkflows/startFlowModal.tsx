import { FormItem } from "@/components/common/form";
import Select from "@/components/ui/select";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import DeviceActions from "@/redux/device/action";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import FarmSelectors from "@/redux/farm/farmSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { Form, Modal } from "antd";
import { useForm } from "antd/lib/form/Form";
import React, { useEffect, useState } from "react";
import { Device, equipmentMap } from "../types";

interface StartFlowModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSubmit: (values: {
    id: string;
    label: string;
    componentId: string;
  }) => void;
  mainControl: {
    label: string;
    componentId: string;
    id: string;
  };
}

const StartFlowModal: React.FC<StartFlowModalProps> = ({
  isVisible,
  onClose,
  onSubmit,
  mainControl,
}) => {
  const dispatch = useAppDispatch();

  const [form] = useForm();

  const deviceConfig = useAppSelector(DeviceSelectors.SelectDeviceConfig);

  const [controls, setControls] = useState<
    { value: string; label: string; componentId: string }[]
  >([]);
  const devices: Device[] = useAppSelector(DeviceSelectors.SelectDevices) || [];

  const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const deviceLoading = useAppSelector((state) =>
    requestingSelector(state, [DeviceActions.REQUEST_DEVICES])
  );

  const handleSubmit = () => {
    form
      .validateFields()
      .then((values) => {
        const selectMainControl = controls.find(
          (control) => control.value === values.mainControl
        );

        onSubmit({
          id: values.mainControl,
          label: selectMainControl?.label || "",
          componentId: selectMainControl?.componentId || "",
        });
        form.resetFields();
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (deviceConfig && deviceConfig?.gpios) {
      const gpioControls = [];

      for (const key in deviceConfig.gpios) {
        const gpio = deviceConfig.gpios[key];
        if (!gpio.control) continue;

        gpioControls.push({
          value: gpio.control.controlId,
          label: gpio.control.label
            ? `${gpio.control.label} (${
                equipmentMap[
                  gpio?.control?.componentId as keyof typeof equipmentMap
                ]
              })`
            : key,
          componentId: gpio.control.componentId,
        });
      }

      setControls(gpioControls);
    }
  }, [deviceConfig]);

  useEffect(() => {
    if (currentFarmId && devices.length === 0)
      dispatch(DeviceActions.fetchDevices());
  }, [currentFarmId]);

  useEffect(() => {
    if (mainControl.id) {
      form.setFieldValue("mainControl", mainControl.id);
    }
  }, [mainControl]);

  return (
    <Modal
      title="Configure Workflow Trigger"
      open={isVisible}
      onCancel={onClose}
      onOk={handleSubmit}
      okText="Save"
      destroyOnClose
    >
      <Form form={form} layout="vertical" requiredMark="optional">
        <FormItem
          name="mainControl"
          label="Main Control"
          rules={[
            {
              required: true,
              message: "Please select a main control",
            },
          ]}
        >
          <Select
            placeholder="Select main control"
            options={controls}
            className="full-width-select"
            loading={deviceLoading}
          />
        </FormItem>
      </Form>
    </Modal>
  );
};

export default StartFlowModal;
