import Form, { useForm } from "@/components/common/form";
import Input from "@/components/common/input";
import Modal from "@/components/ui/modal";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import DeviceActions from "@/redux/device/action";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import React, { useEffect } from "react";
import { IoIosInformationCircleOutline } from "react-icons/io";
import { useParams } from "react-router-dom";

interface IrrigationUpdateModalProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  data: any;
  irrigationName: string;
}

const IrrigationUpdateModal: React.FC<IrrigationUpdateModalProps> = ({
  isOpen,
  setIsOpen,
  data,
  irrigationName,
}) => {
  const dispatch = useAppDispatch();
  const param = useParams();

  const [runTimeForm] = useForm();
  const [everyForm] = useForm();

  const loading = useAppSelector((state) =>
    requestingSelector(state, [DeviceActions.UPDATE_DEVICE_CONFIG])
  );

  const handleSetData = () => {
    const [runDays, runHrs, runMins] = data.duration.split(":");
    const [everyHrs, everyMins, everySec] = data.interval.split(":");

    runTimeForm.setFields([
      {
        name: "days",
        value: runDays,
      },
      {
        name: "hrs",
        value: runHrs,
      },
      {
        name: "mins",
        value: runMins,
      },
    ]);

    everyForm.setFields([
      {
        name: "hrs",
        value: everyHrs,
      },
      {
        name: "mins",
        value: everyMins,
      },
      {
        name: "sec",
        value: everySec,
      },
    ]);
  };

  const handleModalClose = () => {
    everyForm.resetFields();
    runTimeForm.resetFields();
    setIsOpen(false);
  };

  const handleSubmit = () => {
    Promise.all([
      runTimeForm.validateFields(),
      everyForm.validateFields(),
    ]).then(() => {
      const payload = {
        duration: `${runTimeForm.getFieldValue(
          "days"
        )}:${runTimeForm.getFieldValue("hrs")}:${runTimeForm.getFieldValue(
          "mins"
        )}`,
        interval: `${everyForm.getFieldValue("hrs")}:${everyForm.getFieldValue(
          "mins"
        )}:${everyForm.getFieldValue("sec")}`,
      };

      dispatch(
        DeviceActions.updateDeviceConfig(
          param.deviceId as string,
          {
            irrigationStations: {
              [irrigationName]: payload,
            },
          },
          handleModalClose
        )
      );
    });
  };

  useEffect(() => {
    if (data) {
      handleSetData();
    }
  }, [data]);

  return (
    <Modal
      title={getTranslation("device.settings")}
      open={isOpen}
      onCancel={() => setIsOpen(false)}
      okText={getTranslation("global.save")}
      cancelText={getTranslation("global.cancel")}
      onOk={handleSubmit}
      confirmLoading={loading}
    >
      <Form form={runTimeForm}>
        <div className="run-time-input-container">
          <Input
            label={getTranslation("device.days")}
            placeholder={getTranslation("device.days")}
            name="days"
            rules={[
              {
                required: true,
                message: getTranslation("device.daysError"),
              },
            ]}
            type="number"
          />
          <Input
            label={getTranslation("device.hrs")}
            name="hrs"
            placeholder={getTranslation("device.hrs")}
            rules={[
              {
                required: true,
                message: getTranslation("device.hrsPlaceholder"),
              },
            ]}
            type="number"
          />
          <Input
            label={getTranslation("device.mins")}
            placeholder={getTranslation("device.mins")}
            name="mins"
            rules={[
              {
                required: true,
                message: getTranslation("device.minsPlaceholder"),
              },
            ]}
            type="number"
          />
        </div>

        <div className="irrigation-field-info-container">
          <IoIosInformationCircleOutline fontSize={12} />
          <p className="irrigation-field-info">
            {getTranslation("device.setDurationInfo")}
          </p>
        </div>
      </Form>

      <Form form={everyForm}>
        <div className="run-time-input-container">
          <Input
            label={getTranslation("device.hrs")}
            placeholder={getTranslation("device.hrs")}
            name="hrs"
            rules={[
              {
                required: true,
                message: getTranslation("device.hrsPlaceholder"),
              },
            ]}
            type="number"
          />
          <Input
            label={getTranslation("device.mins")}
            placeholder={getTranslation("device.mins")}
            name="mins"
            rules={[
              {
                required: true,
                message: getTranslation("device.minsPlaceholder"),
              },
            ]}
            type="number"
          />
          <Input
            label={getTranslation("device.sec")}
            placeholder={getTranslation("device.sec")}
            name="sec"
            rules={[
              {
                required: true,
                message: getTranslation("device.secError"),
              },
            ]}
            type="number"
          />
        </div>

        <div className="irrigation-field-info-container">
          <IoIosInformationCircleOutline fontSize={12} />
          <p className="irrigation-field-info">
            {getTranslation("device.timeIntervalIrrigationStatus")}
          </p>
        </div>
      </Form>
    </Modal>
  );
};

export default IrrigationUpdateModal;
