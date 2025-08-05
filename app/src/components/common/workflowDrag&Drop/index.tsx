import { workflowStage } from "@/pages/workflow/types";
import { getTranslation } from "@/translation/i18n";
import {
  DragDropContext,
  Draggable,
  DragUpdate,
  Droppable,
  DropResult,
} from "@hello-pangea/dnd";
import { Empty, Tooltip } from "antd";
import React from "react";
import "./style.scss";
import { PlusOutlined, EditOutlined } from "@ant-design/icons";
import Button from "@/components/common/button";
import { UserDefinedStage } from "@/pages/workflow/addUpdateWorkflow";

interface WorkflowDragAndDropProps {
  onDragEnd: (result: DropResult) => void;
  onDragUpdate: (upate: DragUpdate) => void;
  setDraggedItem: (value: string | null) => void;
  stageList: workflowStage[];
  placeholderIndex: number | null;
  selectedStage?: string;
  draggedItem: string | null;
  isCorrect: boolean;
  isLifeCycle?: boolean;
  finalList: workflowStage[];
  handleSelectFinalStep?: (stage: workflowStage) => void;
  // New props for stage management
  showAddStageButton?: boolean;
  onAddStage?: () => void;
  onEditStage?: (stage: workflowStage) => void;
  workflowStages?: UserDefinedStage[];
}

const WorkflowDragAndDrop = ({
  onDragEnd,
  onDragUpdate,
  setDraggedItem,
  stageList,
  placeholderIndex,
  draggedItem,
  isCorrect,
  finalList,
  selectedStage,
  handleSelectFinalStep,
  isLifeCycle,
  showAddStageButton = false,
  onAddStage,
  onEditStage,
  workflowStages = [],
}: WorkflowDragAndDropProps) => {
  return (
    <DragDropContext
      onDragEnd={onDragEnd}
      onDragUpdate={onDragUpdate}
      onDragStart={(start) => setDraggedItem(start.draggableId)}
    >
      <div
        className="workflow_container"
        style={{ marginTop: isLifeCycle ? 0 : "15px" }}
      >
        <Droppable droppableId="stageList">
          {(provided, snapshot) => (
            <div
              className="card_list_container"
              ref={provided.innerRef}
              {...provided.droppableProps}
              style={{ width: isLifeCycle ? "320px" : "380px" }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
                className="heading2 card_title"
              >
                <p style={{ flex: 1 }}>
                  {isLifeCycle
                    ? getTranslation("workflow.selectLifeCycleStage")
                    : getTranslation("workflow.selectStage")}
                </p>
                {showAddStageButton && onAddStage && (
                  <div>
                    <Tooltip
                      title={
                        getTranslation("workflow.addCustomStage") ||
                        "Add custom stage"
                      }
                    >
                      <Button
                        style={{ padding: "0" }}
                        type="text"
                        label={<PlusOutlined />}
                        onClick={onAddStage}
                      />
                    </Tooltip>
                  </div>
                )}
              </div>
              <div className="card_container">
                {stageList.length > 0 ? (
                  stageList.map((stage, index) => {
                    const isUserDefinedStage = workflowStages.some(
                      (workflowStage) =>
                        workflowStage.id === stage.id &&
                        !workflowStage.isDefault
                    );

                    return (
                      <React.Fragment key={stage.id}>
                        {index === placeholderIndex &&
                          snapshot.draggingOverWith === draggedItem && (
                            <div
                              className={`dropzone ${
                                isCorrect ? "correct" : "wrong"
                              }`}
                            >
                              {isCorrect
                                ? getTranslation("workflow.correctPosition")
                                : getTranslation("workflow.wrongPosition")}
                            </div>
                          )}

                        <Draggable draggableId={`${stage.id}`} index={index}>
                          {(provided, snapshot) => (
                            <div
                              className={`card single_stage_card heading2 ${
                                snapshot.isDragging ? "dragging" : ""
                              }`}
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              onClick={() => {
                                if (isUserDefinedStage && onEditStage) {
                                  onEditStage(stage);
                                }
                              }}
                              style={{
                                ...provided.draggableProps.style,
                                cursor: isUserDefinedStage ? "pointer" : "grab",
                              }}
                            >
                              <span>{stage.name}</span>
                              {isUserDefinedStage && (
                                <EditOutlined
                                  style={{
                                    color: "#1890ff",
                                    fontSize: "14px",
                                    marginLeft: "8px",
                                  }}
                                />
                              )}
                            </div>
                          )}
                        </Draggable>
                      </React.Fragment>
                    );
                  })
                ) : (
                  <div className="empty_container">
                    <Empty />
                  </div>
                )}
                {provided.placeholder}
              </div>
            </div>
          )}
        </Droppable>

        <Droppable droppableId="finalList">
          {(provided, snapshot) => (
            <div
              className="card_list_container"
              ref={provided.innerRef}
              {...provided.droppableProps}
              style={{ width: isLifeCycle ? "320px" : "380px" }}
            >
              <p className="heading2 card_title">
                {isLifeCycle
                  ? getTranslation("workflow.finalLifeCycleStage")
                  : getTranslation("workflow.finalStage")}
              </p>
              <div className="card_container">
                {finalList.length > 0 ? (
                  finalList.map((stage, index) => {
                    const isUserDefinedStage = workflowStages.some(
                      (workflowStage) =>
                        workflowStage.id === stage.id &&
                        !workflowStage.isDefault
                    );

                    return (
                      <React.Fragment key={stage.id}>
                        {index === placeholderIndex &&
                          snapshot.draggingOverWith === draggedItem && (
                            <div
                              className={`dropzone ${
                                isCorrect ? "correct" : "wrong"
                              }`}
                            >
                              {isCorrect
                                ? getTranslation("workflow.correctPosition")
                                : getTranslation("workflow.wrongPosition")}
                            </div>
                          )}

                        <Draggable draggableId={`${stage.id}`} index={index}>
                          {(provided, snapshot) => (
                            <div
                              className={`card final_stage_card ${
                                snapshot.isDragging ? "dragging" : ""
                              } ${
                                selectedStage && selectedStage === stage.name
                                  ? "final_stage_card_selected"
                                  : ""
                              }`}
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              onClick={
                                handleSelectFinalStep
                                  ? () => handleSelectFinalStep(stage)
                                  : () => {}
                              }
                            >
                              <div className="final_stage_inside_card">
                                <div className="stage_count_container">
                                  {index + 1}
                                </div>
                                <div
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                  }}
                                >
                                  <p className="heading2">{stage.name}</p>
                                  {isUserDefinedStage && (
                                    <EditOutlined
                                      style={{
                                        color: "#1890ff",
                                        fontSize: "14px",
                                      }}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (onEditStage) {
                                          onEditStage(stage);
                                        }
                                      }}
                                    />
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      </React.Fragment>
                    );
                  })
                ) : (
                  <div className="empty_container">
                    <Empty />
                  </div>
                )}
                {provided.placeholder}
              </div>
            </div>
          )}
        </Droppable>
      </div>
    </DragDropContext>
  );
};

export default WorkflowDragAndDrop;
