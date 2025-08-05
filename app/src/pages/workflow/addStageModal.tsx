import FullAlertError from "@/components/common/error/FullAlertError";
import Form from "@/components/common/form";
import Input from "@/components/common/input";
import Button from "@/components/common/button";
import Modal from "@/components/ui/modal";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import requestingSelector from "@/redux/requesting/requestingSelector";
import WorkflowActions from "@/redux/workflow/actions";
import { getTranslation } from "@/translation/i18n";
import { useForm } from "antd/es/form/Form";
import { Popconfirm } from "antd";
import { isUuidPattern, UserDefinedStage } from "./addUpdateWorkflow";
import { useEffect, useState } from "react";
import Select from "@/components/ui/select";
import AntdForm from "antd/es/form";
import { removeByActionType } from "@/redux/error/errorAction";
import { FIELD_LEVEL_EXCEPTION } from "@/utilities/errorExceptions";
import { applyErrorsToFields } from "@/utilities/formUtils";

interface AddStageModalProps {
  isModalOpen: boolean;
  onClose: () => void;
  currentStage?: UserDefinedStage | null;
  onAddStage: (
    stage: Omit<
      UserDefinedStage,
      "id" | "farmId" | "organisationId" | "createdAt" | "updatedAt"
    >
  ) => void;
  onUpdateStage: (stage: UserDefinedStage) => void;
  onDeleteStage: (stageId: string) => void;
  workflowId: string | null | undefined;
  updateStagesLocally: (stage: UserDefinedStage) => void;
  handleDeleteStagesLocally: (stage: UserDefinedStage) => void;
  isUpdateWorkflow: boolean;
}

const selectError = makeSelectErrorModel();

