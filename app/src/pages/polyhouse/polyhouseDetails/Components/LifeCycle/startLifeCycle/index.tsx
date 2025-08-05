import Button from "@/components/common/button";
import DatePicker from "@/components/common/DatePicker";
import FullAlertError from "@/components/common/error/FullAlertError";
import Form, { FormItem, useForm } from "@/components/common/form";
import Input from "@/components/common/input";
import InputNumber from "@/components/common/input/inputNumber";
import PageLoading from "@/components/common/loading/PageLoading";
import Tooltip from "@/components/common/tooltip";
import Card from "@/components/ui/card";
import Select from "@/components/ui/select";
import Table from "@/components/ui/table";
import { CURRENCY, CURRENCY_SYMBOL } from "@/config/consts";
import routePaths from "@/config/routePaths";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { Nursery as NurseryType, Polyhouse, Zone } from "@/pages/farm/types";
import {
  HarvestCropsInLifeCyclePayload,
  InstanceStageMoveType,
  MoveCropsInLifeCyclePayload,
  WorkflowInstanceStep,
} from "@/pages/polyhouse/types";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FarmSelectors from "@/redux/farm/farmSelectors";
import PolyhouseActions from "@/redux/polyhouse/action";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import Fields from "@/utilities/fields/field";
import { applyFieldErrorsToForm, hasFieldErrors } from "@/utilities/formUtils";
import {
  getBackDate,
  isDateLessThanXDays,
  isDatePercentageCompleted,
  isWithinTenPercent,
  STANDARD_DATE_FORMAT,
} from "@/utilities/time";
import { Collapse, Modal, Steps, TableProps, theme } from "antd";
import dayjs from "dayjs";
import { cloneDeep } from "lodash";
import moment from "moment";
import { useEffect, useState } from "react";
import { IoClose } from "react-icons/io5";
import { MdError, MdKeyboardArrowRight } from "react-icons/md";
import { Link, useNavigate, useParams } from "react-router-dom";
import { formatArrayForOptions } from "../util";
import LifeCycleCostDetails from "./lifeCycleCostDetails";
import "./style.scss";
import EditLifecycle from "./editLifecycle";
import { removeByActionType } from "@/redux/error/errorAction";
import AddPlantPhysiology from "./addPlantPhysiology";
import PlantPhysiology from "./plantPhysiology";

export const cropHarvestFieldMap = {
  outboundQty: {
    field: "outboundQty",
  },
  mortalityQty: {
    field: "mortalityQty",
  },
  qty: {
    field: "qty",
  },
  pricePerUnit: {
    field: "pricePerUnit",
  },
};

export const cropMoveFieldMap = {
  outboundQty: {
    field: "outboundQty",
  },
  mortalityQty: {
    field: "mortalityQty",
  },
};

const isConfigureForNursery = (name: string | undefined) => {
  return name ? ["Germination", "Nursery"].includes(name) : false;
};

export const findCurrentStepIndex = (list: WorkflowInstanceStep[]) => {
  const firstIndexOfStep = [...list]
    .reverse()
    .findIndex((item) => item.qty >= 1);

  const selectedStepIndex =
    firstIndexOfStep === -1 ? 0 : list.length - 1 - firstIndexOfStep;

  return selectedStepIndex;
};

const selectError = makeSelectErrorModel();

