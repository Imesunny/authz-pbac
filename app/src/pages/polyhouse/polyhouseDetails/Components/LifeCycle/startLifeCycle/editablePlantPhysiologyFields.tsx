import { useEffect, useState } from "react";
import { Form as AntdForm } from "antd";
import Form from "@/components/common/form";
import CustomEdit from "@/components/common/CustomEditable/CustomEdit";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import PolyhouseActions from "@/redux/polyhouse/action";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { applyErrorsToFields } from "@/utilities/formUtils";
import { removeByActionType } from "@/redux/error/errorAction";

interface EditablePlantPhysiologyFieldProps {
  fieldName: string;
  value: string | number;
  placeholder?: string;
  isParseField?: boolean;
  customValidator?: (context: object, value: string) => Promise<void>;
  udf?: object;
  children?: React.ReactNode;
  type?: string;
  polyhouseId: string;
  workflowId: string;
  workflowStepId: string;
  plantId: string;
  parameterType: "growth" | "visual" | "functional";
  ispaddingEnable?: boolean;
  label?: string;
}

const selectError = makeSelectErrorModel();

const EditablePlantPhysiologyField = ({
  fieldName,
  value,
  placeholder,
  customValidator,
  udf,
  children,
  isParseField,
  type,
  polyhouseId,
  workflowId,
  workflowStepId,
  plantId,
  parameterType,
  ispaddingEnable = false,
  label = "",
}: EditablePlantPhysiologyFieldProps) => {
  const dispatch = useAppDispatch();
  const [form] = AntdForm.useForm();

  const loading = useAppSelector((state) =>
    requestingSelector(
      state,
      [PolyhouseActions.UPDATE_PLANT_PHYSIOLOGY],
      fieldName
    )
  );

  const error = useAppSelector((state) =>
    selectError(
      state,
      PolyhouseActions.UPDATE_PLANT_PHYSIOLOGY_FINISHED,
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
          PolyhouseActions.UPDATE_PLANT_PHYSIOLOGY_FINISHED,
          fieldName
        )
      );
    }
  }, [error, isActive]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const updatePlantPhysiology = (value: any) => {
    let payload;

    // Check if the value should be parsed as float and validate it
    if (isParseField) {
      const parsedValue = parseFloat(value);
      if (isNaN(parsedValue)) {
        form.setFields([
          {
            name: fieldName,
            errors: ["Please enter a valid number"],
          },
        ]);
        setIsSubmitDisable(true);
        return;
      }
    }

    if (parameterType === "growth") {
      payload = {
        growthParameters: {
          [label || fieldName]: isParseField
            ? parseFloat(value)
            : type === "color"
            ? value.toHexString()
            : value,
        },
      };
    } else if (parameterType === "visual") {
      payload = {
        visualParameters: {
          [label || fieldName]: isParseField
            ? parseFloat(value)
            : type === "color"
            ? value.toHexString()
            : value,
        },
      };
    } else if (parameterType === "functional") {
      payload = {
        functionalParameters: {
          [label || fieldName]: isParseField
            ? parseFloat(value)
            : type === "color"
            ? value.toHexString()
            : value,
        },
      };
    }

    dispatch(
      PolyhouseActions.updatePlantPhysiology({
        payload,
        polyhouseId,
        workflowId,
        workflowStepId,
        plantId,
        fieldName,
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

  return (
    <Form
      form={form}
      style={{ paddingTop: ispaddingEnable && isActive ? "15px" : "" }}
    >
      <CustomEdit
        form={form}
        name={fieldName}
        onSubmit={(value) => updatePlantPhysiology(value)}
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

export default EditablePlantPhysiologyField;
