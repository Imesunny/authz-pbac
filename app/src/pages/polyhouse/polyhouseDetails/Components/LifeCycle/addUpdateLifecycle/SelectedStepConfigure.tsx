import Form, { FormItem } from "@/components/common/form";
import { workflowStage } from "@/pages/workflow/types";
import { getTranslation } from "@/translation/i18n";
import { FormInstance } from "antd";
import { isConfigureForNursery } from "../util";
import Input from "@/components/common/input";
import Select from "@/components/ui/select";
import { useAppSelector } from "@/hooks/redux";
import requestingSelector from "@/redux/requesting/requestingSelector";
import PolyhouseActions from "@/redux/polyhouse/action";
import FarmActions from "@/redux/farm/action";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import { useEffect, useState } from "react";
import FarmSelectors from "@/redux/farm/farmSelectors";

interface SelectedStepConfigureProps {
  selectedStepConfigure: workflowStage | undefined;
  form: FormInstance;
  finalList: workflowStage[];
  setFinalList: (stages: workflowStage[]) => void;
  setIsLifeCycleUpdateButtonDisable: (value: boolean) => void;
}

const SelectedStepConfigure: React.FC<SelectedStepConfigureProps> = ({
  selectedStepConfigure,
  form,
  finalList,
  setFinalList,
  setIsLifeCycleUpdateButtonDisable,
}) => {
  const [emptyZoneNurseryStepList, setEmptyZoneNurseryStepList] = useState<
    string[]
  >([]);
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId)
  );
  const isSelectedFarmIsOpen =
    selectedFarm && selectedFarm?.farmType === "OPEN";

  const isConfigureNurseryType =
    !isSelectedFarmIsOpen && isConfigureForNursery(selectedStepConfigure?.name);

  const polyhouseLoading = useAppSelector((state) =>
    requestingSelector(state, [
      PolyhouseActions.REQUEST_POLYHOUSE,
      FarmActions.REQUEST_FARMS,
    ])
  );

  const zoneList = useAppSelector(PolyhouseSelectors.SelectZoneOptions);
  const nurseryList = useAppSelector(PolyhouseSelectors.SelectNurseryOptions);

  const handleConfigureValueChange = (_: any, allValues: any) => {
    const stepList: any[] = [...finalList];

    const stageIndex = stepList.findIndex(
      (finalStep) => finalStep.sequence === selectedStepConfigure?.sequence
    );

    const currentStep = { ...stepList[stageIndex] };

    if (stageIndex !== -1) {
      currentStep.duration = +allValues.duration;
      if (!isConfigureNurseryType) {
        currentStep.zoneId = allValues.type;
        delete currentStep.nurseryId;
      } else {
        currentStep.nurseryId = allValues.type;
        delete currentStep.zoneId;
      }

      stepList[stageIndex] = currentStep;
    }

    const emptyList: string[] = [];

    if (!isSelectedFarmIsOpen) {
      if (isConfigureForNursery(currentStep?.name)) {
        stepList.forEach((step: workflowStage) => {
          if (
            isConfigureForNursery(step?.name) &&
            (!step.nurseryId ||
              step.nurseryId?.length === 0 ||
              emptyZoneNurseryStepList.includes(step.name || ""))
          ) {
            step.nurseryId = allValues.type;
            emptyList.push(step.name || "");
          }
        });
      } else {
        stepList.forEach((step: workflowStage) => {
          if (
            !isConfigureForNursery(step?.name) &&
            (!step.zoneId ||
              step.zoneId?.length === 0 ||
              emptyZoneNurseryStepList.includes(step.name || ""))
          ) {
            step.zoneId = allValues.type;
            emptyList.push(step.name || "");
          }
        });
      }
    } else {
      stepList.forEach((step: workflowStage) => {
        if (
          !step.zoneId ||
          step.zoneId?.length === 0 ||
          emptyZoneNurseryStepList.includes(step.name || "")
        ) {
          step.zoneId = allValues.type;
          emptyList.push(step.name || "");
        }
      });
    }

    setFinalList(stepList);
    setEmptyZoneNurseryStepList(emptyList);
    setIsLifeCycleUpdateButtonDisable(true);
  };

  useEffect(() => {
    setEmptyZoneNurseryStepList([]);
  }, [selectedStepConfigure]);

  return (
    <div className="card_list_container configure_container">
      <p className="heading2 card_title">
        {getTranslation("polyhouse.polyhouseDetails.lifecycle.configure")}{" "}
        {selectedStepConfigure?.name}
      </p>

      <div className="workflow_step_configuration">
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
              <span className="suffix">{getTranslation("global.days")}</span>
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

          <div className="configure_type_container">
            <FormItem
              name="type"
              label={
                isConfigureNurseryType
                  ? getTranslation(
                      "polyhouse.polyhouseDetails.lifecycle.nursery"
                    )
                  : getTranslation("polyhouse.polyhouseDetails.lifecycle.zone")
              }
            >
              <Select
                loading={polyhouseLoading}
                placeholder={
                  isConfigureNurseryType
                    ? getTranslation(
                        "polyhouse.polyhouseDetails.lifecycle.selectNursery"
                      )
                    : getTranslation(
                        "polyhouse.polyhouseDetails.lifecycle.selectZone"
                      )
                }
                options={isConfigureNurseryType ? nurseryList : zoneList}
                style={{ width: "100%" }}
                allowClear
                mode="multiple"
                data-testid="configure-select"
              />
            </FormItem>
          </div>
        </Form>
      </div>
    </div>
  );
};

export default SelectedStepConfigure;
