import FullAlertError from "@/components/common/error/FullAlertError";
import Form, { useForm } from "@/components/common/form";
import Input from "@/components/common/input";
import Modal from "@/components/ui/modal";
import Select from "@/components/ui/select";
import { useAppSelector } from "@/hooks/redux";
import DeviceActions from "@/redux/device/action";
import { removeByActionType } from "@/redux/error/errorAction";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import { Col, Row, Form as AntdForm } from "antd";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";

const selectError = makeSelectErrorModel();

interface DosingConfigrationModalProps {
  dosingChannel: { [k: string]: string } | null;
  isModalOpen: boolean;
  handleCancel: () => void;
  handleModalDone: (values: { [k: string]: string }) => void;
}

const DosingConfigrationModal = ({
  dosingChannel,
  isModalOpen,
  handleCancel,
  handleModalDone,
}: DosingConfigrationModalProps) => {
  const dispatch = useDispatch();
  const [form] = useForm();
  const [labelValue, setLabelValue] = useState("");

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
    dispatch(removeByActionType(DeviceActions.UPDATE_DEVICE_CONFIG_FINISHED));
    form.resetFields();
    setLabelValue("");
    if (dosingChannel && dosingChannel.label) {
      setLabelValue(dosingChannel.label);
      form.setFieldValue("label", dosingChannel.label);
    }
    if (dosingChannel && dosingChannel.nutrientType) {
      form.setFieldValue("nutrientType", dosingChannel.nutrientType);
    }
    if (dosingChannel && dosingChannel.status) {
      form.setFieldValue("status", dosingChannel.status);
    }
  }, [isModalOpen]);

  return (
    <div>
      {dosingChannel && (
        <Modal
          title={`Configure ${labelValue || dosingChannel.name}`}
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
                  <Input
                    label={"Label"}
                    name={`label`}
                    placeholder={"Enter the label"}
                    onChange={(e) => setLabelValue(e.target.value)}
                    rules={[
                      {
                        max: 5,
                        message: `only 5 character allowed`,
                      },
                    ]}
                  />
                </div>
              </Col>

              <Col span={24}>
                <div style={{ marginBottom: "25px" }}>
                  <AntdForm.Item label={`Nutrient Type`} name={`nutrientType`}>
                    <Select
                      placeholder={"Select the nutrient type"}
                      options={[
                        { value: "EC", label: "EC" },
                        { value: "PH", label: "PH" },
                      ]}
                    />
                  </AntdForm.Item>
                </div>
              </Col>

              <Col span={24}>
                <div style={{ marginBottom: "25px" }}>
                  <AntdForm.Item label={`Status`} name={`status`}>
                    <Select
                      placeholder={"Select the status"}
                      options={[
                        { value: "Enabled", label: "Enabled" },
                        { value: "Disabled", label: "Disabled" },
                      ]}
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

export default DosingConfigrationModal;
