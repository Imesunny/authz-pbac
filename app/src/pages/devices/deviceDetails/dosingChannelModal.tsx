import FullAlertError from "@/components/common/error/FullAlertError";
import Form, { useForm } from "@/components/common/form";
import Modal from "@/components/ui/modal";
import Select from "@/components/ui/select";
import { useAppSelector } from "@/hooks/redux";
import DeviceActions from "@/redux/device/action";
import { removeByActionType } from "@/redux/error/errorAction";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import { Col, Row, Form as AntdForm } from "antd";
import { useEffect } from "react";
import { useDispatch } from "react-redux";

const selectError = makeSelectErrorModel();

interface DosingChannelConfigrationModalProps {
  dosingChannel: { [k: string]: string } | null;
  isModalOpen: boolean;
  handleCancel: () => void;
  handleModalDone: (values: { [k: string]: string }) => void;
}

const DosingChannelConfigrationModal = ({
  dosingChannel,
  isModalOpen,
  handleCancel,
  handleModalDone,
}: DosingChannelConfigrationModalProps) => {
  const [form] = useForm();
  const dispatch = useDispatch();

  const error = useAppSelector((state) =>
    selectError(state, DeviceActions.UPDATE_DEVICE_CONFIG_FINISHED)
  );

  const handleOk = () => {
    form
      .validateFields()
      .then((values) => {
        handleModalDone(values);
      })
      .catch(() => {});
  };

  useEffect(() => {
    form.resetFields();
    dispatch(removeByActionType(DeviceActions.UPDATE_DEVICE_CONFIG_FINISHED));

    if (dosingChannel && dosingChannel.time) {
      form.setFieldValue("time", dosingChannel.time);
    }
    if (dosingChannel && dosingChannel.interval) {
      form.setFieldValue("interval", dosingChannel.interval);
    }
  }, [isModalOpen]);

  const generateOptions = (max: number) => {
    return Array.from({ length: max }, (_, i) => ({
      value: (i + 1).toString(),
      label: (i + 1).toString(),
    }));
  };

  const minuteOptions = generateOptions(60);
  const secondOptions = generateOptions(60);

  return (
    <div>
      {dosingChannel && (
        <Modal
          title={`Set ${dosingChannel.label || dosingChannel.name}`}
          open={isModalOpen}
          onCancel={handleCancel}
          onOk={handleOk}
          okText={`Done`}
          // onClose={handleCancel}
          className="modal"
        >
          {error && <FullAlertError error={error} />}
          <Form form={form} layout="vertical" style={{ marginTop: "20px" }}>
            <Row gutter={24}>
              <Col span={24}>
                <div style={{ marginBottom: "25px" }}>
                  <AntdForm.Item label={`Dose time (in seconds)`} name={`time`}>
                    <Select
                      placeholder={"Select the dose time"}
                      options={secondOptions}
                    />
                  </AntdForm.Item>
                </div>
              </Col>

              <Col span={24}>
                <div style={{ marginBottom: "25px" }}>
                  <AntdForm.Item
                    label={`Dose interval time (in minutes)`}
                    name={`interval`}
                  >
                    <Select
                      placeholder={"Select the dose interval time"}
                      options={minuteOptions}
                    />
                  </AntdForm.Item>
                </div>
              </Col>
            </Row>
          </Form>
        </Modal>
      )}
    </div>
  );
};

export default DosingChannelConfigrationModal;
