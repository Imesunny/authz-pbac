import { UserDefinedStage } from "@/pages/workflow/addUpdateWorkflow";
import { workflowStage } from "@/pages/workflow/types";
import { getTranslation } from "@/translation/i18n";
import { EditOutlined } from "@ant-design/icons";
const LifeCycleStages = ({
  list,
  selectedStep,
  onClick,
  workflowStages,
  modalOpenHandle,
}: {
  list: workflowStage[];
  selectedStep: string;
  onClick: (stage: workflowStage) => void;
  workflowStages: UserDefinedStage[];
  modalOpenHandle: (stage: workflowStage | null) => void;
}) => {
  return (
    <div className="card_list_container">
      <p className="heading2 card_title">
        {getTranslation("polyhouse.polyhouseDetails.lifecycle.lifeCycleStages")}
      </p>
      <div className="card_container">
        {list?.map((stage: workflowStage, index: number) => {
          const isDefaultStage = workflowStages.some(
            (userDefinedStage) => userDefinedStage.id === stage.stepId
          );
          return (
            <div
              className={`card final_stage_card ${
                selectedStep === stage.name ? "selected_card" : ""
              }`}
              key={stage.name}
              onClick={() => onClick(stage)}
            >
              <div className="final_stage_inside_card">
                <div className="stage_count_container">{index + 1}</div>
                <p className="heading2">
                  {stage.name}{" "}
                  {!isDefaultStage && (
                    <EditOutlined
                      style={{
                        color: "#1890ff",
                        fontSize: "14px",
                        marginLeft: "8px",
                      }}
                      onClick={() =>
                        modalOpenHandle(stage as unknown as workflowStage)
                      }
                    />
                  )}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LifeCycleStages;
