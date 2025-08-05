import { useEffect, useState } from "react";
import { Form as AntdForm } from "antd";
import Form from "@/components/common/form";
import CustomEdit from "@/components/common/CustomEditable/CustomEdit";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import PreferenceActions from "@/redux/preferences/actions";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { applyErrorsToFields } from "@/utilities/formUtils";
import { removeByActionType } from "@/redux/error/errorAction";

interface EditablePreferenceFieldProps {
  fieldName: string;
  value: string;
  placeholder?: string;
  isParseField?: boolean;
  customValidator?: (context: object, value: string) => Promise<void>;
  udf?: object;
  children?: React.ReactNode;
  type?: string;
  parameterId: string;
  label?: string;
}

const selectError = makeSelectErrorModel();

const EditablePreferenceField = ({
  fieldName,
  value,
  placeholder,
  customValidator,
  udf,
  children,
  isParseField,
  type,
  parameterId,
  label = "",
}: EditablePreferenceFieldProps) => {
  const dispatch = useAppDispatch();
  const [form] = AntdForm.useForm();

  const loading = useAppSelector((state) =>
    requestingSelector(
      state,
      [PreferenceActions.UPDATE_UNIT_PREFERENCE],
      fieldName
    )
  );

  const error = useAppSelector((state) =>
    selectError(
      state,
      PreferenceActions.UPDATE_UNIT_PREFERENCE_FINISHED,
      fieldName
    )
  );

  const [isActive, setIsActive] = useState(false);
  const [isSubmitDisable, setIsSubmitDisable] = useState(false);

  useEffect(() => {
    if (error && isActive) {
      applyErrorsToFields(form, error.errors, fieldName);
    } else if (error && !isActive) {
      dispatch(
        removeByActionType(
          PreferenceActions.UPDATE_UNIT_PREFERENCE_FINISHED,
          fieldName
        )
      );
    }
  }, [error, isActive]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const updatePreference = <T extends { [key: string]: any }>(value: T) => {
    dispatch(
      PreferenceActions.updateUnitPreference(fieldName, parameterId, {
        ...value,
      })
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

  console.log(
    "error in editable preference field",
    fieldName,
    error,
    isActive,
    loading
  );
  return (
    <Form form={form}>
      <CustomEdit
        form={form}
        name={fieldName}
        onSubmit={(value) =>
          updatePreference({
            [label || fieldName]: isParseField ? parseFloat(value) : value,
          })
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

export default EditablePreferenceField;
