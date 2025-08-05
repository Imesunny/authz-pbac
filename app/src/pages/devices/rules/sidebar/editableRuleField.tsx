import { useEffect, useState } from "react";
import Form, { useForm } from "@/components/common/form";
import CustomEdit from "@/components/common/CustomEditable/CustomEdit";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { applyErrorsToFields } from "@/utilities/formUtils";
import DeviceActions from "@/redux/device/action";
import { removeByActionType } from "@/redux/error/errorAction";
import { Rule } from "../../types";

interface EditableRuleFieldProps {
  fieldName: string;
  value: string;
  placeholder?: string;
  isParseField?: boolean;
  customValidator?: (context: object, value: string) => Promise<void>;
  udf?: object;
  children?: React.ReactNode;
  type?: string;
  selectedRule: Rule;
}

const selectError = makeSelectErrorModel();
const EditableRuleField = ({
  fieldName,
  value,
  placeholder,
  isParseField,
  customValidator,
  udf,
  children,
  type,
  selectedRule,
}: EditableRuleFieldProps) => {
  const dispatch = useAppDispatch();
  const [form] = useForm();
  // const selectedRule = useAppSelector(DeviceSelectors.SelectSelectRules);

  const loading = useAppSelector((state) =>
    requestingSelector(state, [DeviceActions.UPDATE_RULES], fieldName)
  );

  const error = useAppSelector((state) =>
    selectError(state, DeviceActions.UPDATE_RULES_FINISHED, fieldName)
  );

  const [isActive, setIsActive] = useState(false);
  const [isSubmitDisable, setIsSubmitDisable] = useState(false);

  useEffect(() => {
    if (error && isActive) {
      applyErrorsToFields(form, error.errors, fieldName);
    }
  }, [error, isActive]);

  useEffect(() => {
    dispatch(
      removeByActionType(DeviceActions.UPDATE_RULES_FINISHED, fieldName)
    );
  }, [isActive]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const updateFarm = <T extends { [key: string]: any }>(value: T) => {
    const updatedValue =
      isParseField && typeof value === "string"
        ? { [fieldName]: value === "Enabled" ? true : false }
        : value;
    dispatch(
      DeviceActions.updateRules(fieldName, selectedRule.ruleId, updatedValue)
    );
  };

  useEffect(() => {
    if (!loading) {
      if (!error) {
        setIsActive(false);
      } else {
        setIsSubmitDisable(true);
      }
    }
  }, [loading, error]);

  return (
    <Form form={form}>
      <CustomEdit
        form={form}
        name={fieldName}
        onSubmit={(value) =>
          updateFarm(isParseField ? value : { [fieldName]: value })
        }
        isActive={isActive}
        loading={loading}
        value={value}
        placeholder={placeholder}
        setSubmitDisable={setIsSubmitDisable}
        onCancel={() => setIsActive(false)}
        setActive={() => setIsActive(!isActive)}
        userDefineField={{
          ...udf,
          inputDataTestId: `${fieldName}-input`,
        }}
        isSubmitDisable={isSubmitDisable}
        customValidator={customValidator}
        containerDataTestId={`${fieldName}-container`}
        type={type}
      >
        {children}
      </CustomEdit>
    </Form>
  );
};

export default EditableRuleField;
