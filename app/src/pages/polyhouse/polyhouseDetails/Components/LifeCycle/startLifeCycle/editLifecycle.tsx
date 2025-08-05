import Button from "@/components/common/button";
import FullAlertError from "@/components/common/error/FullAlertError";
import Form, { FormItem, useForm } from "@/components/common/form";
import Modal from "@/components/ui/modal";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import {
  InstanceStageMoveType,
  Lifecycle,
  MoveCropsInLifeCyclePayload,
  WorkflowInstanceStep,
} from "@/pages/polyhouse/types";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import PolyhouseActions from "@/redux/polyhouse/action";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import { hasFieldErrors } from "@/utilities/formUtils";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import {
  formatArrayForOptions,
  isConfigureForNursery,
  isWithinHoursUTC,
} from "../util";
import { getTranslation } from "@/translation/i18n";
import Select from "@/components/ui/select";
import Input from "@/components/common/input";
import { useParams } from "react-router-dom";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { removeByActionType } from "@/redux/error/errorAction";
import FarmSelectors from "@/redux/farm/farmSelectors";

interface EditLifecycleProps {
  currentStage: WorkflowInstanceStep | undefined;
}

const selectError = makeSelectErrorModel();

const getLifecycleStage = (
  lifecycle: Lifecycle,
  stageName: string
): WorkflowInstanceStep | undefined => {
  return lifecycle?.workflowInstanceSteps?.find(
    (step) => step.name === stageName
  );
};

const getChildLifecycleStage = (
  lifecycle: Lifecycle,
  stepId: string
): WorkflowInstanceStep | undefined => {
  return stepId
    ? lifecycle?.workflowInstanceSteps.find(
        (step: WorkflowInstanceStep) => step.parentId === stepId
      )
    : undefined;
};

