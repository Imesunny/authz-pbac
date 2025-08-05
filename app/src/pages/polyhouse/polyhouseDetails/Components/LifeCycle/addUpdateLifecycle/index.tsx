import { useForm } from "@/components/common/form";
import WorkflowDragAndDrop from "@/components/common/workflowDrag&Drop";
// import { WORKFLOW_STAGE_LIST } from "@/config/consts";
import routePaths from "@/config/routePaths";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { Polyhouse } from "@/pages/farm/types";
import {
  workflowStage,
  workflowStageNurseries,
  workflowStageZones,
} from "@/pages/workflow/types";
import FarmSelectors from "@/redux/farm/farmSelectors";
import PolyhouseActions from "@/redux/polyhouse/action";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import WorkflowActions from "@/redux/workflow/actions";
import WorkflowSelectors from "@/redux/workflow/selectors";
import { getTranslation } from "@/translation/i18n";
import { DragUpdate, DropResult } from "@hello-pangea/dnd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import LifeCycleStages from "../LifeCycleStages";
import "../style.scss";
import { isConfigureForNursery } from "../util";
import Header from "./Header";
import SelectedStepConfigure from "./SelectedStepConfigure";
import SelectWorkflowTemplateModal from "./SelectWorkflowTemplateModal";
import StartLifeCycle from "./StartLifeCycle";
import {
  sortStagesByType,
  UserDefinedStage,
} from "@/pages/workflow/addUpdateWorkflow";
import { v4 as uuidv4 } from "uuid";
import AddStageModal from "@/pages/workflow/addStageModal";

