import Button from "@/components/common/button";
import FullAlertError from "@/components/common/error/FullAlertError";
import Form, { useForm } from "@/components/common/form";
import Modal from "@/components/ui/modal";
import Select from "@/components/ui/select";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { removeByActionType } from "@/redux/error/errorAction";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import PreferenceActions from "@/redux/preferences/actions";
import requestingSelector from "@/redux/requesting/requestingSelector";
// import { getTranslation } from "@/translation/i18n";
import { FIELD_LEVEL_EXCEPTION } from "@/utilities/errorExceptions";
import { Col, Form as AntdForm, Row } from "antd";
import { useEffect, useState } from "react";
import { DefaultUnitPreference } from "./types";

const selectError = makeSelectErrorModel();

const AddPreference = () => {
  const dispatch = useAppDispatch();
  const defaultUnitPreferences =
    useAppSelector((state) => state.preferences.defaultUnitPreferences) || [];
  const [form] = useForm();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isActionDispatched, setIsActionDispatched] = useState(false);
  const [selectedParameter, setSelectedParameter] =
    useState<DefaultUnitPreference | null>(null);
  const [defaultUnit, setDefaultUnit] = useState<string>("");

  useEffect(() => {
    dispatch(PreferenceActions.fetchDefaultUnitPreferences());
  }, []);

  const loading = useAppSelector((state) =>
    requestingSelector(state, [PreferenceActions.CREATE_UNIT_PREFERENCE])
  );

  const error = useAppSelector((state) =>
    selectError(state, PreferenceActions.CREATE_UNIT_PREFERENCE_FINISHED)
  );

  const handleCancel = () => {
    form.resetFields();
    setIsModalOpen(false);
    setIsActionDispatched(false);
  };

  useEffect(() => {
    if (isModalOpen) {
      form.resetFields();
      setSelectedParameter(null);
      setDefaultUnit("");
    }
  }, [isModalOpen, form]);

  useEffect(() => {
    if (isModalOpen) {
      setIsActionDispatched(false);
    }
    dispatch(
      removeByActionType(PreferenceActions.CREATE_UNIT_PREFERENCE_FINISHED)
    );
  }, [isModalOpen]);

  const handleOk = () => {
    form
      .validateFields()
      .then((values) => {
        const selectedParameter = defaultUnitPreferences.find(
          (pref: DefaultUnitPreference) =>
            pref.parameterId === values.parameterId
        );
        dispatch(
          PreferenceActions.createUnitPreference({
            parameterId: values.parameterId,
            userPreferredUnit: values.preferredUnit,
            parameterName: selectedParameter?.uiLabel || "",
            defaultUnit: selectedParameter?.defaultUnit || "",
          })
        );
        setIsActionDispatched(true);
      })
      .catch(() => {});
  };

  const handleParameterChange = (paramId: string) => {
    const parameter = defaultUnitPreferences.find(
      (pref: DefaultUnitPreference) => pref.parameterId === paramId
    );
    setSelectedParameter(parameter || null);
    setDefaultUnit(parameter?.defaultUnit || "");
    form.setFieldValue("preferredUnit", null);
  };

  const getUnitOptions = () => {
    if (!selectedParameter) return [];
    return selectedParameter.possibleConversions.map((unit) => ({
      label: unit,
      value: unit,
    }));
  };

  useEffect(() => {
    if (!loading && !error && isActionDispatched) {
      setIsModalOpen(false);
    }
  }, [loading, error, isActionDispatched]);

  return (
    <div>
      <Button
        label="Add Unit Preference"
        onClick={() => setIsModalOpen(true)}
        data-testid="add-unit-preference"
      />
      <Modal
        title="Add Unit Preference"
        open={isModalOpen}
        onCancel={handleCancel}
        onOk={handleOk}
        okText="Add"
        //onClose={handleCancel}
        className="modal"
      >
        {error && error?.exception !== FIELD_LEVEL_EXCEPTION && (
          <FullAlertError error={error} />
        )}
        <Form form={form} layout="vertical" style={{ marginTop: "20px" }}>
          <Row gutter={[16, 16]}>
            <Col xs={24}>
              <AntdForm.Item
                label="Select Parameter"
                name="parameterId"
                rules={[
                  {
                    required: true,
                    message: "Please select a parameter",
                  },
                ]}
              >
                <Select
                  placeholder="Select sensor"
                  options={defaultUnitPreferences.map(
                    (pref: DefaultUnitPreference) => ({
                      label: pref.uiLabel,
                      value: pref.parameterId,
                    })
                  )}
                  onChange={handleParameterChange}
                  data-testid="parameter-select"
                  showSearch
                  filterOption={(input, option) => {
                    const label = option?.label;
                    return (
                      typeof label === "string" &&
                      label.toLowerCase().includes(input.toLowerCase())
                    );
                  }}
                />
              </AntdForm.Item>
            </Col>
            {selectedParameter && (
              <Col xs={24}>
                <div className="default-unit">
                  <label>Default Unit:</label>
                  <span className="default-unit__value">{defaultUnit}</span>
                </div>
              </Col>
            )}
            <Col xs={24}>
              <AntdForm.Item
                label="Preferred Unit"
                name="preferredUnit"
                rules={[
                  {
                    required: true,
                    message: "Please select a preferred unit",
                  },
                ]}
              >
                <Select
                  placeholder="Select preferred unit"
                  options={getUnitOptions()}
                  disabled={!selectedParameter}
                  data-testid="unit-select"
                  showSearch
                />
              </AntdForm.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
};

export default AddPreference;
