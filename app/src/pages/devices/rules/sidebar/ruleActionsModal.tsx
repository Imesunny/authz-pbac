import Modal from "@/components/ui/modal";
import React, { useEffect, useState } from "react";
import AddRuleControlTab from "../addRuleControlTab";
import Form, { useForm } from "@/components/common/form";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import { ActionType, Device, Rule } from "../../types";
import dayjs from "dayjs";
import { DeviceType } from "../../utills";
import { convertSeconds } from "@/utilities/time";
import DeviceActions from "@/redux/device/action";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FarmSelectors from "@/redux/farm/farmSelectors";
import FullAlertError from "@/components/common/error/FullAlertError";
import { getTranslation } from "@/translation/i18n";

interface RuleActionsModalProps {
  isModalOpen: boolean;
  onClose: () => void;
  selectedRule: Rule | null;
}

const selectError = makeSelectErrorModel();

const RuleActionsModal: React.FC<RuleActionsModalProps> = ({
  isModalOpen,
  onClose,
  selectedRule,
}) => {
  const dispatch = useAppDispatch();
  const [form] = useForm();

  const [actionValues, setActionValues] = useState<{
    [k: string]: any;
  } | null>(null);

  const [controlsData, setControlsData] = useState<any>(null);
  const [automationList, setAutomationList] = useState<any>([]);

  // const selectedRule = useAppSelector(DeviceSelectors.SelectSelectRules);
  const devices: Device[] | null = useAppSelector(
    DeviceSelectors.SelectDevices
  );

  const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const error = useAppSelector((state) =>
    selectError(state, DeviceActions.UPDATE_RULES_FINISHED, "actions")
  );

  const loading = useAppSelector((state) =>
    requestingSelector(state, [DeviceActions.UPDATE_RULES], "actions")
  );

  const deviceError = useAppSelector((state) =>
    selectError(state, DeviceActions.REQUEST_DEVICES_FINISHED)
  );

  const handleModelClose = () => {
    setAutomationList([]);
    setControlsData(null);
    setActionValues(null);

    onClose();
  };

  useEffect(() => {
    if (!isModalOpen) {
      setAutomationList([]);
      setControlsData(null);
      setActionValues(null);
    }
  }, [isModalOpen]);

  useEffect(() => {
    if (
      devices &&
      devices.length > 0 &&
      selectedRule &&
      automationList.length === 0
    ) {
      const listOfControlsObj: any = {};

      devices.forEach((device) => {
        if (device.type === DeviceType.DOSING_TYPE) {
          const gpios = device.settings.gpios;

          Object.keys(gpios).forEach((gpio) => {
            const control = gpios[gpio].control;

            listOfControlsObj[control.controlId] = gpio;
          });
        }
      });

      const automationListObj: any = {};
      const automations: any = [];

      selectedRule.actions.forEach(
        (action: {
          type: ActionType;
          config: { controlId: string; isOn: boolean; duration: number };
        }) => {
          if (action.type === ActionType.AUTOMATION) {
            const time = convertSeconds(action.config.duration);

            automationListObj[listOfControlsObj[action.config.controlId]] = {
              isOn: action.config.isOn ? "ON" : "OFF",
              controlId: action.config.controlId,
              duration: `${time.hours}:${time.minutes}:${time.seconds}`,
            };

            automations.push(action);
          }
        }
      );

      setAutomationList(automations);
      setControlsData(automationListObj);
    }
  }, [devices, selectedRule]);

  const handleSubmit = () => {
    form.validateFields().then(() => {
      const config = actionValues
        ? [...Object.values(actionValues).flat()]
        : [...automationList];

      const notificationConfig = {
        channels: form.getFieldValue("channels"),
        subscribers: form.getFieldValue("subscribers"),
        periodicity:
          form.getFieldValue("periodicity").hour() * 3600 +
          form.getFieldValue("periodicity").minute() * 60 +
          form.getFieldValue("periodicity").second(),
      };

      config.push({
        type: "NOTIFICATION",
        isActive: true,
        config: notificationConfig,
      });

      const payload = {
        actions: config,
      };

      if (selectedRule)
        dispatch(
          DeviceActions.updateRules(
            "actions",
            selectedRule.ruleId,
            payload,
            handleModelClose
          )
        );
    });
  };

  useEffect(() => {
    if (!deviceError && currentFarmId) dispatch(DeviceActions.fetchDevices());
  }, [currentFarmId]);

  useEffect(() => {
    if (isModalOpen && selectedRule && selectedRule.actions) {
      const details = selectedRule.actions.find(
        (action: { type: ActionType }) =>
          action.type === ActionType.NOTIFICATION
      );

      const time = convertSeconds(details.config.periodicity);

      form.setFieldValue("channels", details.config.channels);
      form.setFieldValue("subscribers", details.config.subscribers);

      form.setFieldValue(
        "periodicity",
        dayjs().hour(time.hours).minute(time.minutes).second(time.seconds)
      );
    }
  }, [isModalOpen, selectedRule]);

  return (
    <Modal
      title={getTranslation("rule.action")}
      open={isModalOpen}
      okText={getTranslation("global.save")}
      cancelText={getTranslation("global.cancel")}
      onCancel={handleModelClose}
      onOk={handleSubmit}
      width={1100}
      style={{ top: 20 }}
      destroyOnClose
      confirmLoading={loading}
    >
      {error && <FullAlertError error={error} />}

      <Form form={form}>
        {selectedRule && (
          <AddRuleControlTab
            controlsData={controlsData}
            setStepTwoValues={setActionValues}
            isDeviceDownRule={selectedRule?.conditions ? true : false}
          />
        )}
      </Form>
    </Modal>
  );
};

export default RuleActionsModal;
