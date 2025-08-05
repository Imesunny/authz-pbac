import CustomEdit from "@/components/common/CustomEditable/CustomEdit";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import CustomerActions from "@/redux/customer/actions";
import CustomerSelectors from "@/redux/customer/selectors";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { EditableFieldProps } from "@/types/editableFieldProps";
import { applyErrorsToFields } from "@/utilities/formUtils";
import { updateNestedKey } from "@/utilities/objectUtility";
import { FormInstance } from "antd/lib";
import { cloneDeep } from "lodash";
import { useEffect, useState } from "react";

const selectError = makeSelectErrorModel();
const EditableCustomerField = ({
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
  const loading = useAppSelector((state) =>
    requestingSelector(state, [CustomerActions.UPDATE_CUSTOMER])
  );

  const error = useAppSelector((state) =>
    selectError(state, CustomerActions.UPDATE_CUSTOMER_FINISHED)
  );

  const selectedCustomer = useAppSelector(
    CustomerSelectors.SelectSelectedCustomer
  );

  const [isActive, setIsActive] = useState(false);
  const [isSubmitDisable, setIsSubmitDisable] = useState(false);

  const updateCustomer = (value: string) => {
    const payload = cloneDeep(selectedCustomer);

    updateNestedKey(payload, fieldName, value.toString());

    dispatch(
      CustomerActions.updateCustomer({
        id: udf.id,
        payload,
      })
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

  return (
    <CustomEdit
      isHidden={false}
      onSubmit={updateCustomer}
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

export default EditableCustomerField;