const EditLifecycle: React.FC<EditLifecycleProps> = ({ currentStage }) => {
  const dispatch = useAppDispatch();
  const [moveCropsForm] = useForm();
  const { lifeCycleId: workflowInstancesId, polyhouseId } = useParams();

  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [selectedSource, setSelectedSource] = useState<any>({});
  const [isDisableCropMoveQty, setIsDisableCropMoveQty] = useState(true);
  const [totalMovedAndRevertCount, setTotalMovedAndRevertCount] = useState({
    movedCount: 0,
    revertCount: 0,
    mortalityMovedCount: 0,
    mortalityRevertCount: 0,
  });

  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId)
  );
  const isSelectedFarmIsOpen =
    selectedFarm && selectedFarm?.farmType === "OPEN";

  const errorMoveCrop = useAppSelector((state) =>
    selectError(state, PolyhouseActions.MOVE_CROPS_IN_LIFECYCLE_FINISHED)
  );

  const moveCropfieldsError = useAppSelector((state) =>
    PolyhouseSelectors.SelectFieldErrors(state, [
      PolyhouseActions.MOVE_CROPS_IN_LIFECYCLE_FINISHED,
    ])
  );

  const loadingCropMove = useAppSelector((state) =>
    requestingSelector(state, [PolyhouseActions.MOVE_CROPS_IN_LIFECYCLE])
  );

  const selectedLifeCycle: Lifecycle = useAppSelector((state) =>
    PolyhouseSelectors.SelectLifeCycleByInstanceId(state, workflowInstancesId)
  );

  const recentMovedStage = getLifecycleStage(
    selectedLifeCycle,
    selectedLifeCycle.recentMovedStage
  );
  const movedChildStage = getChildLifecycleStage(
    selectedLifeCycle,
    recentMovedStage?.stepId ?? ""
  );

  const destinationSelectOption =
    recentMovedStage &&
    (!isSelectedFarmIsOpen && isConfigureForNursery(recentMovedStage?.name)
      ? formatArrayForOptions(recentMovedStage?.nurseries, "nurseryId")
      : formatArrayForOptions(recentMovedStage?.zones, "zoneId"));

  const sourceSelectOption =
    movedChildStage &&
    (!isSelectedFarmIsOpen && isConfigureForNursery(movedChildStage.name)
      ? formatArrayForOptions(movedChildStage.nurseries, "nurseryId")
      : formatArrayForOptions(movedChildStage.zones, "zoneId"));

  const handleOpenCloseLifeCycleModal = () => {
    moveCropsForm.resetFields();
    dispatch(
      removeByActionType(PolyhouseActions.MOVE_CROPS_IN_LIFECYCLE_FINISHED)
    );
    setIsUpdateModalOpen(!isUpdateModalOpen);
  };

  const handleSourceChange = (value: string) => {
    let source: any = {};

    if (!isSelectedFarmIsOpen && isConfigureForNursery(currentStage?.name)) {
      source = movedChildStage?.nurseries.find(
        (nursery) => nursery.nurseryId === value
      );
    } else {
      source = movedChildStage?.zones.find((zone) => zone.zoneId === value);
    }

    setSelectedSource(source);
    setIsDisableCropMoveQty(!value);
  };

  const handleMoveCrops = (values: MoveCropsInLifeCyclePayload) => {
    const sourceKeyId =
      !isSelectedFarmIsOpen && isConfigureForNursery(movedChildStage?.name)
        ? "sourceNurseryId"
        : "sourceZoneId";

    const destinationKeyId =
      !isSelectedFarmIsOpen && isConfigureForNursery(recentMovedStage?.name)
        ? "destinationNurseryId"
        : "destinationZoneId";

    const payload: MoveCropsInLifeCyclePayload = {
      mortalityQty: values?.mortalityQty ? +values?.mortalityQty : 0,
      outboundQty: values?.outboundQty ? +values?.outboundQty : 0,
      moveDate: dayjs(values.moveDate).toISOString(),
      [sourceKeyId]: values.sourceId,
      [destinationKeyId]: values.destinationId,
      stageMoveType: InstanceStageMoveType.BACKWARD,
    };

    dispatch(
      PolyhouseActions.moveCropStepInLifeCycle({
        polyhouseId: polyhouseId ?? "",
        workflowInstancesId: workflowInstancesId ?? "",
        handleModalClose: handleOpenCloseLifeCycleModal,
        stepId: recentMovedStage?.stepId ?? "",
        payload,
      })
    );
  };

  const handleUpdateCount = () => {
    let totalCurrentMovedCount = 0;
    let totalCurrentRevertCount = 0;
    let totalCurrentMortalityMovedCount = 0;
    let totalCurrentMortalityRevertCount = 0;

    recentMovedStage?.workflowInstanceStepLogs.forEach((step) => {
      if (
        step.movement === -1 &&
        step.stageMoveType === InstanceStageMoveType.FORWARD
      ) {
        totalCurrentMovedCount += step.qty;
      } else if (step.movement === 0) {
        if (step.stageMoveType === InstanceStageMoveType.FORWARD) {
          totalCurrentMortalityMovedCount += step.qty;
        } else {
          totalCurrentMortalityRevertCount += step.qty;
        }
      }
    });

    movedChildStage?.workflowInstanceStepLogs.forEach((step) => {
      if (
        step.movement === -1 &&
        step.stageMoveType === InstanceStageMoveType.BACKWARD
      ) {
        totalCurrentRevertCount += step.qty;
      }
    });

    setTotalMovedAndRevertCount({
      mortalityMovedCount: totalCurrentMortalityMovedCount,
      mortalityRevertCount: totalCurrentMortalityRevertCount,
      movedCount: totalCurrentMovedCount,
      revertCount: totalCurrentRevertCount,
    });
  };

  useEffect(() => {
    if (recentMovedStage && movedChildStage) {
      handleUpdateCount();
    }
  }, [recentMovedStage, movedChildStage]);
  if (
    (currentStage?.name !== recentMovedStage?.name &&
      currentStage?.name !== movedChildStage?.name) ||
    (currentStage?.name === selectedLifeCycle.recentMovedStage &&
      recentMovedStage?.mortalityQty === 0) ||
    (currentStage?.name === movedChildStage?.name &&
      movedChildStage?.qty === 0) ||
    !isWithinHoursUTC(selectedLifeCycle.updatedDate as Date, 24)
  ) {
    return null;
  }

  return (
    <div>
      <Button
        type="default"
        label={getTranslation(
          "polyhouse.polyhouseDetails.lifecycle.updateStage"
        )}
        onClick={handleOpenCloseLifeCycleModal}
        style={{ padding: "none" }}
      />
      <Modal
        open={isUpdateModalOpen}
        title={
          selectedLifeCycle?.recentMovedStage === currentStage?.name
            ? getTranslation(
                "polyhouse.polyhouseDetails.lifecycle.updateMoratlityQuantity"
              )
            : `${getTranslation(
                "polyhouse.polyhouseDetails.lifecycle.revertCropsTo"
              )} ${selectedLifeCycle?.recentMovedStage?.toLowerCase()}`
        }
        confirmLoading={loadingCropMove}
        onOk={() => moveCropsForm.submit()}
        onCancel={handleOpenCloseLifeCycleModal}
      >
        <Form
          form={moveCropsForm}
          onFinish={handleMoveCrops}
          initialValues={{
            mortalityQty: 0,
            outboundQty: 0,
            moveDate: dayjs(),
          }}
          style={{ marginTop: "15px" }}
        >
          {errorMoveCrop && !hasFieldErrors(moveCropfieldsError) && (
            <FullAlertError error={errorMoveCrop} />
          )}

          {selectedLifeCycle.recentMovedStage !== currentStage?.name ? (
            <>
              <FormItem
                name="sourceId"
                label={
                  !isSelectedFarmIsOpen &&
                  isConfigureForNursery(movedChildStage?.name)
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
                      !isSelectedFarmIsOpen &&
                      isConfigureForNursery(movedChildStage?.name)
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
                    !isSelectedFarmIsOpen &&
                    isConfigureForNursery(movedChildStage?.name)
                      ? getTranslation(
                          "polyhouse.polyhouseDetails.lifecycle.selectNursery"
                        )
                      : getTranslation(
                          "polyhouse.polyhouseDetails.lifecycle.selectZone"
                        )
                  }
                  options={sourceSelectOption || []}
                  style={{ width: "100%" }}
                  allowClear
                  onChange={handleSourceChange}
                />
              </FormItem>
              <FormItem
                name="destinationId"
                label={
                  !isSelectedFarmIsOpen &&
                  isConfigureForNursery(recentMovedStage?.name)
                    ? getTranslation(
                        "polyhouse.polyhouseDetails.lifecycle.nurseryTo"
                      )
                    : getTranslation(
                        "polyhouse.polyhouseDetails.lifecycle.zoneTo"
                      )
                }
                rules={[
                  {
                    required: true,
                    message:
                      !isSelectedFarmIsOpen &&
                      isConfigureForNursery(recentMovedStage?.name)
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
                    !isSelectedFarmIsOpen &&
                    isConfigureForNursery(recentMovedStage?.name)
                      ? getTranslation(
                          "polyhouse.polyhouseDetails.lifecycle.selectNursery"
                        )
                      : getTranslation(
                          "polyhouse.polyhouseDetails.lifecycle.selectZone"
                        )
                  }
                  options={destinationSelectOption || []}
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
                  () => ({
                    validator(_, value) {
                      const quantity = value !== "" ? +value : 0;
                      const totalQty = selectedSource?.qty ?? 0;

                      if (quantity > totalQty) {
                        return Promise.reject(
                          new Error(
                            `${getTranslation(
                              "polyhouse.polyhouseDetails.lifecycle.youCannotRevert"
                            )} ${quantity} ${getTranslation(
                              "polyhouse.polyhouseDetails.lifecycle.quantityFrom"
                            )} ${selectedSource.name}. ${getTranslation(
                              "polyhouse.polyhouseDetails.lifecycle.becauseYouHave"
                            )} ${totalQty} ${getTranslation(
                              "polyhouse.polyhouseDetails.lifecycle.quantityForRevert"
                            )}`
                          )
                        );
                      }

                      return Promise.resolve();
                    },
                  }),
                ]}
              />
            </>
          ) : (
            <>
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
                  () => ({
                    validator(_, value) {
                      const quantity = value !== "" ? +value : 0;
                      const totalQty =
                        totalMovedAndRevertCount.mortalityRevertCount +
                        quantity;

                      if (
                        totalMovedAndRevertCount.mortalityMovedCount < totalQty
                      ) {
                        return Promise.reject(
                          new Error(
                            `${getTranslation(
                              "polyhouse.polyhouseDetails.lifecycle.youCannotRevert"
                            )} ${quantity} ${getTranslation(
                              "polyhouse.polyhouseDetails.lifecycle.quantityFromMortality"
                            )}. ${getTranslation(
                              "polyhouse.polyhouseDetails.lifecycle.becauseYouHave"
                            )} ${
                              recentMovedStage?.mortalityQty
                            } ${getTranslation(
                              "polyhouse.polyhouseDetails.lifecycle.quantityForRevert"
                            )}`
                          )
                        );
                      }

                      return Promise.resolve();
                    },
                  }),
                ]}
              />
              <FormItem
                name="destinationId"
                label={
                  !isSelectedFarmIsOpen &&
                  isConfigureForNursery(recentMovedStage?.name)
                    ? getTranslation(
                        "polyhouse.polyhouseDetails.lifecycle.nurseryTo"
                      )
                    : getTranslation(
                        "polyhouse.polyhouseDetails.lifecycle.zoneTo"
                      )
                }
                rules={[
                  {
                    required: true,
                    message:
                      !isSelectedFarmIsOpen &&
                      isConfigureForNursery(recentMovedStage?.name)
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
                    !isSelectedFarmIsOpen &&
                    isConfigureForNursery(recentMovedStage?.name)
                      ? getTranslation(
                          "polyhouse.polyhouseDetails.lifecycle.selectNursery"
                        )
                      : getTranslation(
                          "polyhouse.polyhouseDetails.lifecycle.selectZone"
                        )
                  }
                  options={destinationSelectOption || []}
                  style={{ width: "100%" }}
                  allowClear
                  data-testid="configure-select"
                />
              </FormItem>
            </>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default EditLifecycle;
