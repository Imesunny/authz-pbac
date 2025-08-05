import CustomEdit from "@/components/common/CustomEditable/CustomEdit";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import AlertConfigActions from "@/redux/alertConfigs/action";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import { EditableFieldProps } from "@/types/editableFieldProps";
import { applyErrorsToFields } from "@/utilities/formUtils";
import { CheckOutlined, CloseOutlined } from "@ant-design/icons";
import { Button, Flex, InputNumber, Select, Switch, Typography } from "antd";
import { FormInstance } from "antd/lib";
import { useEffect, useState } from "react";
import { periodicityUnitValueToLabel } from "../utils";

const selectError = makeSelectErrorModel();
const EditableAlertConfigField = ({
  fieldName,
  value,
  placeholder,
  udf,
  children,
  type,
  form,
  customValidator,
}: EditableFieldProps) => {
  const dispatch = useAppDispatch();
  const [isAlertConfigActive, setIsAlertConfigActive] = useState(
    value ? true : false
  );
  const loading = useAppSelector((state) =>
    requestingSelector(
      state,
      [AlertConfigActions.UPDATE_ALERT_CONFIG],
      fieldName + udf.alertConfigId
    )
  );

  const error = useAppSelector((state) =>
    selectError(
      state,
      AlertConfigActions.UPDATE_ALERT_CONFIG_FINISHED,
      fieldName + udf.alertConfigId
    )
  );

  const [isActive, setIsActive] = useState(false);
  const [isSubmitDisable, setIsSubmitDisable] = useState(false);
  const [periodicityUnit, setPeriodicityUnit] = useState(udf.periodicityUnit);
  const [periodicity, setPeriodicity] = useState(value);

  const patchUser = (value: string | boolean) => {
    dispatch(
      AlertConfigActions.updateAlertConfig(
        {
          id: udf.alertConfigId,
          data: { [fieldName]: value },
        },
        fieldName + udf.alertConfigId
      )
    );
    if (fieldName === "isActive") {
      setIsSubmitDisable(true);
      setIsAlertConfigActive(!isAlertConfigActive);
    }
  };

  const onPeriodicityUnitChange = (value: string) => {
    setPeriodicityUnit(value);
  };

  const onPeriodicityChange = (value: any) => {
    setPeriodicity(value);
  };

  const updatePeriodicity = () => {
    dispatch(
      AlertConfigActions.updateAlertConfig(
        {
          id: udf.alertConfigId,
          data: { periodicity, periodicityUnit },
        },
        fieldName + udf.alertConfigId
      )
    );
  };
  useEffect(() => {
    if (!loading) {
      if (!error) {
        setIsActive(false);
      } else {
        setIsSubmitDisable(true);
        applyErrorsToFields(form as FormInstance, error.errors, fieldName);
      }
    }
  }, [loading, error]);

  if (fieldName === "isActive") {
    return (
      <Switch
        data-testid="isActive"
        checked={isAlertConfigActive ? true : false}
        onChange={patchUser}
        loading={loading}
      />
    );
  }
  if (fieldName == "periodicity") {
    return (
      <Flex className="update-periodicity" gap={10}>
        <Typography.Text>
          {getTranslation("alertConfig.repeatsIn")}:{" "}
        </Typography.Text>
        {isActive ? (
          <Flex style={{ width: "70%" }} justify="center">
            <InputNumber
              value={periodicity}
              onChange={onPeriodicityChange}
              placeholder={getTranslation("alertConfig.periodicityPlaceholder")}
              addonAfter={
                <Select
                  value={periodicityUnit}
                  onChange={onPeriodicityUnitChange}
                  placeholder={"Unit"}
                  options={[
                    {
                      label: getTranslation("global.minutes"),
                      value: "MINUTES",
                    },
                    {
                      label: getTranslation("global.hours"),
                      value: "HOURS",
                    },
                    { label: getTranslation("global.days"), value: "DAYS" },
                  ]}
                />
              }
            />
            <div
              className="pr-0"
              style={{
                height: "33px",
                display: "flex",
                alignItems: "center",
              }}
            >
              <div
                className="d-flex align-items-center "
                style={{ display: "flex", alignItems: "center" }}
              >
                <div className="mx-1">
                  <Button
                    type="primary"
                    onClick={() => updatePeriodicity()}
                    htmlType="submit"
                    disabled={isSubmitDisable}
                    icon={<CheckOutlined />}
                    loading={loading}
                    id="custom-edit-submit-btn"
                    data-testid={`${name}-save`}
                  />
                </div>
                <div className="mx-1">
                  <Button
                    type="default"
                    onClick={() => setIsActive(false)}
                    icon={<CloseOutlined />}
                    id="custom-edit-cancel-btn"
                    data-testid={`${name}-cancel`}
                  />
                </div>
              </div>
            </div>
          </Flex>
        ) : (
          <Flex
            className="periodicity-label"
            justify="center"
            align="center"
            style={{ width: "60%" }}
            onClick={() => setIsActive(true)}
          >
            <Typography.Text style={{ fontWeight: "bold" }}>
              {value} {periodicityUnitValueToLabel[udf.periodicityUnit]}
            </Typography.Text>
          </Flex>
        )}
      </Flex>
    );
  }
  return (
    <CustomEdit
      isHidden={false}
      onSubmit={patchUser}
      onCancel={() => setIsActive(false)}
      isActive={isActive}
      loading={loading}
      setActive={() => setIsActive(!isActive)}
      type={type}
      userDefineField={udf}
      preset={false}
      name={fieldName}
      isEmpty={false}
      value={value}
      form={form as FormInstance}
      placeholder={placeholder}
      isFullWidth={false}
      disabled={false}
      bottomMarginLevel={4}
      isSubmitDisable={isSubmitDisable}
      containerDataTestId={""}
      customValidator={customValidator}
      setSubmitDisable={setIsSubmitDisable}
    >
      {children}
    </CustomEdit>
  );
};

export default EditableAlertConfigField;
