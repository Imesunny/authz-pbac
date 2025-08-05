import Button from "@/components/common/button";
import Modal from "@/components/ui/modal";
import Select from "@/components/ui/select";
import { useAppSelector } from "@/hooks/redux";
import requestingSelector from "@/redux/requesting/requestingSelector";
import WorkflowActions from "@/redux/workflow/actions";
import WorkflowSelectors from "@/redux/workflow/selectors";
import { getTranslation } from "@/translation/i18n";

interface SelectWorkflowTemplateModalProps {
  isSelectWorkflowModalOpen: boolean;
  handleCloseWorkflowModal: () => void;
  handleSelectWorkflow: (value: string) => void;
  selectedWorkflowTemplate: string;
}

const SelectWorkflowTemplateModal: React.FC<
  SelectWorkflowTemplateModalProps
> = ({
  isSelectWorkflowModalOpen,
  handleCloseWorkflowModal,
  handleSelectWorkflow,
  selectedWorkflowTemplate,
}) => {
  const workflowLoading = useAppSelector((state) =>
    requestingSelector(state, [WorkflowActions.REQUEST_WORKFLOW])
  );

  const workflowList = useAppSelector(WorkflowSelectors.SelectWorkflowOptions);

  return (
    <Modal
      open={isSelectWorkflowModalOpen}
      title={getTranslation(
        "polyhouse.polyhouseDetails.lifecycle.chooseWorkflowTemplate"
      )}
      footer={null}
      onCancel={handleCloseWorkflowModal}
    >
      <div className="choose_workflow_template_container">
        <Select
          loading={workflowLoading}
          placeholder={getTranslation(
            "polyhouse.polyhouseDetails.lifecycle.selectWorkflow"
          )}
          options={workflowList}
          style={{ width: "100%" }}
          allowClear
          onChange={handleSelectWorkflow}
          data-testid="workflow-select"
        />

        {selectedWorkflowTemplate ? (
          <Button
            label={getTranslation("global.confirm")}
            onClick={handleCloseWorkflowModal}
          />
        ) : (
          <>
            <p className="heading2">{getTranslation("global.or")}</p>

            <Button
              label={getTranslation(
                "polyhouse.polyhouseDetails.lifecycle.createNewTemplate"
              )}
              onClick={handleCloseWorkflowModal}
            />
          </>
        )}
      </div>
    </Modal>
  );
};

export default SelectWorkflowTemplateModal;
