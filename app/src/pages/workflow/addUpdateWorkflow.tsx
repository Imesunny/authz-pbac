/* eslint-disable */
import Button from "@/components/common/button";
import FullAlertError from "@/components/common/error/FullAlertError";
import Form, { useForm } from "@/components/common/form";
import Input from "@/components/common/input";
import Card from "@/components/ui/card";
import routePaths from "@/config/routePaths";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import { makeRequestingSelector } from "@/redux/requesting/requestingSelector";
import WorkflowActions from "@/redux/workflow/actions";
import WorkflowSelectors from "@/redux/workflow/selectors";
import { getTranslation } from "@/translation/i18n";
import {
  DragDropContext,
  Draggable,
  DragUpdate,
  Droppable,
  DropResult,
} from "@hello-pangea/dnd";
import { Empty } from "antd";
import React, { useEffect, useState } from "react";
import { IoClose } from "react-icons/io5";
import { useNavigate, useParams } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import "./style.scss";
import { workflowPayload, workflowStage } from "./types";
import WorkflowEditableField from "./WorkflowEditableField";
import { PlusOutlined, EditOutlined } from "@ant-design/icons";
import Tooltip from "@/components/common/tooltip";
import AddStageModal from "./addStageModal";

enum StepType {
  GERMINATION = "Germination",
  NURSERY = "Nursery",
  VEGETATIVE = "Vegetative",
  FLOWERING_FRUITING = "Flowering/Fruiting",
  HARVEST = "Harvest",
}

export const isUuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// Define the order for sorting
const STAGE_TYPE_ORDER = [
  StepType.GERMINATION,
  StepType.NURSERY,
  StepType.VEGETATIVE,
  StepType.FLOWERING_FRUITING,
  StepType.HARVEST,
];

// Create the sorting function
export const sortStagesByType = (stages: any[]) => {
  return stages.sort((a, b) => {
    const aIndex = STAGE_TYPE_ORDER.indexOf(a.type as StepType);
    const bIndex = STAGE_TYPE_ORDER.indexOf(b.type as StepType);

    // If type is not in the predefined order, put it at the end
    const aOrder = aIndex === -1 ? STAGE_TYPE_ORDER.length : aIndex;
    const bOrder = bIndex === -1 ? STAGE_TYPE_ORDER.length : bIndex;

    return aOrder - bOrder;
  });
};

export interface UserDefinedStage {
  id: string;
  name: string;
  description: string;
  farmId: string;
  organisationId: string;
  createdAt: string;
  updatedAt: string;
  type: string;
  isDefault?: boolean;
  stepId?: string;
}

export const fieldMap = {
  name: {
    field: "name",
  },
  description: {
    field: "description",
  },
};

const selectLoading = makeRequestingSelector();
const selectError = makeSelectErrorModel();

