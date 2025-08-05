import CustomEdit from "@/components/common/CustomEditable/CustomEdit";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import InventoryActions from "@/redux/inventory/actions";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { EditableFieldProps } from "@/types/editableFieldProps";
import { applyErrorsToFields } from "@/utilities/formUtils";
import { convertDayJsDateToMilliSeconds } from "@/utilities/time";
import { FormInstance } from "antd/lib";
import { useEffect, useState } from "react";

const selectError = makeSelectErrorModel();
const EditableInventoryField = ({
  fieldName,
  value,
  placeholder,
  udf,
  children,
  type,
  form,
  isParseField,
  customValidator,
}: EditableFieldProps) => {
  const dispatch = useAppDispatch();
  const loading = useAppSelector((state) =>
    requestingSelector(state, [InventoryActions.PATCH_INVENTORY], fieldName)
  );

  const error = useAppSelector((state) =>
    selectError(state, InventoryActions.PATCH_INVENTORY_FINISHED, fieldName)
  );

  const [isActive, setIsActive] = useState(false);
  const [isSubmitDisable, setIsSubmitDisable] = useState(false);

  const patchInvetnory = (value: string | number) => {
    udf.initialValues[fieldName] =
      fieldName === "time"
        ? convertDayJsDateToMilliSeconds(value as string)
        : value;

    dispatch(
      InventoryActions.patchInventory(
        {
          id: udf.inventoryId,
          data: udf.initialValues,
        },
        fieldName
      )
    );
  };

  useEffect(() => {
    if (error && isActive) {
      applyErrorsToFields(form as FormInstance, error.errors, fieldName);
    }
  }, [error, isActive]);

  useEffect(() => {
    if (!loading) {
      if (!error) {
        setIsActive(false);
      } else {
        setIsSubmitDisable(false);
      }
    }
  }, [loading, error]);
  return (
    <CustomEdit
      isHidden={false}
      onSubmit={(value) =>
        patchInvetnory(isParseField ? parseFloat(value) : value)
      }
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
      setSubmitDisable={setIsSubmitDisable}
      customValidator={customValidator}
    >
      {children}
    </CustomEdit>
  );
};

export default EditableInventoryField;