const StartLifeCycle = () => {
  const { token } = theme.useToken();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { polyhouseId, lifeCycleId: workflowInstancesId } = useParams();
  const [moveCropsForm] = useForm();
  const [harvestCropsForm] = useForm();

  const [currentCompletedStep, setCurrentCompletedStep] = useState<any>(null);
  const [lifeCycleStageList, setLifeCycleStageList] = useState<any[]>([]);
  const [currentStage, setCurrentStage] = useState<WorkflowInstanceStep>();
  const [isCompletedLifeCycleModalOpen, setIsCompletedLifeCycleModalOpen] =
    useState(false);
  const [isCropMoveModalOpen, setIsCropMoveModalOpen] = useState(false);
  const [isCropHarvestModalOpen, setIsCropHarvestModalOpen] = useState(false);
  const [isDisableCropMoveQty, setIsDisableCropMoveQty] = useState(true);
  const [selectedSource, setSelectedSource] = useState<any>({});

  const isLifeCycleRefresh = useAppSelector((state) =>
    PolyhouseSelectors.SelectIsLifeCycleRefresh(state)
  );
  const currentWorkflowInstanceId = useAppSelector((state) =>
    PolyhouseSelectors.SelectCurrentWorkflowInstanceId(state)
  );

  const selectedLifeCycle = useAppSelector((state) =>
    PolyhouseSelectors.SelectLifeCycleByInstanceId(state, workflowInstancesId)
  );

  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId || "")
  );

  const isFarmTypeOpen = selectedFarm && selectedFarm?.farmType === "OPEN";

  const selectedPolyhouse = useAppSelector(
    PolyhouseSelectors.SelectSelectedPolyhouse
  );

  const loadingLifeCycle = useAppSelector((state) =>
    requestingSelector(state, [
      PolyhouseActions.REQUEST_LIFE_CYCLE_FOR_POLYHOUSE,
    ])
  );

  const loadingLifeCycleCompleted = useAppSelector((state) =>
    requestingSelector(state, [PolyhouseActions.LIFECYCLE_COMPLETED])
  );
  const loadingCropHarvested = useAppSelector((state) =>
    requestingSelector(state, [PolyhouseActions.HARVEST_CROPS_IN_LIFECYCLE])
  );

  const loadingCropMove = useAppSelector((state) =>
    requestingSelector(state, [PolyhouseActions.MOVE_CROPS_IN_LIFECYCLE])
  );

  const errorRequestLifeCycle = useAppSelector((state) =>
    selectError(
      state,
      PolyhouseActions.REQUEST_LIFE_CYCLE_FOR_POLYHOUSE_FINISHED
    )
  );

  const errorHarvestCrop = useAppSelector((state) =>
    selectError(state, PolyhouseActions.HARVEST_CROPS_IN_LIFECYCLE_FINISHED)
  );

  const errorMoveCrop = useAppSelector((state) =>
    selectError(state, PolyhouseActions.MOVE_CROPS_IN_LIFECYCLE_FINISHED)
  );

  const errorLifeCycleCompleted = useAppSelector((state) =>
    selectError(state, PolyhouseActions.LIFECYCLE_COMPLETED_FINISHED)
  );

  const harvestCropfieldsError = useAppSelector((state) =>
    PolyhouseSelectors.SelectFieldErrors(state, [
      PolyhouseActions.HARVEST_CROPS_IN_LIFECYCLE_FINISHED,
    ])
  );

  const moveCropfieldsError = useAppSelector((state) =>
    PolyhouseSelectors.SelectFieldErrors(state, [
      PolyhouseActions.MOVE_CROPS_IN_LIFECYCLE_FINISHED,
    ])
  );

  const childStep =
    selectedLifeCycle?.workflowInstanceSteps && currentStage?.stepId
      ? selectedLifeCycle?.workflowInstanceSteps.find(
          (step: WorkflowInstanceStep) => step.parentId === currentStage.stepId
        )
      : null;

  const destinationSelectOption =
    childStep &&
    (!isFarmTypeOpen && isConfigureForNursery(childStep.name)
      ? formatArrayForOptions(childStep.nurseries, "nurseryId")
      : formatArrayForOptions(childStep.zones, "zoneId"));

  const sourceSelectOption =
    currentStage &&
    (!isFarmTypeOpen && isConfigureForNursery(currentStage?.name)
      ? formatArrayForOptions(
          currentStage?.nurseries.filter((res) => res.qty > 0),
          "nurseryId"
        )
      : formatArrayForOptions(
          currentStage?.zones.filter((res) => res.qty > 0),
          "zoneId"
        ));

  const panelStyle: React.CSSProperties = {
    marginBottom: 24,
    background: token.colorFillAlter,
    borderRadius: token.borderRadiusLG,
    border: "none",
  };

  const getSelectedNursery = (nurseryId: string) => {
    if (!selectedPolyhouse?.nurseries || !nurseryId) return "-";

    const nursery = selectedPolyhouse.nurseries.find(
      (nursery: NurseryType) => nursery.nurseryId === nurseryId
    );

    return nursery?.name ?? "-";
  };
  const getSelectedZone = (zoneId: string | undefined | null) => {
    if (!selectedPolyhouse?.zones || !zoneId) return "-";

    const zone = selectedPolyhouse.zones.find(
      (zone: Zone) => zone.zoneId === zoneId
    );

    return zone?.name ?? "-";
  };

  const stageHistoryColumns: TableProps["columns"] = [
    {
      title: getTranslation("global.date"),
      dataIndex: "date",
      render: (_, record) => {
        return record.date
          ? moment(record.date || "-").format(STANDARD_DATE_FORMAT)
          : "-";
      },
    },
    {
      title: getTranslation("global.units"),
      dataIndex: "qty",
    },
    {
      title: getTranslation("global.description"),
      dataIndex: "description",
      render: (_, record) => {
        return (
          <>
            {record.qty}{" "}
            {record.stageMoveType === InstanceStageMoveType.FORWARD
              ? getTranslation(
                  "polyhouse.polyhouseDetails.lifecycle.unitsWereMoved"
                )
              : getTranslation(
                  "polyhouse.polyhouseDetails.lifecycle.unitsWereRevert"
                )}{" "}
            {record.movement == 1
              ? `${getTranslation("global.inTo")} `
              : record.movement == -1
              ? `${getTranslation("global.outFrom")} `
              : ` ${getTranslation("global.toMortalityFrom")} `}
            {currentStage?.name ?? "-"}{" "}
            {record.zoneId ? `(${getSelectedZone(record.zoneId)})` : ""}
            {record.nurseryId
              ? `(${getSelectedNursery(record.nurseryId)})`
              : ""}
          </>
        );
      },
    },
  ];

  const harvestedBatchesColumns: TableProps["columns"] = [
    {
      title: getTranslation("polyhouse.polyhouseDetails.lifecycle.batchName"),
      dataIndex: "batchNo",
    },
    {
      title: getTranslation(
        "polyhouse.polyhouseDetails.lifecycle.harvestedUnits"
      ),
      dataIndex: "qty",
      render: (_, record) => {
        return (
          <span>
            {record.qty}{" "}
            {selectedLifeCycle?.unit
              ? selectedLifeCycle?.unit?.toLowerCase()
              : ""}
          </span>
        );
      },
    },
    {
      title: getTranslation("polyhouse.polyhouseDetails.lifecycle.cropUsed"),
      dataIndex: "outboundQty",
      render: (_, record) => {
        return `${record.outboundQty} ${
          selectedLifeCycle?.unit ? selectedLifeCycle?.unit?.toLowerCase() : ""
        }`;
      },
    },
    {
      title: `${getTranslation("polyhouse.polyhouseDetails.lifecycle.pricePer")}
        ${selectedLifeCycle?.unit?.toLowerCase()}`,
      dataIndex: "pricePerUnit",
      render: (_, record) => {
        return record.pricePerUnit
          ? `${CURRENCY_SYMBOL} ${record.pricePerUnit}`
          : "-";
      },
    },
    {
      title: getTranslation(
        "polyhouse.polyhouseDetails.lifecycle.cropMortality"
      ),
      dataIndex: "mortalityQty",
      render: (_, record) => {
        return `${record.mortalityQty} ${
          selectedLifeCycle?.unit ? selectedLifeCycle?.unit?.toLowerCase() : ""
        }`;
      },
    },
    {
      title: getTranslation(
        "polyhouse.polyhouseDetails.lifecycle.harvestedDate"
      ),
      dataIndex: "harvestDate",
      render: (_, record) => {
        return moment(record.harvestDate).format(STANDARD_DATE_FORMAT);
      },
    },
  ];

  const onChangeStep = (value: number) => {
    setCurrentCompletedStep(value);
    setCurrentStage(lifeCycleStageList[value]);
  };

  const handleSetData = () => {
    const stageList: any[] = [];

    selectedLifeCycle.workflowInstanceSteps.forEach(
      (step: WorkflowInstanceStep) => {
        stageList.push({
          ...step,
          title: step.name,
          description: (
            <div>
              <p>
                {getTranslation("global.quantity")}: {step.qty}
              </p>
            </div>
          ),
        });
      }
    );

    if (isLifeCycleRefresh) {
      setCurrentCompletedStep(
        findCurrentStepIndex(selectedLifeCycle.workflowInstanceSteps)
      );
      setCurrentStage(
        selectedLifeCycle.workflowInstanceSteps[
          findCurrentStepIndex(selectedLifeCycle.workflowInstanceSteps)
        ]
      );
    } else {
      const currentStepIndex =
        selectedLifeCycle.workflowInstanceSteps.findIndex(
          (step: WorkflowInstanceStep) =>
            step.stepId === currentWorkflowInstanceId
        );
      if (currentStepIndex >= 0) {
        setCurrentStage(
          selectedLifeCycle.workflowInstanceSteps[currentStepIndex]
        );
      }

      dispatch(PolyhouseActions.setLifeCycleRefresh(true));
    }

    setLifeCycleStageList(stageList);
  };

  const handleCloseLifeCycleModal = () => {
    setIsCompletedLifeCycleModalOpen(false);
    dispatch(removeByActionType(PolyhouseActions.LIFECYCLE_COMPLETED_FINISHED));
  };
  const handleOpenLifeCycleModal = () => {
    setIsCompletedLifeCycleModalOpen(true);
  };

  const handleCloseMovesCropModal = () => {
    moveCropsForm.resetFields();
    setIsCropMoveModalOpen(false);
    setIsDisableCropMoveQty(true);
    dispatch(
      removeByActionType(PolyhouseActions.MOVE_CROPS_IN_LIFECYCLE_FINISHED)
    );
  };

  const handleOpenCropHarvestModal = () => {
    setIsCropHarvestModalOpen(true);
  };

  const handleCloseCropHarvestModal = () => {
    harvestCropsForm.resetFields();
    setIsCropHarvestModalOpen(false);
    setIsDisableCropMoveQty(true);
    dispatch(
      removeByActionType(PolyhouseActions.HARVEST_CROPS_IN_LIFECYCLE_FINISHED)
    );
  };

  const handleOpenMoveCropsModal = () => {
    setIsCropMoveModalOpen(true);
  };

  const handleLifeCycleCompleted = () => {
    dispatch(
      PolyhouseActions.lifeCycleCompleted({
        polyhouseId: polyhouseId ?? "",
        workflowInstancesId: workflowInstancesId ?? "",
        handleModalClose: handleCloseLifeCycleModal,
      })
    );
  };

  const handleMoveCrops = (values: MoveCropsInLifeCyclePayload) => {
    const sourceKeyId =
      !isFarmTypeOpen && isConfigureForNursery(currentStage?.name)
        ? "sourceNurseryId"
        : "sourceZoneId";

    const destinationKeyId =
      !isFarmTypeOpen && isConfigureForNursery(childStep?.name)
        ? "destinationNurseryId"
        : "destinationZoneId";

    const payload: MoveCropsInLifeCyclePayload = {
      mortalityQty: +values?.mortalityQty,
      outboundQty: +values?.outboundQty,
      moveDate: dayjs(values.moveDate).toISOString(),
      [sourceKeyId]: values.sourceId,
      [destinationKeyId]: values.destinationId,
      stageMoveType: InstanceStageMoveType.FORWARD,
    };

    dispatch(
      PolyhouseActions.moveCropStepInLifeCycle({
        polyhouseId: polyhouseId ?? "",
        workflowInstancesId: workflowInstancesId ?? "",
        handleModalClose: handleCloseMovesCropModal,
        stepId: currentStage?.stepId ?? "",
        payload,
      })
    );
  };

  const handleHarvestCrops = (values: HarvestCropsInLifeCyclePayload) => {
    const payload: HarvestCropsInLifeCyclePayload = {
      mortalityQty: +values?.mortalityQty,
      outboundQty: +values?.outboundQty,
      qty: +values?.qty,
      pricePerUnit: +values?.pricePerUnit,
      harvestDate: dayjs(values.harvestDate).toISOString(),
      [!isFarmTypeOpen && isConfigureForNursery(currentStage?.name)
        ? "nurseryId"
        : "zoneId"]: values.type,
    };

    dispatch(
      PolyhouseActions.harvestCropsInLifeCycle({
        polyhouseId: polyhouseId ?? "",
        workflowInstancesId: workflowInstancesId ?? "",
        handleModalClose: handleCloseCropHarvestModal,
        stepId: currentStage?.stepId ?? "",
        payload,
      })
    );
  };

  const handleDisableDatePicker = () => {
    return currentStage?.actualStartDate &&
      !isDateLessThanXDays(currentStage?.actualStartDate, 30)
      ? getBackDate(30)
      : dayjs(
          moment(currentStage?.actualStartDate).format("YYYY-MM-DD"),
          "YYYY-MM-DD"
        );
  };

  const handleSourceChange = (value: string) => {
    let source: any = {};

    if (!isFarmTypeOpen && isConfigureForNursery(currentStage?.name)) {
      source = currentStage?.nurseries.find(
        (nursery) => nursery.nurseryId === value
      );
    } else {
      source = currentStage?.zones.find((zone) => zone.zoneId === value);
    }

    setSelectedSource(source);
    setIsDisableCropMoveQty(!value);
  };

  useEffect(() => {
    if (selectedLifeCycle && Object.keys(selectedLifeCycle).length === 0) {
      dispatch(PolyhouseActions.requestLifeCycleForPolyhouse(polyhouseId));
    }
  }, []);

  useEffect(() => {
    if (
      selectedLifeCycle &&
      Object.keys(selectedLifeCycle).length > 0 &&
      selectedPolyhouse?.polyhouseId
    ) {
      handleSetData();
    }
    // else {
    //   dispatch(PolyhouseActions.setLifeCycleRefresh(true));
    // }
  }, [selectedLifeCycle, selectedPolyhouse]);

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
    if (!selectedPolyhouse && polyhouseId && selectedFarmId)
      dispatch(PolyhouseActions.requestPolyhouse(polyhouseId));
  }, [selectedFarmId]);

  useEffect(() => {
    if (hasFieldErrors(harvestCropfieldsError)) {
      applyFieldErrorsToForm(
        harvestCropsForm,
        cropHarvestFieldMap,
        Object.keys(cropHarvestFieldMap),
        harvestCropfieldsError
      );
    }
  }, [harvestCropfieldsError]);

  useEffect(() => {
    if (hasFieldErrors(moveCropfieldsError)) {
      applyFieldErrorsToForm(
        moveCropsForm,
        cropMoveFieldMap,
        Object.keys(cropMoveFieldMap),
        moveCropfieldsError
      );
    }
  }, [moveCropfieldsError]);

  if (loadingLifeCycle) {
    return <PageLoading />;
  }

  const stageInformation = {
    key: "1",
    label: getTranslation("polyhouse.polyhouseDetails.lifecycle.stageDetails"),
    children: (
      <>
        <Fields
          className="stage_details_container"
          info={[
            {
              label: getTranslation(
                "polyhouse.polyhouseDetails.lifecycle.reamainingUnits"
              ),
              value: currentStage?.qty ?? "-",
            },
            {
              label: getTranslation(
                "polyhouse.polyhouseDetails.lifecycle.totalInboundUnits"
              ),
              value: currentStage?.inboundQty ?? "-",
            },
            {
              label: getTranslation(
                "polyhouse.polyhouseDetails.lifecycle.totalOutboundUnits"
              ),
              value: currentStage?.outboundQty ?? "-",
            },
            {
              label: getTranslation(
                "polyhouse.polyhouseDetails.lifecycle.totalMoratlity"
              ),
              value: currentStage?.mortalityQty ?? "-",
            },
            {
              label: getTranslation(
                "polyhouse.polyhouseDetails.lifecycle.expectedStartDate"
              ),
              value: currentStage?.startDate
                ? moment(currentStage?.startDate).format(STANDARD_DATE_FORMAT)
                : 0,
            },
            {
              label: getTranslation(
                "polyhouse.polyhouseDetails.lifecycle.actualStartDate"
              ),
              value: currentStage?.actualStartDate
                ? moment(currentStage.actualStartDate).format(
                    STANDARD_DATE_FORMAT
                  )
                : getTranslation(
                    "polyhouse.polyhouseDetails.lifecycle.notYetStarted"
                  ),
            },
            {
              label: getTranslation(
                "polyhouse.polyhouseDetails.lifecycle.expectedStagePeriod"
              ),
              value: currentStage?.duration
                ? `${currentStage?.duration} ${getTranslation("global.days")}`
                : `0 ${getTranslation("global.days")}`,
            },
            {
              label: getTranslation(
                "polyhouse.polyhouseDetails.lifecycle.expectedEndDate"
              ),
              value: currentStage?.endDate ? (
                <span
                  style={{
                    color: isWithinTenPercent(
                      currentStage?.startDate,
                      currentStage?.endDate
                    )
                      ? "red"
                      : "black",
                  }}
                >
                  {moment(currentStage?.endDate).format(STANDARD_DATE_FORMAT)}
                </span>
              ) : (
                "-"
              ),
            },
            {
              label: getTranslation(
                "polyhouse.polyhouseDetails.lifecycle.actualEndDate"
              ),
              value: currentStage?.actualEndDate
                ? moment(currentStage?.actualEndDate).format(
                    STANDARD_DATE_FORMAT
                  )
                : "-",
            },
          ]}
        />

        <div
          style={{
            marginLeft: "30px",
            borderTop: "1px solid rgba(0,0,0,0.1)",
            marginTop: "20px",
          }}
        >
          <p
            className="heading4"
            style={{ fontWeight: 600, marginBottom: "10px", marginTop: "20px" }}
          >
            {!isFarmTypeOpen && isConfigureForNursery(currentStage?.name)
              ? getTranslation("global.nurseries")
              : getTranslation("global.zones")}
          </p>

          <Fields
            info={
              !isFarmTypeOpen && isConfigureForNursery(currentStage?.name)
                ? formatArrayForOptions(currentStage?.nurseries, "qty")
                : formatArrayForOptions(currentStage?.zones, "qty")
            }
          />
        </div>
      </>
    ),
    style: panelStyle,
  };

  const plantPhysiology = {
    key: "2",
    label: `${getTranslation("polyhouse.plantPhysiology")}`,
    children: (
      <PlantPhysiology
        physiologyData={
          currentStage
            ? currentStage?.plantPhysiology
              ? currentStage.plantPhysiology
              : []
            : []
        }
        currentStage={currentStage}
      />
    ),
    style: panelStyle,
  };

  const stageHistory = {
    key: "3",
    label: getTranslation("polyhouse.polyhouseDetails.lifecycle.stageHistory"),
    children: (
      <Table
        columns={stageHistoryColumns}
        dataSource={
          currentStage?.workflowInstanceStepLogs
            ? cloneDeep(currentStage?.workflowInstanceStepLogs)
            : []
        }
        className="ant-border-space stage_details_container"
      />
    ),
    style: panelStyle,
  };

  const harvestedBatches = {
    key: "4",
    label: getTranslation(
      "polyhouse.polyhouseDetails.lifecycle.harvestedBatches"
    ),
    children: (
      <Table
        loading={loadingCropHarvested}
        columns={harvestedBatchesColumns}
        dataSource={
          selectedLifeCycle?.batches
            ? cloneDeep(selectedLifeCycle?.batches)
            : []
        }
        className="ant-border-space stage_details_container"
      />
    ),
    style: panelStyle,
  };

  const lifeCycleCost = {
    key: "5",
    label: getTranslation(
      "polyhouse.polyhouseDetails.lifecycle.lifeCycleCostDetails"
    ),
    children: <LifeCycleCostDetails details={selectedLifeCycle} />,
    style: panelStyle,
  };

  return (
    <div>
      <Card
        className="start_lifecycle_main_container"
        title={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "5px 10px",
              padding: "10px 0px",
            }}
          >
            <p className="heading2">{selectedLifeCycle?.name ?? "-"}</p>
            <div className="stage_detail_header_btn_container">
              {!selectedLifeCycle?.isCompleted && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
                  <div>
                    <AddPlantPhysiology currentStage={currentStage} />
                  </div>
                  <div>
                    <EditLifecycle currentStage={currentStage} />
                  </div>
                  <div>
                    <Button
                      label={getTranslation(
                        "polyhouse.polyhouseDetails.lifecycle.lifeCycleComplete"
                      )}
                      onClick={handleOpenLifeCycleModal}
                      style={{ padding: "none" }}
                    />
                  </div>

                  <div>
                    {currentStage && currentStage?.qty > 0 && (
                      <>
                        {childStep ? (
                          <Tooltip
                            title={getTranslation(
                              "polyhouse.polyhouseDetails.lifecycle.moveLockedError"
                            )}
                          >
                            <Button
                              label={`${getTranslation(
                                "polyhouse.polyhouseDetails.lifecycle.moveTo"
                              )} ${childStep?.name}`}
                              onClick={handleOpenMoveCropsModal}
                              style={{ padding: "none" }}
                              disabled={
                                !isDatePercentageCompleted(
                                  moment(currentStage?.actualStartDate).format(
                                    "YYYY-MM-DD"
                                  ),
                                  currentStage?.duration ?? 0,
                                  moment().format("YYYY-MM-DD"),
                                  70
                                )
                              }
                            />
                          </Tooltip>
                        ) : (
                          <Tooltip
                            title={getTranslation(
                              "polyhouse.polyhouseDetails.lifecycle.harvestLockedError"
                            )}
                          >
                            <Button
                              style={{ padding: "none" }}
                              label={getTranslation(
                                "polyhouse.polyhouseDetails.lifecycle.harvestBatch"
                              )}
                              onClick={handleOpenCropHarvestModal}
                              disabled={
                                !isDatePercentageCompleted(
                                  moment(currentStage?.actualStartDate).format(
                                    "YYYY-MM-DD"
                                  ),
                                  currentStage?.duration ?? 0,
                                  moment().format("YYYY-MM-DD"),
                                  70
                                )
                              }
                            />
                          </Tooltip>
                        )}
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        }
        extra={
          <div style={{ marginLeft: "5px" }}>
            <Link
              to={
                isFarmTypeOpen
                  ? routePaths.plotLifeCycle.replace(
                      ":polyhouseId",
                      polyhouseId ?? ""
                    )
                  : routePaths.lifeCycle.replace(
                      ":polyhouseId",
                      polyhouseId ?? ""
                    )
              }
            >
              <IoClose
                data-testid="lifeCycle-close-icon"
                className="close-icon"
                onClick={() => navigate(-1)}
                style={{ marginTop: "6px" }}
                size={22}
              />
            </Link>
          </div>
        }
      >
        <div className="start_lifecycle_container">
          <div className="lifeCycle_stages_container">
            <p className="heading2 divider">
              {getTranslation("polyhouse.polyhouseDetails.lifecycle.stages")}
            </p>

            <Steps
              current={currentCompletedStep ? currentCompletedStep : 0}
              onChange={onChangeStep}
              className="lifecycle_stepper desktop_lifecycle_stepper"
              direction="vertical"
              items={lifeCycleStageList}
              style={{
                gridTemplateColumns: `repeat(${lifeCycleStageList.length},1fr)`,
              }}
            />
            <Steps
              current={currentCompletedStep ? currentCompletedStep : 0}
              onChange={onChangeStep}
              className="lifecycle_stepper mobile_lifecycle_stepper"
              direction="vertical"
              items={lifeCycleStageList}
              style={{
                gridTemplateColumns: `repeat(${lifeCycleStageList.length},1fr)`,
              }}
            />
          </div>

          <div className="stage_detail_container">
            <div className="lifeCycle_stage_content_container">
              {errorRequestLifeCycle && (
                <FullAlertError error={errorRequestLifeCycle} />
              )}

              <Collapse
                bordered={false}
                defaultActiveKey={["1"]}
                expandIcon={({ isActive }) => (
                  <MdKeyboardArrowRight
                    style={{
                      rotate: isActive ? "90deg" : "0deg",
                      fontSize: "20px",
                    }}
                  />
                )}
                style={{ background: token.colorBgContainer }}
                items={
                  selectedLifeCycle?.batches?.length > 0
                    ? [
                        stageInformation,
                        plantPhysiology,
                        lifeCycleCost,
                        stageHistory,
                        harvestedBatches,
                      ]
                    : [
                        stageInformation,
                        plantPhysiology,
                        lifeCycleCost,
                        stageHistory,
                      ]
                }
              />
            </div>
          </div>
        </div>
      </Card>

      <Modal
        open={isCompletedLifeCycleModalOpen}
        confirmLoading={loadingLifeCycleCompleted}
        title={
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <MdError
              style={{
                color: "#faad14",
                fontSize: "22px",
                marginTop: "-5px",
              }}
            />
            <p>{getTranslation("global.areYouSure")}</p>
          </div>
        }
        onOk={handleLifeCycleCompleted}
        onCancel={handleCloseLifeCycleModal}
      >
        {errorLifeCycleCompleted && (
          <FullAlertError error={errorLifeCycleCompleted} />
        )}

        <p style={{ marginLeft: "31px" }}>
          {getTranslation(
            "polyhouse.polyhouseDetails.lifecycle.lifeCycleCompleteMsg"
          )}
        </p>
      </Modal>

      <Modal
        open={isCropMoveModalOpen}
        confirmLoading={loadingCropMove}
        title={`${getTranslation(
          "polyhouse.polyhouseDetails.lifecycle.moveCropsFrom"
        )} ${currentStage?.name} ${getTranslation("global.to")} ${
          childStep?.name
        }`}
        onOk={() => moveCropsForm.submit()}
        onCancel={handleCloseMovesCropModal}
      >
        <Form
          form={moveCropsForm}
          onFinish={handleMoveCrops}
          initialValues={{
            mortalityQty: 0,
            outboundQty: 1,
            moveDate: dayjs(),
          }}
          style={{ marginTop: "15px" }}
        >
          {errorMoveCrop && !hasFieldErrors(moveCropfieldsError) && (
            <FullAlertError error={errorMoveCrop} />
          )}
          <FormItem
            name="sourceId"
            label={
              !isFarmTypeOpen && isConfigureForNursery(currentStage?.name)
                ? getTranslation(
                    "polyhouse.polyhouseDetails.lifecycle.nurseryTo"
                  )
                : getTranslation("polyhouse.polyhouseDetails.lifecycle.zoneTo")
            }
            rules={[
              {
                required: true,
                message:
                  !isFarmTypeOpen && isConfigureForNursery(currentStage?.name)
                    ? getTranslation(
                        "polyhouse.polyhouseDetails.lifecycle.selectNurseryError"
                      )
                    : getTranslation(
                        "polyhouse.polyhouseDetails.lifecycle.selectZoneError"
                      ),
              },
            ]}
          >
            <Select
              placeholder={
                !isFarmTypeOpen && isConfigureForNursery(currentStage?.name)
                  ? getTranslation(
                      "polyhouse.polyhouseDetails.lifecycle.selectNursery"
                    )
                  : getTranslation(
                      "polyhouse.polyhouseDetails.lifecycle.selectZone"
                    )
              }
              options={sourceSelectOption}
              style={{ width: "100%" }}
              allowClear
              onChange={handleSourceChange}
            />
          </FormItem>
          <FormItem
            name="destinationId"
            label={
              !isFarmTypeOpen && isConfigureForNursery(childStep?.name)
                ? getTranslation(
                    "polyhouse.polyhouseDetails.lifecycle.nurseryFrom"
                  )
                : getTranslation(
                    "polyhouse.polyhouseDetails.lifecycle.zoneFrom"
                  )
            }
            rules={[
              {
                required: true,
                message:
                  !isFarmTypeOpen && isConfigureForNursery(childStep?.name)
                    ? getTranslation(
                        "polyhouse.polyhouseDetails.lifecycle.selectNurseryError"
                      )
                    : getTranslation(
                        "polyhouse.polyhouseDetails.lifecycle.selectZoneError"
                      ),
              },
            ]}
          >
            <Select
              placeholder={
                !isFarmTypeOpen && isConfigureForNursery(childStep?.name)
                  ? getTranslation(
                      "polyhouse.polyhouseDetails.lifecycle.selectNursery"
                    )
                  : getTranslation(
                      "polyhouse.polyhouseDetails.lifecycle.selectZone"
                    )
              }
              options={destinationSelectOption}
              style={{ width: "100%" }}
              allowClear
              data-testid="configure-select"
            />
          </FormItem>

          <Input
            testId="outbound-qty"
            name="outboundQty"
            disabled={isDisableCropMoveQty}
            label={getTranslation(
              "polyhouse.polyhouseDetails.lifecycle.noOfUnits"
            )}
            placeholder={getTranslation(
              "polyhouse.polyhouseDetails.lifecycle.noOfUnitsPlaceholder"
            )}
            rules={[
              {
                required: true,
                message: getTranslation(
                  "polyhouse.polyhouseDetails.lifecycle.noOfUnitsErrorMsg"
                ),
              },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  const mortalityQty = getFieldValue("mortalityQty") || 0;
                  const quantity = value !== "" ? +value : 0;
                  const totalQty = selectedSource?.qty ?? 0;

                  if (
                    !quantity ||
                    (quantity >= 1 && quantity + +mortalityQty <= totalQty)
                  ) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error(
                      quantity < 1
                        ? getTranslation(
                            "polyhouse.polyhouseDetails.lifecycle.unitGreaterOrEqualOneErrorMsg"
                          )
                        : `${getTranslation(
                            "polyhouse.polyhouseDetails.lifecycle.totaQuantityErrorMsg"
                          )} ${totalQty}`
                    )
                  );
                },
              }),
            ]}
          />
          <Input
            testId="mortality-qty"
            name="mortalityQty"
            label={getTranslation(
              "polyhouse.polyhouseDetails.lifecycle.noOfMortalityUnits"
            )}
            placeholder={getTranslation(
              "polyhouse.polyhouseDetails.lifecycle.noOfMortalityUnitsPlaceholder"
            )}
            rules={[
              {
                required: true,
                message: getTranslation(
                  "polyhouse.polyhouseDetails.lifecycle.noOfMortalityUnitsErrorMsg"
                ),
              },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  const outboundQty = getFieldValue("outboundQty") || 1;
                  const quantity = value !== "" ? +value : 0;
                  const totalQty = selectedSource?.qty ?? 0;

                  if (
                    !quantity ||
                    (quantity >= 0 && quantity + +outboundQty <= totalQty)
                  ) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error(
                      quantity < 0
                        ? getTranslation(
                            "polyhouse.polyhouseDetails.lifecycle.mortalityUnitGreaterOrEqualOneErrorMsg"
                          )
                        : `${getTranslation(
                            "polyhouse.polyhouseDetails.lifecycle.totaQuantityErrorMsg"
                          )} ${totalQty}`
                    )
                  );
                },
              }),
            ]}
          />
          <FormItem
            label={getTranslation(
              "polyhouse.polyhouseDetails.lifecycle.cropMoveDate"
            )}
            name="moveDate"
            rules={[
              {
                required: true,
                message: getTranslation(
                  "polyhouse.polyhouseDetails.lifecycle.cropMoveDateError"
                ),
              },
            ]}
          >
            <DatePicker
              placeholder={`e.g: ${moment().format("DD-MM-YYYY")}`}
              style={{ width: "100%", height: "45px" }}
              format={STANDARD_DATE_FORMAT}
              maxDate={dayjs()}
              minDate={handleDisableDatePicker()}
            />
          </FormItem>
        </Form>
      </Modal>

      <Modal
        open={isCropHarvestModalOpen}
        confirmLoading={loadingCropHarvested}
        title={getTranslation(
          "polyhouse.polyhouseDetails.lifecycle.createANewBatch"
        )}
        onOk={() => harvestCropsForm.submit()}
        onCancel={handleCloseCropHarvestModal}
      >
        <Form
          form={harvestCropsForm}
          onFinish={handleHarvestCrops}
          style={{ marginTop: "15px" }}
          initialValues={{
            mortalityQty: 0,
            outboundQty: 1,
            qty: 1,
            harvestDate: dayjs(),
          }}
        >
          {errorHarvestCrop && !hasFieldErrors(harvestCropfieldsError) && (
            <FullAlertError error={errorHarvestCrop} />
          )}
          <FormItem
            name="type"
            label={
              !isFarmTypeOpen && isConfigureForNursery(currentStage?.name)
                ? getTranslation("polyhouse.polyhouseDetails.lifecycle.nursery")
                : getTranslation("polyhouse.polyhouseDetails.lifecycle.zone")
            }
            rules={[
              {
                required: true,
                message:
                  !isFarmTypeOpen && isConfigureForNursery(currentStage?.name)
                    ? getTranslation(
                        "polyhouse.polyhouseDetails.lifecycle.selectNurseryError"
                      )
                    : getTranslation(
                        "polyhouse.polyhouseDetails.lifecycle.selectZoneError"
                      ),
              },
            ]}
          >
            <Select
              placeholder={
                !isFarmTypeOpen && isConfigureForNursery(currentStage?.name)
                  ? getTranslation(
                      "polyhouse.polyhouseDetails.lifecycle.selectNursery"
                    )
                  : getTranslation(
                      "polyhouse.polyhouseDetails.lifecycle.selectZone"
                    )
              }
              options={sourceSelectOption}
              style={{ width: "100%" }}
              allowClear
              onChange={handleSourceChange}
            />
          </FormItem>

          <Input
            testId="harvest-outbound-qty"
            name="outboundQty"
            label={getTranslation(
              "polyhouse.polyhouseDetails.lifecycle.noOfPlants"
            )}
            disabled={isDisableCropMoveQty}
            placeholder={getTranslation(
              "polyhouse.polyhouseDetails.lifecycle.noOfPlantsPlaceholder"
            )}
            rules={[
              {
                required: true,
                message: getTranslation(
                  "polyhouse.polyhouseDetails.lifecycle.noOfPlantsPlaceholderErrorMsg"
                ),
              },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  const mortalityQty = getFieldValue("mortalityQty") || 0;
                  const quantity = value !== "" ? +value : 0;
                  const totalQty = selectedSource?.qty ?? 0;

                  if (quantity >= 0 && quantity + +mortalityQty <= totalQty) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error(
                      `${getTranslation(
                        "polyhouse.polyhouseDetails.lifecycle.totaQuantityErrorMsg"
                      )} ${totalQty}`
                    )
                  );
                },
              }),
            ]}
          />

          <Input
            testId="harvest-mortality-qty"
            name="mortalityQty"
            label={getTranslation(
              "polyhouse.polyhouseDetails.lifecycle.noOfMortalityUnits"
            )}
            placeholder={getTranslation(
              "polyhouse.polyhouseDetails.lifecycle.noOfMortalityUnitsPlaceholder"
            )}
            rules={[
              {
                required: true,
                message: getTranslation(
                  "polyhouse.polyhouseDetails.lifecycle.noOfMortalityUnitsErrorMsg"
                ),
              },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  const outboundQty = getFieldValue("outboundQty") || 1;
                  const quantity = value !== "" ? +value : 0;
                  const totalQty = selectedSource?.qty ?? 0;

                  if (quantity >= 0 && quantity + +outboundQty <= totalQty) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error(
                      quantity < 0
                        ? getTranslation(
                            "polyhouse.polyhouseDetails.lifecycle.mortalityUnitGreaterOrEqualOneErrorMsg"
                          )
                        : `${getTranslation(
                            "polyhouse.polyhouseDetails.lifecycle.totaQuantityErrorMsg"
                          )} ${totalQty}`
                    )
                  );
                },
              }),
            ]}
          />

          <Input
            testId="harvest-qty"
            name="qty"
            label={`${getTranslation(
              "polyhouse.polyhouseDetails.lifecycle.unitsHarvested"
            )} (${getTranslation(
              "global.in"
            )} ${selectedLifeCycle?.unit?.toLowerCase()})`}
            placeholder={getTranslation(
              "polyhouse.polyhouseDetails.lifecycle.noOfUnitsHarvestedPlaceholder"
            )}
            rules={[
              {
                required: true,
                message: getTranslation(
                  "polyhouse.polyhouseDetails.lifecycle.noOfUnitsHarvestedErrorMsg"
                ),
              },
              () => ({
                validator(_, value) {
                  const quantity = value !== "" ? +value : "";

                  if (quantity === "" || quantity >= 1) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error(
                      getTranslation(
                        "polyhouse.polyhouseDetails.lifecycle.unitGreaterOrEqualOneErrorMsg"
                      )
                    )
                  );
                },
              }),
            ]}
          />

          <FormItem
            label={
              getTranslation("polyhouse.polyhouseDetails.lifecycle.pricePer") +
              " " +
              selectedLifeCycle?.unit?.toLowerCase()
            }
            name="pricePerUnit"
            rules={[
              {
                required: true,
                message: getTranslation(
                  "polyhouse.polyhouseDetails.lifecycle.pricePerUnitError"
                ),
              },
              () => ({
                validator(_, value) {
                  const quantity = value !== "" ? +value : 0;

                  if (!value || quantity >= 0) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error(
                      getTranslation(
                        "polyhouse.polyhouseDetails.lifecycle.pricePerUnitGreaterThanAndEqualToOneErrorMsg"
                      )
                    )
                  );
                },
              }),
            ]}
          >
            <InputNumber
              style={{ width: "100%" }}
              placeholder={getTranslation(
                "polyhouse.polyhouseDetails.lifecycle.pricePerUnitPlaceholder"
              )}
              suffix={CURRENCY}
            />
          </FormItem>
          <FormItem
            label={getTranslation(
              "polyhouse.polyhouseDetails.lifecycle.cropHarvestMoveDate"
            )}
            name="harvestDate"
            rules={[
              {
                required: true,
                message: getTranslation(
                  "polyhouse.polyhouseDetails.lifecycle.cropHarvestMoveDateError"
                ),
              },
              () => ({
                validator(_, value) {
                  const quantity = value !== "" ? +value : 0;

                  if (!value || quantity >= 0) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error(
                      getTranslation(
                        "polyhouse.polyhouseDetails.lifecycle.pricePerUnitGreaterThanAndEqualToOneErrorMsg"
                      )
                    )
                  );
                },
              }),
            ]}
          >
            <DatePicker
              placeholder={`e.g: ${moment().format("DD-MM-YYYY")}`}
              style={{ width: "100%", height: "45px" }}
              format={STANDARD_DATE_FORMAT}
              minDate={handleDisableDatePicker()}
              maxDate={dayjs()}
            />
          </FormItem>
        </Form>
      </Modal>
    </div>
  );
};

export default StartLifeCycle;