const AddUpdateLifeCycle = () => {
  const [form] = useForm();
  const { polyhouseId, lifeCycleId } = useParams();
  const navigate = useNavigate();

  const dispatch = useAppDispatch();

  const [isSelectWorkflowModalOpen, setIsSelectWorkflowModalOpen] = useState(
    lifeCycleId ? false : true
  );
  const [selectedWorkflowTemplate, setSelectedWorkflowTemplate] = useState("");
  const [stageList, setStageList] = useState<workflowStage[]>([]);
  const [finalList, setFinalList] = useState<workflowStage[]>([]);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState(true);
  const [placeholderIndex, setPlaceholderIndex] = useState<number | null>(null);
  const [selectedStepConfigure, setSelectedStepConfigure] =
    useState<workflowStage>();
  const [isStartLifeCycleBtnVisible, setIsStartLifeCycleBtnVisible] =
    useState(false);
  const [isLifeCycleUpdateButtonDisable, setIsLifeCycleUpdateButtonDisable] =
    useState(false);
  const [fieldData, setFieldData] = useState({
    name: "New Life cycle",
    description: "",
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentStage, setCurrentStage] = useState<UserDefinedStage | null>(
    null
  );
  const [localUserDefinedStages, setLocalUserDefinedStages] = useState<
    UserDefinedStage[]
  >([]);

  const workflowList = useAppSelector(WorkflowSelectors.SelectWorkflowOptions);
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const workflowStages: UserDefinedStage[] = useAppSelector((state) =>
    WorkflowSelectors.SelectUserDefinedStages(state)
  );

  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId || "")
  );

  const isFarmTypeOpen = selectedFarm && selectedFarm?.farmType === "OPEN";

  const selectedPolyhouse = useAppSelector(
    PolyhouseSelectors.SelectSelectedPolyhouse
  );

  const selectedWorkflow = useAppSelector((state) =>
    WorkflowSelectors.SelectWorkflowByWorkflowId(
      state,
      selectedWorkflowTemplate
    )
  );

  const selectedLifeCycle = useAppSelector((state) =>
    PolyhouseSelectors.SelectLifeCycleByInstanceId(state, lifeCycleId)
  );
  const selectedLifeCycleList = useAppSelector((state) =>
    PolyhouseSelectors.SelectLifeCycles(state)
  );

  const handleInitWorkflowRequest = () => {
    dispatch(WorkflowActions.requestWorkflow());
  };

  const handleCloseWorkflowModal = () => {
    setIsSelectWorkflowModalOpen(false);
  };

  const handleSelectWorkflow = (value: string) => {
    setSelectedWorkflowTemplate(value);

    if (!value) setFinalList([]);
  };

  const resetDragState = () => {
    setDraggedItem(null);
    setIsCorrect(true);
    setPlaceholderIndex(null);
  };

  const reorder = (
    list: workflowStage[],
    startIndex: number,
    endIndex: number
  ) => {
    const result = Array.from(list);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    const sortedStages = sortStagesByType(result);
    return sortedStages;
  };

  // useEffect(() => {
  //   if (workflowStages && workflowStages.length > 0) {
  //     const allStages = [
  //       // ...WORKFLOW_STAGE_LIST,
  //       ...workflowStages.map((stage, i) => ({
  //         id: stage.id,
  //         name: stage.name,
  //         description: stage.description,
  //         stepId: stage.id,
  //         sequence: i + 6,
  //       })),
  //     ];

  //     setStageList(allStages);
  //   }
  //   // else {
  //   //   setStageList(WORKFLOW_STAGE_LIST);
  //   // }
  // }, [workflowStages]);

  useEffect(() => {
    // Combine Redux stages with local stages
    const allUserStages = [...workflowStages, ...localUserDefinedStages];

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
  }, [workflowStages, localUserDefinedStages]);

  useEffect(() => {
    dispatch(WorkflowActions.requestUserDefinedStages());
  }, []);

  const move = (
    source: workflowStage[],
    destination: workflowStage[],
    droppableSource: { index: number; droppableId: string },
    droppableDestination: { index: number; droppableId: string }
    // isStageList: boolean = false
  ) => {
    const sourceClone = Array.from(source);
    const destClone = Array.from(destination);
    const [removed] = sourceClone.splice(droppableSource.index, 1);

    destClone.splice(droppableDestination.index, 0, removed);
    // sourceClone.sort((a, b) => a.sequence - b.sequence);

    // if (isStageList) {
    //   destClone.sort((a, b) => a.sequence - b.sequence);
    // }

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
        // const sortedStageList = reorderedList.sort(
        //   (a, b) => a.sequence - b.sequence
        // );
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
      // const sortedStageList = result.stageList.sort(
      //   (a, b) => a.sequence - b.sequence
      // );
      setStageList(result.stageList);
      setFinalList(result.finalList);

      if (destination.droppableId === "finalList") {
        form.resetFields();
        setSelectedStepConfigure(result.newStepAdded);
      }
    }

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

  const handleEditStepConfigure = (stage: workflowStage) => {
    form.resetFields();
    setSelectedStepConfigure(stage);

    form.setFields([
      {
        name: "duration",
        value: stage.duration,
        errors: [],
      },
      {
        name: "type",
        value:
          !isFarmTypeOpen && isConfigureForNursery(stage.name)
            ? stage?.nurseryId
            : stage.zoneId,
        errors: [],
      },
    ]);
  };

  const handleFieldDataChange = (value: string, name: string) => {
    setFieldData({ ...fieldData, [name]: value });
  };

  const handleSetLifeCycleData = () => {
    const nurseryIds =
      selectedLifeCycle?.workflowInstanceSteps[0]?.nurseries?.map(
        (nursery: workflowStageNurseries) => nursery.nurseryId
      );
    const zoneIds = selectedLifeCycle?.workflowInstanceSteps[0]?.zones?.map(
      (zone: workflowStageZones) => zone.zoneId
    );
    setFieldData({
      name: selectedLifeCycle?.name,
      description: selectedLifeCycle?.description,
    });

    const updatedInstancesSteps = selectedLifeCycle?.workflowInstanceSteps?.map(
      (step: workflowStage) => {
        return {
          ...step,
          nurseryId: step?.nurseries?.map(
            (nursery: workflowStageNurseries) => nursery.nurseryId
          ),
          zoneId: step?.zones?.map((zone: workflowStageZones) => zone.zoneId),
        };
      }
    );

    setFinalList(updatedInstancesSteps);
    setSelectedStepConfigure(selectedLifeCycle?.workflowInstanceSteps[0]);
    form.setFieldsValue({
      duration: selectedLifeCycle?.workflowInstanceSteps[0]?.duration,
      type:
        !isFarmTypeOpen &&
        isConfigureForNursery(selectedLifeCycle?.workflowInstanceSteps[0]?.name)
          ? nurseryIds
          : zoneIds,
    });

    let isLifeCycleBtnVisible = false;

    for (const step of updatedInstancesSteps) {
      if (
        step.duration &&
        ((Array.isArray(step.nurseryId) && step.nurseryId.length > 0) ||
          (Array.isArray(step.zoneId) && step.zoneId.length > 0))
      ) {
        isLifeCycleBtnVisible = true;
      } else {
        isLifeCycleBtnVisible = false;
        break;
      }
    }

    setIsStartLifeCycleBtnVisible(isLifeCycleBtnVisible);
  };

  useEffect(() => {
    if (!selectedPolyhouse && polyhouseId && selectedFarmId)
      dispatch(PolyhouseActions.requestPolyhouse(polyhouseId));
  }, [selectedFarmId]);

  useEffect(() => {
    if (selectedPolyhouse) {
      const isPolyhousesAreOfSameFarmId = selectedFarm.polyhouses.find(
        (polyhouse: Polyhouse) =>
          polyhouse.polyhouseId === selectedPolyhouse.polyhouseId
      );
      if (!isPolyhousesAreOfSameFarmId)
        navigate(isFarmTypeOpen ? routePaths.plot : routePaths.polyhouse);
    }
  }, [selectedPolyhouse, selectedFarm]);

  useEffect(() => {
    if (workflowList.length === 0) {
      handleInitWorkflowRequest();
    }
  }, []);

  useEffect(() => {
    if (!lifeCycleId && selectedWorkflow && selectedWorkflow?.workflowSteps) {
      setFinalList(selectedWorkflow?.workflowSteps);
      setSelectedStepConfigure(selectedWorkflow?.workflowSteps[0]);

      form.setFieldsValue({
        duration: selectedWorkflow?.workflowSteps[0]?.duration,
      });
    }
  }, [selectedWorkflow]);

  useEffect(() => {
    if (lifeCycleId && selectedLifeCycleList.length === 0) {
      dispatch(PolyhouseActions.requestLifeCycleForPolyhouse(polyhouseId));
    }
  }, [lifeCycleId]);

  useEffect(() => {
    if (lifeCycleId && selectedLifeCycle?.workflowInstanceId) {
      handleSetLifeCycleData();

      if (selectedLifeCycle?.status !== "DRAFT") {
        const link = isFarmTypeOpen
          ? routePaths.plotStartLifeCycle
              .replace(":polyhouseId", polyhouseId ?? "")
              .replace(":lifeCycleId", lifeCycleId)
          : routePaths.startLifeCycle
              .replace(":polyhouseId", polyhouseId ?? "")
              .replace(":lifeCycleId", lifeCycleId);

        navigate(link, { replace: true });
      }
    }
  }, [selectedLifeCycle]);

  const handleAddUserDefinedStage = (
    stage: Omit<
      UserDefinedStage,
      "id" | "farmId" | "organisationId" | "createdAt" | "updatedAt"
    >
  ) => {
    const newStage: UserDefinedStage = {
      ...stage,
      id: uuidv4(),
      farmId: "",
      organisationId: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDefault: false,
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

    // Update stageList
    setStageList(
      (prev) =>
        prev?.map((stage) =>
          stage.id === updatedStage.id
            ? {
                ...stage,
                name: updatedStage.name,
                description: updatedStage.description,
                type: updatedStage.type,
              }
            : stage
        ) || []
    );

    // Update finalList if the stage is there
    setFinalList((prev) =>
      prev.map((stage) =>
        stage.id === updatedStage.id
          ? {
              ...stage,
              name: updatedStage.name,
              description: updatedStage.description,
              type: updatedStage.type,
            }
          : stage
      )
    );
  };

  const handleDeleteUserDefinedStage = (stageId: string) => {
    setLocalUserDefinedStages((prev) =>
      prev.filter((stage) => stage.id !== stageId)
    );

    setStageList((prev) => prev?.filter((stage) => stage.id !== stageId) || []);

    setFinalList((prev) => prev.filter((stage) => stage.id !== stageId));
  };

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
    setStageList(updateStageList);

    const updateFinalList = finalList.map((step) => {
      if (step.stepId === stage.id) {
        return {
          ...step,
          ...stage,
        };
      }
      return step;
    });

    setFinalList(updateFinalList);
  };

  const handleDeleteStagesLocally = (stage: UserDefinedStage) => {
    const updateStageList =
      stageList?.filter((step) => step.stepId !== stage.stepId) || [];
    setStageList(updateStageList);

    const updateFinalList =
      finalList.filter((step) => step.stepId !== stage.stepId) || [];
    setFinalList(updateFinalList);
  };

  const modalOpenHandle = (stage: workflowStage | null) => {
    setCurrentStage(stage as UserDefinedStage | null);
    setIsModalOpen(true);
  };

  return (
    <div>
      <AddStageModal
        isModalOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        currentStage={currentStage}
        onAddStage={handleAddUserDefinedStage}
        onUpdateStage={handleUpdateUserDefinedStage}
        onDeleteStage={handleDeleteUserDefinedStage}
        workflowId={lifeCycleId}
        updateStagesLocally={updateStagesLocally}
        handleDeleteStagesLocally={handleDeleteStagesLocally}
        isUpdateWorkflow={false}
      />

      <div className="lifecycle_main_container">
        <Header
          finalList={finalList}
          fieldData={fieldData}
          onFieldDataChange={handleFieldDataChange}
          isLifeCycleUpdateButtonDisable={isLifeCycleUpdateButtonDisable}
        />

        <div className="lifecycle_container">
          {lifeCycleId || selectedWorkflowTemplate ? (
            <LifeCycleStages
              list={finalList}
              selectedStep={selectedStepConfigure?.name ?? ""}
              onClick={handleEditStepConfigure}
              workflowStages={workflowStages}
              modalOpenHandle={modalOpenHandle}
            />
          ) : (
            <WorkflowDragAndDrop
              onDragEnd={onDragEnd}
              onDragUpdate={onDragUpdate}
              setDraggedItem={setDraggedItem}
              stageList={stageList}
              placeholderIndex={placeholderIndex}
              draggedItem={draggedItem}
              isCorrect={isCorrect}
              finalList={finalList}
              selectedStage={selectedStepConfigure?.name}
              handleSelectFinalStep={handleEditStepConfigure}
              isLifeCycle
              // Add these new props for stage management
              showAddStageButton={true}
              onAddStage={() => {
                setCurrentStage(null);
                setIsModalOpen(true);
              }}
              onEditStage={(stage) => {
                setCurrentStage(stage as unknown as UserDefinedStage);
                setIsModalOpen(true);
              }}
              workflowStages={[...workflowStages, ...localUserDefinedStages]}
            />
          )}

          {finalList.length > 0 && (
            <SelectedStepConfigure
              finalList={finalList}
              form={form}
              selectedStepConfigure={selectedStepConfigure}
              setFinalList={setFinalList}
              setIsLifeCycleUpdateButtonDisable={
                setIsLifeCycleUpdateButtonDisable
              }
            />
          )}

          {isStartLifeCycleBtnVisible && (
            <div className="card_list_container configure_container">
              <p className="heading2 card_title">
                {getTranslation(
                  "polyhouse.polyhouseDetails.lifecycle.startLifeCycle"
                )}
              </p>

              <StartLifeCycle startLifecycleStage={finalList[0]} />
            </div>
          )}
        </div>

        <SelectWorkflowTemplateModal
          isSelectWorkflowModalOpen={isSelectWorkflowModalOpen}
          handleCloseWorkflowModal={handleCloseWorkflowModal}
          handleSelectWorkflow={handleSelectWorkflow}
          selectedWorkflowTemplate={selectedWorkflowTemplate}
        />
      </div>
    </div>
  );
};

export default AddUpdateLifeCycle;