const AddUpdateWorkflow = () => {
  const dispatch = useAppDispatch();
  const [form] = useForm();
  const navigate = useNavigate();

  const { workflowId } = useParams();

  const [isCorrect, setIsCorrect] = useState(true);
  const [updateButtonDisable, setUpdateButtonDisable] = useState(true);
  const [stageList, setStageList] = useState<workflowStage[]>([]);
  const [finalList, setFinalList] = useState<workflowStage[]>([]);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [placeholderIndex, setPlaceholderIndex] = useState<number | null>(null);
  const [fieldData, setFieldData] = useState({
    name: "New Template",
    description: "",
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentStage, setCurrentStage] = useState<UserDefinedStage | null>(
    null
  );
  const [selectedStepConfigure, setSelectedStepConfigure] =
    useState<workflowStage>();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [localUserDefinedStages, setLocalUserDefinedStages] = useState<
    UserDefinedStage[]
  >([]);
  console.log("localUserDefinedStages", localUserDefinedStages);

  const error = useAppSelector((state) =>
    selectError(
      state,
      workflowId
        ? WorkflowActions.UPDATE_WORKFLOW_FINISHED
        : WorkflowActions.CREATE_WORKFLOW_FINISHED
    )
  );

  const loading = useAppSelector((state) =>
    selectLoading(state, [WorkflowActions.CREATE_WORKFLOW])
  );

  const selectedWorkflow = useAppSelector((state) =>
    WorkflowSelectors.SelectWorkflowByWorkflowId(state, workflowId)
  );

  const workflowStages: UserDefinedStage[] = useAppSelector((state) =>
    WorkflowSelectors.SelectUserDefinedStages(state)
  );

  const reorder = (
    list: workflowStage[],
    startIndex: number,
    endIndex: number
  ) => {
    const result = Array.from(list);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);

    // // Separate and sort default stages
    // const defaultStages = result.filter((item) =>
    //   WORKFLOW_STAGE_LIST.some((stage) => stage.name === item.name)
    // );
    // const sortedDefaultStages = defaultStages.sort(
    //   (a, b) => a.sequence - b.sequence
    // );

    // // Find indices where user stages were in the original reordered list
    // const finalList: workflowStage[] = [];
    // result.forEach((item) => {
    //   const isDefaultStage = WORKFLOW_STAGE_LIST.some(
    //     (stage) => stage.name === item.name
    //   );
    //   if (!isDefaultStage) {
    //     finalList.push(item);
    //     // If it's a user stage, add it directly to maintain its position
    //   } else {
    //     // If it's a default stage, take the next sorted default stage
    //     const nextDefaultStage = sortedDefaultStages.shift();
    //     if (nextDefaultStage) {
    //       finalList.push(nextDefaultStage);
    //     }
    //   }
    // });

    // return finalList;

    const sortedStages = sortStagesByType(result);
    return sortedStages;
  };

  const move = (
    source: workflowStage[],
    destination: workflowStage[],
    droppableSource: { index: number; droppableId: string },
    droppableDestination: { index: number; droppableId: string }
  ) => {
    const sourceClone = Array.from(source);
    const destClone = Array.from(destination);
    const [removed] = sourceClone.splice(droppableSource.index, 1);

    destClone.splice(droppableDestination.index, 0, removed);
    const sourceCloneSorted = sortStagesByType(sourceClone);
    const destCloneSorted = sortStagesByType(destClone);
    return {
      stageList:
        droppableSource.droppableId === "stageList"
          ? sourceCloneSorted
          : destCloneSorted,
      finalList:
        droppableSource.droppableId === "stageList"
          ? destCloneSorted
          : sourceCloneSorted,
      newStepAdded: removed,
    };
  };

  const resetDragState = () => {
    setDraggedItem(null);
    setIsCorrect(true);
    setPlaceholderIndex(null);
  };

  const onDragEnd = (result: DropResult) => {
    const { source, destination } = result;

    if (!destination) {
      return;
    }

    if (source.droppableId === destination.droppableId) {
      const reorderedList = reorder(
        source.droppableId === "stageList" ? stageList : finalList,
        source.index,
        destination.index
      );

      if (source.droppableId === "stageList") {
        setStageList(reorderedList);
      } else {
        setFinalList(reorderedList);
      }
    } else {
      const result = move(
        source.droppableId === "stageList" ? stageList : finalList,
        source.droppableId === "stageList" ? finalList : stageList,
        source,
        destination
      );

      setStageList(result.stageList);
      setFinalList(result.finalList);

      if (destination.droppableId === "finalList") {
        form.resetFields();
        setSelectedStepConfigure(result.newStepAdded);
      }
    }

    setUpdateButtonDisable(false);
    resetDragState();
  };

  const onDragUpdate = (update: DragUpdate) => {
    const { destination, draggableId } = update;

    if (!destination) {
      setIsCorrect(true);
      setPlaceholderIndex(null);
      return;
    }

    const list =
      destination.droppableId === "stageList" ? stageList : finalList;

    const nextSequence = list[destination.index]?.sequence || Infinity;

    setIsCorrect(+draggableId - nextSequence === 0);
    setPlaceholderIndex(destination.index);
  };

  const handleSubmit = () => {
    const workflowSteps: workflowStage[] = [];

    finalList.forEach((stage, index) => {
      const previousStage: workflowStage = workflowSteps[index - 1];

      if (previousStage) {
        workflowSteps.push({
          name: stage.name,
          stepId: stage.stepId ? stage.stepId : uuidv4(),
          description: "",
          parentId: previousStage.stepId,
          sequence: index + 1,
          duration: stage.duration ? stage.duration : 1,
          type: stage.type || "",
        });
      } else {
        workflowSteps.push({
          name: stage.name,
          stepId: stage.stepId ? stage.stepId : uuidv4(),
          description: "",
          parentId: null,
          sequence: index + 1,
          duration: stage.duration ? stage.duration : 1,
          type: stage.type || "",
        });
      }
    });

    // If it's creating a new workflow, remove stepId from custom stages (isDefault: false)
    if (!workflowId) {
      workflowSteps.forEach((step) => {
        // Find the corresponding stage in finalList to check isDefault
        const correspondingStage = finalList.find(
          (stage) => stage.name === step.name
        );
        if (correspondingStage && correspondingStage.isDefault === false) {
          delete step.stepId;
        } else {
          delete step.name;
          delete step.description;
        }
      });
    } else {
      workflowSteps.forEach((step) => {
        if (step.stepId && isUuidPattern.test(step.stepId)) {
          // If stepId is a UUID (generated), remove it
          delete step.stepId;
        } else {
          // If stepId is not a UUID (existing/predefined), remove name and description
          delete step.name;
          delete step.description;
        }
      });
    }

    const payload: workflowPayload = {
      name: fieldData.name,
      description: fieldData.description,
      workflowSteps,
    };

    if (workflowId) {
      dispatch(
        WorkflowActions.updateWorkflow({
          payload,
          workflowId,
          isRedirect: true,
        })
      );
    } else {
      dispatch(
        WorkflowActions.createWorkflow({
          payload,
        })
      );
    }
  };

  const handleSetUpdateData = () => {
    const unSelectStags: workflowStage[] = [];
    const selectedStags: workflowStage[] = [];

    const allStages: workflowStage[] = [];

    if (stageList && stageList.length === 0) {
      if (workflowStages && workflowStages.length > 0) {
        workflowStages.forEach((stage, i) => {
          allStages.push({
            id: stage.id,
            name: stage.name,
            description: stage.description,
            stepId: stage.id,
            sequence: i + 6,
            type: stage.type || "",
            isDefault: stage.isDefault || false,
          });
        });
      }

      if (selectedWorkflow && selectedWorkflow.workflowSteps) {
        selectedWorkflow.workflowSteps.forEach(
          (workflowStep: workflowStage) => {
            const existingStage = allStages.find(
              (stage) => stage.stepId === workflowStep.stepId
            );

            if (!existingStage) {
              allStages.push({
                id: workflowStep.stepId || workflowStep.sequence,
                name: workflowStep.name,
                description: workflowStep.description || "",
                stepId: workflowStep.stepId,
                sequence: allStages.length + 6,
                type: workflowStep.type || "",
                isDefault: workflowStep.isDefault || false,
              });
            }
          }
        );
      }

      setFieldData({
        name: selectedWorkflow?.name,
        description: selectedWorkflow?.description,
      });

      setSelectedStepConfigure(selectedWorkflow?.workflowSteps[0]);

      form.setFieldsValue({
        duration: selectedWorkflow?.workflowSteps[0]?.duration,
      });

      allStages.forEach((stage) => {
        const findStagePresent = selectedWorkflow.workflowSteps.find(
          (step: workflowStage) => step.name === stage.name
        );

        if (findStagePresent) {
          selectedStags.push({
            ...stage,
            ...findStagePresent,
            id: findStagePresent.sequence,
          });
        } else {
          // Ensure id is a number for workflowStage type
          unSelectStags.push({
            ...stage,
            id: stage.sequence,
          });
        }
      });

      // Sort selectedStags by sequence
      selectedStags.sort((a, b) => a.sequence - b.sequence);

      // Sort unSelectStags by type before setting to stageList
      const sortedUnSelectStags = sortStagesByType(unSelectStags);

      setStageList(sortedUnSelectStags);
      setFinalList(selectedStags);
    }
  };

  useEffect(() => {
    // Combine Redux stages with local stages
    const allUserStages = [...workflowStages];

    if (
      allUserStages &&
      allUserStages.length > 0 &&
      stageList &&
      stageList.length === 0
    ) {
      const allStages = [
        ...allUserStages.map((stage, i) => ({
          id: stage.id,
          name: stage.name,
          description: stage.description,
          stepId: stage.id,
          sequence: i + 6,
          type: stage.type || "",
          isDefault: stage.isDefault || false,
        })),
      ];
      const sortedStages = sortStagesByType(allStages);
      setStageList(sortedStages);
    }
  }, [workflowStages]);

  const handleFieldDataChange = (value: string, name: string) => {
    setFieldData({ ...fieldData, [name]: value });
  };

  const handleConfigureValueChange = (_: any, allValues: any) => {
    const tempFinalList: any[] = [...finalList];

    const stageIndex = tempFinalList.findIndex(
      (finalStep) => finalStep.sequence === selectedStepConfigure?.sequence
    );

    if (stageIndex !== -1) {
      const finalStep = { ...tempFinalList[stageIndex] };

      finalStep.duration = +allValues.duration;
      tempFinalList[stageIndex] = finalStep;
    }

    setFinalList(tempFinalList);
    setUpdateButtonDisable(false);
  };

  const handleEditStepConfigure = (stage: workflowStage) => {
    form.resetFields();
    setSelectedStepConfigure(stage);

    form.setFields([
      {
        name: "duration",
        value: stage.duration,
        errors: [],
      },
    ]);
  };

  // Add these handler functions
  const handleAddUserDefinedStage = (
    stage: Omit<
      UserDefinedStage,
      "id" | "farmId" | "organisationId" | "createdAt" | "updatedAt"
    >
  ) => {
    const newStage: UserDefinedStage = {
      ...stage,
      id: uuidv4(),
      farmId: "", // You might need to get this from context/props
      organisationId: "", // You might need to get this from context/props
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setLocalUserDefinedStages((prev) => [...prev, newStage]);

    // Update stageList to include the new stage
    const newStageForList = {
      id: newStage.id,
      name: newStage.name,
      description: newStage.description,
      stepId: newStage.id,
      sequence: (stageList?.length || 0) + 6,
      type: newStage.type,
      isDefault: false,
    };

    setStageList((prev) =>
      sortStagesByType([...(prev || []), newStageForList])
    );
  };

  const handleUpdateUserDefinedStage = (updatedStage: UserDefinedStage) => {
    setLocalUserDefinedStages((prev) =>
      prev.map((stage) =>
        stage.id === updatedStage.id
          ? { ...updatedStage, updatedAt: new Date().toISOString() }
          : stage
      )
    );

    const updatedStageList =
      stageList?.map((stage) =>
        stage.id === updatedStage.id
          ? {
              ...stage,
              name: updatedStage.name,
              description: updatedStage.description,
              type: updatedStage.type,
            }
          : stage
      ) || [];
    setStageList(sortStagesByType(updatedStageList));

    const updatedFinalList =
      finalList?.map((stage) =>
        stage.id === updatedStage.id
          ? {
              ...stage,
              name: updatedStage.name,
              description: updatedStage.description,
              type: updatedStage.type,
            }
          : stage
      ) || [];
    setFinalList(sortStagesByType(updatedFinalList));
  };

  const handleDeleteUserDefinedStage = (stageId: string) => {
    setLocalUserDefinedStages((prev) =>
      prev.filter((stage) => stage.id !== stageId)
    );

    // Remove from stageList
    setStageList((prev) => prev?.filter((stage) => stage.id !== stageId) || []);

    // Remove from finalList
    setFinalList((prev) => prev.filter((stage) => stage.id !== stageId));
  };

  useEffect(() => {
    if (workflowId && !selectedWorkflow) {
      dispatch(WorkflowActions.requestWorkflow());
    }
  }, [workflowId, selectedWorkflow]);

  useEffect(() => {
    dispatch(WorkflowActions.requestUserDefinedStages());
  }, []);

  useEffect(() => {
    if (workflowId && selectedWorkflow) {
      handleSetUpdateData();
    }
  }, [workflowId, selectedWorkflow, workflowStages]);

  const updateStagesLocally = (stage: UserDefinedStage) => {
    const updateStageList = stageList?.map((step) => {
      if (step.stepId === stage.id) {
        return {
          ...step,
          ...stage,
        };
      }
      return step;
    });
    setStageList(sortStagesByType(updateStageList));

    const updateFinalList = finalList.map((step) => {
      if (step.stepId === stage.id) {
        return {
          ...step,
          ...stage,
        };
      }
      return step;
    });
    setFinalList(sortStagesByType(updateFinalList));
  };

  const handleDeleteStagesLocally = (stage: UserDefinedStage) => {
    const updateStageList =
      stageList?.filter((step) => step.stepId !== stage.stepId) || [];
    setStageList(updateStageList);

    const updateFinalList =
      finalList.filter((step) => step.stepId !== stage.stepId) || [];
    setFinalList(updateFinalList);
  };

  return (
    <Card style={{ padding: 0 }}>
      <AddStageModal
        isModalOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        currentStage={currentStage}
        onAddStage={handleAddUserDefinedStage}
        onUpdateStage={handleUpdateUserDefinedStage}
        onDeleteStage={handleDeleteUserDefinedStage}
        workflowId={workflowId}
        updateStagesLocally={updateStagesLocally}
        handleDeleteStagesLocally={handleDeleteStagesLocally}
        isUpdateWorkflow={true}
      />
      <div className="workflow_main_container">
        <div>
          <div className="worflow_header">
            <p className="heading2">
              <WorkflowEditableField
                fieldName="name"
                value={fieldData.name}
                placeholder={getTranslation("global.namePlaceholder")}
                errorMsg={getTranslation("global.nameError")}
                stageList={finalList}
                handleSubmit={handleFieldDataChange}
                dataTestid="name-input"
              >
                <p className="heading1">{fieldData?.name ?? "-"}</p>
              </WorkflowEditableField>
            </p>

            <div
              style={{
                display: "flex",
                gap: "20px",
                alignItems: "center",
              }}
            >
              {finalList.length > 0 && (
                <div>
                  {workflowId ? (
                    !updateButtonDisable && (
                      <Button
                        disabled={updateButtonDisable}
                        label={`${getTranslation(
                          "global.update"
                        )} ${getTranslation("global.templates")}`}
                        onClick={handleSubmit}
                        data-testid="update-btn"
                      />
                    )
                  ) : (
                    <Button
                      loading={loading}
                      label={`${getTranslation("global.add")} ${getTranslation(
                        "global.templates"
                      )}`}
                      onClick={handleSubmit}
                    />
                  )}
                </div>
              )}

              <IoClose
                className="close-icon"
                onClick={() => navigate(routePaths.template)}
                data-testid="lifeCycle-close-icon"
              />
            </div>
          </div>

          <WorkflowEditableField
            fieldName="description"
            value={fieldData?.description}
            placeholder={getTranslation("global.descriptionPlaceholder")}
            errorMsg={getTranslation("global.descriptionError")}
            stageList={finalList}
            handleSubmit={handleFieldDataChange}
            dataTestid="description-input"
          >
            <p className="bodyText">
              {fieldData?.description
                ? fieldData.description
                : getTranslation(
                    "polyhouse.polyhouseDetails.lifecycle.templateDescriptionPlaceholder"
                  )}
            </p>
          </WorkflowEditableField>
        </div>

        <FullAlertError error={error} />

        <div style={{ display: "flex", gap: "40px", overflow: "auto" }}>
          <DragDropContext
            onDragEnd={onDragEnd}
            onDragUpdate={onDragUpdate}
            onDragStart={(start) => setDraggedItem(start.draggableId)}
          >
            <div className="workflow_container">
              <Droppable droppableId="stageList">
                {(provided, snapshot) => (
                  <div
                    className="card_list_container"
                    ref={provided.innerRef}
                    {...provided.droppableProps}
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
                        {getTranslation("workflow.selectStage")}
                      </p>
                      <div>
                        <Tooltip
                          title={getTranslation("workflow.addCustomStage")}
                        >
                          <Button
                            style={{ padding: "0" }}
                            type="text"
                            label={<PlusOutlined />}
                            onClick={() => {
                              setCurrentStage(null);
                              setIsModalOpen(true);
                            }}
                          />
                        </Tooltip>
                      </div>
                    </div>
                    <div className="card_container">
                      {stageList && stageList.length > 0 ? (
                        stageList.map((stage, index) => {
                          const isUserDefinedStage =
                            workflowStages &&
                            workflowStages.length > 0 &&
                            !stage.isDefault;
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
                                      ? getTranslation(
                                          "workflow.correctPosition"
                                        )
                                      : getTranslation(
                                          "workflow.wrongPosition"
                                        )}
                                  </div>
                                )}

                              <Draggable
                                draggableId={`${stage.id}`}
                                index={index}
                              >
                                {(provided, snapshot) => (
                                  <div
                                    className={`card single_stage_card heading2 ${
                                      snapshot.isDragging ? "dragging" : ""
                                    }`}
                                    ref={provided.innerRef}
                                    {...provided.draggableProps}
                                    {...provided.dragHandleProps}
                                    onClick={() => {
                                      if (isUserDefinedStage) {
                                        setCurrentStage(
                                          stage as unknown as UserDefinedStage
                                        );
                                        setIsModalOpen(true);
                                      }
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
                  >
                    <p className="heading2 card_title">
                      {getTranslation("workflow.finalStage")}
                    </p>
                    <div className="card_container">
                      {finalList.length > 0 ? (
                        finalList.map((stage, index) => {
                          const isUserDefinedStage =
                            workflowStages &&
                            workflowStages.length > 0 &&
                            !stage.isDefault;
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
                                      ? getTranslation(
                                          "workflow.correctPosition"
                                        )
                                      : getTranslation(
                                          "workflow.wrongPosition"
                                        )}
                                  </div>
                                )}

                              <Draggable
                                draggableId={`${stage.id}`}
                                index={index}
                              >
                                {(provided, snapshot) => (
                                  <div
                                    className={`card final_stage_card heading2 ${
                                      snapshot.isDragging ? "dragging" : ""
                                    }`}
                                    ref={provided.innerRef}
                                    {...provided.draggableProps}
                                    {...provided.dragHandleProps}
                                    onClick={() =>
                                      handleEditStepConfigure(stage)
                                    }
                                  >
                                    <div className="stage_count_container">
                                      {index + 1}
                                    </div>

                                    <span>
                                      {stage.name}
                                      {isUserDefinedStage && (
                                        <EditOutlined
                                          style={{
                                            color: "#1890ff",
                                            fontSize: "14px",
                                            marginLeft: "8px",
                                          }}
                                          onClick={() => {
                                            if (isUserDefinedStage) {
                                              setCurrentStage(
                                                stage as unknown as UserDefinedStage
                                              );
                                              setIsModalOpen(true);
                                            }
                                          }}
                                        />
                                      )}
                                    </span>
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

          {finalList.length > 0 && (
            <div className="card_list_container configure_container">
              <p className="heading2 card_title">
                {getTranslation(
                  "polyhouse.polyhouseDetails.lifecycle.configure"
                )}{" "}
                {selectedStepConfigure?.name}
              </p>

              <div className="card_container">
                <Form
                  form={form}
                  layout="vertical"
                  onValuesChange={handleConfigureValueChange}
                >
                  <Input
                    label={getTranslation(
                      "polyhouse.polyhouseDetails.lifecycle.duration"
                    )}
                    type="number"
                    name="duration"
                    placeholder={getTranslation(
                      "polyhouse.polyhouseDetails.lifecycle.enterDuration"
                    )}
                    style={{ width: "100%" }}
                    testId="duration-input"
                    suffix={
                      <span className="suffix">
                        {getTranslation("global.days")}
                      </span>
                    }
                    rules={[
                      {
                        required: true,
                        message: getTranslation("global.quantityErrorMsg"),
                      },
                      () => ({
                        validator(_, value) {
                          const quantity = value !== "" ? +value : 0;

                          if (!value || quantity >= 1) {
                            return Promise.resolve();
                          }
                          return Promise.reject(
                            new Error(
                              getTranslation(
                                "polyhouse.polyhouseDetails.lifecycle.noOfDurationGreaterThanAndEqualToOneErrorMsg"
                              )
                            )
                          );
                        },
                      }),
                    ]}
                  />
                </Form>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default AddUpdateWorkflow;