const AddStageModal: React.FC<AddStageModalProps> = ({
  isModalOpen,
  onClose,
  currentStage,
  onAddStage,
  onUpdateStage,
  onDeleteStage,
  workflowId,
  updateStagesLocally,
  handleDeleteStagesLocally,
  isUpdateWorkflow,
}) => {
  const [form] = useForm();
  const dispatch = useAppDispatch();
  const [isDeleting, setIsDeleting] = useState(false);

  const isEditMode = !!currentStage;

  const error = useAppSelector((state) =>
    selectError(
      state,
      isEditMode
        ? WorkflowActions.UPDATE_USER_DEFINED_STAGE_FINISHED
        : WorkflowActions.ADD_USER_DEFINED_STAGE_FINISHED
    )
  );

  const deleteError = useAppSelector((state) =>
    selectError(state, WorkflowActions.DELETE_USER_DEFINED_STAGE_FINISHED)
  );

  const loading = useAppSelector((state) =>
    requestingSelector(
      state,
      isEditMode
        ? [WorkflowActions.UPDATE_USER_DEFINED_STAGE]
        : [WorkflowActions.ADD_USER_DEFINED_STAGE]
    )
  );

  useEffect(() => {
    if (isModalOpen) {
      dispatch(
        removeByActionType(WorkflowActions.UPDATE_USER_DEFINED_STAGE_FINISHED)
      );
      dispatch(
        removeByActionType(WorkflowActions.ADD_USER_DEFINED_STAGE_FINISHED)
      );
      dispatch(
        removeByActionType(WorkflowActions.DELETE_USER_DEFINED_STAGE_FINISHED)
      );
    }
  }, [isModalOpen]);

  const deleteLoading = useAppSelector((state) =>
    requestingSelector(state, [WorkflowActions.DELETE_USER_DEFINED_STAGE])
  );

  useEffect(() => {
    if (isEditMode && currentStage && isModalOpen) {
      form.setFieldsValue({
        name: currentStage.name,
        description: currentStage.description || "",
        type: currentStage.type || "",
      });
    } else if (!isEditMode) {
      form.resetFields();
    }
  }, [isEditMode, currentStage, isModalOpen, form]);

  const handleModelClose = () => {
    form.resetFields();
    onClose();
  };

  const handleSubmit = () => {
    form
      .validateFields()
      .then((values) => {
        if (isEditMode && currentStage) {
          if (
            // workflowId &&
            currentStage?.stepId &&
            !isUuidPattern.test(currentStage.stepId)
          ) {
            // Dispatch Redux action for existing workflow
            dispatch(
              WorkflowActions.updateUserDefinedStage(
                {
                  id: currentStage.stepId || "",
                  name: values.name,
                  description: values.description || "",
                  type: values.type,
                },
                workflowId || "",
                isUpdateWorkflow,
                (step: UserDefinedStage) => {
                  form.resetFields();
                  onClose();
                  updateStagesLocally(step);
                }
              )
            );
          } else {
            // Handle locally for new workflow
            onUpdateStage({
              ...currentStage,
              name: values.name,
              description: values.description || "",
              type: values.type,
            });
            form.resetFields();
            onClose();
          }
        } else {
          onAddStage({
            name: values.name,
            description: values.description || "",
            type: values.type,
          });
          form.resetFields();
          onClose();
        }
      })
      .catch((errorInfo) => {
        console.log("Validation failed:", errorInfo);
      });
  };

  const handleDelete = () => {
    if (currentStage) {
      setIsDeleting(true);

      if (
        // workflowId &&
        currentStage?.stepId &&
        !isUuidPattern.test(currentStage.stepId)
      ) {
        // Dispatch Redux action for existing workflow
        dispatch(
          WorkflowActions.deleteUserDefinedStage(
            {
              id: currentStage.stepId,
            },
            () => {
              // Callback after success
              handleDeleteStagesLocally(currentStage);
              setIsDeleting(false);
              form.resetFields();
              onClose();
            }
          )
        );
      } else {
        // Handle locally for new workflow
        onDeleteStage(currentStage.id);
        setIsDeleting(false);
        form.resetFields();
        onClose();
      }
    }
  };

  useEffect(() => {
    if (error && error?.exception === FIELD_LEVEL_EXCEPTION) {
      applyErrorsToFields(form, error.errors);
    }
  }, [error]);

  useEffect(() => {
    if (deleteError) {
      setIsDeleting(false);
    }
  }, [deleteError]);

  return (
    <div>
      <Modal
        title={
          isEditMode
            ? getTranslation("workflow.editStage")
            : getTranslation("workflow.addStage")
        }
        open={isModalOpen}
        okText={
          isEditMode
            ? getTranslation("global.update")
            : getTranslation("global.add")
        }
        cancelText={getTranslation("global.cancel")}
        onCancel={handleModelClose}
        onOk={handleSubmit}
        destroyOnClose
        confirmLoading={loading}
        footer={
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: "8px",
              width: "50%",
              marginLeft: "auto",
            }}
          >
            {currentStage && (
              <Popconfirm
                title={getTranslation("global.areYouSure")}
                okText={getTranslation("global.yes")}
                cancelText={getTranslation("global.cancel")}
                onConfirm={handleDelete}
              >
                <Button
                  key="delete"
                  type="default"
                  danger
                  loading={isDeleting || deleteLoading}
                  label={getTranslation("global.delete")}
                  style={{ color: "#ff4d4f", padding: "0px" }}
                />
              </Popconfirm>
            )}

            <Button
              key="cancel"
              type="default"
              onClick={handleModelClose}
              label={getTranslation("global.cancel")}
              style={{ padding: "0px" }}
            />
            <Button
              key="submit"
              type="primary"
              loading={loading}
              onClick={handleSubmit}
              label={
                isEditMode
                  ? getTranslation("global.update")
                  : getTranslation("global.add")
              }
              style={{ padding: "0px" }}
            />
          </div>
        }
      >
        {error && error?.exception !== FIELD_LEVEL_EXCEPTION && (
          <FullAlertError error={error} />
        )}
        {deleteError && <FullAlertError error={deleteError} />}
        <Form form={form} layout="vertical">
          <Input
            label={getTranslation("workflow.stageName")}
            placeholder={getTranslation("workflow.enterStageName")}
            name="name"
            rules={[
              {
                required: true,
                message: getTranslation("workflow.pleaseEnterStageName"),
              },
              {
                min: 3,
                message:
                  getTranslation("workflow.stageNameMinLength") ||
                  "Stage name must be at least 3 characters",
              },
              {
                max: 20,
                message:
                  getTranslation("workflow.stageNameMaxLength") ||
                  "Stage name must not exceed 20 characters",
              },
            ]}
          />
          <AntdForm.Item
            rules={[
              {
                required: true,
                message: getTranslation("workflow.pleaseSelectStageType"),
              },
            ]}
            label={getTranslation("workflow.stageType")}
            name="type"
          >
            <Select
              placeholder={getTranslation("workflow.selectStageType")}
              options={[
                { label: "Germination", value: "Germination" },
                { label: "Nursery", value: "Nursery" },
                { label: "Vegetative", value: "Vegetative" },
                { label: "Flowering/Fruiting", value: "Flowering/Fruiting" },
                { label: "Harvest", value: "Harvest" },
              ]}
            />
          </AntdForm.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AddStageModal;
