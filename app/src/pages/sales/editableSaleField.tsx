import CustomEdit from "@/components/common/CustomEditable/CustomEdit";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import requestingSelector from "@/redux/requesting/requestingSelector";
import SaleActions from "@/redux/sale/actions";
import SalesSelectors from "@/redux/sale/selectors";
import { EditableFieldProps } from "@/types/editableFieldProps";
import { applyErrorsToFields } from "@/utilities/formUtils";
import { updateNestedKey } from "@/utilities/objectUtility";
import { convertDayToMilliSeconds } from "@/utilities/time";
import { FormInstance } from "antd/lib";
import { cloneDeep } from "lodash";
import { useEffect, useState } from "react";

const selectError = makeSelectErrorModel();

interface PropsType extends EditableFieldProps {
  isDisabled: boolean;
}

const EditableSaleField = ({
  fieldName,
  value,
  placeholder,
  udf,
  children,
  type,
  form,
  customValidator,
  isDisabled = false,
}: PropsType) => {
  const dispatch = useAppDispatch();
  const loading = useAppSelector((state) =>
    requestingSelector(state, [SaleActions.UPDATE_SALE])
  );

  const error = useAppSelector((state) =>
    selectError(state, SaleActions.UPDATE_SALE_FINISHED)
  );

  const selectedSale = useAppSelector(SalesSelectors.SelectSelectedSale);

  const [isActive, setIsActive] = useState(false);
  const [isSubmitDisable, setIsSubmitDisable] = useState(false);

  const updateCustomer = (value: string) => {
    const payload = cloneDeep(selectedSale);
    let updatedValue: number | string | boolean = value;

    if (fieldName === "quantity" || fieldName === "cropPrice") {
      updatedValue = +value;
    } else if (fieldName === "shipmentDate" || fieldName === "orderDate") {
      updatedValue = convertDayToMilliSeconds(value);
    } else if (fieldName === "paymentReceived") {
      updatedValue = value === "true";
    } else {
      updatedValue = updatedValue.toString();
    }

    updateNestedKey(payload, fieldName, updatedValue);

    if (fieldName === "customerId") {
      payload.customerId = value;
    }

    delete payload.key;
    delete payload.customer;
    delete payload.id;
    delete payload.organisationId;

    const crops = payload.item.map((crop) => {
      delete crop.crop;
      return crop;
    });

    payload.item = crops;

    dispatch(
      SaleActions.updateSale({
        id: selectedSale.id,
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
      disabled={isDisabled}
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

export default EditableSaleField;
