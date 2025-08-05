import Card from "@/components/ui/card";
import { Rule } from "../types";
import EditableRuleField from "./sidebar/editableRuleField";
import { getTranslation } from "@/translation/i18n";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import { Popconfirm } from "antd";
import FarmSelectors from "@/redux/farm/farmSelectors";
import { DeleteOutlined } from "@ant-design/icons";
import DeviceActions from "@/redux/device/action";
import Fields from "@/utilities/fields/field";
import ToggleComponent from "@/utilities/toggleComponent";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import { useEffect } from "react";
import { removeByActionType } from "@/redux/error/errorAction";

const selectError = makeSelectErrorModel();

const RuleCard = ({
  card,
  setSelectedCard,
  setConditionModalOpen,
  setIsActionModalOpen,
}: {
  card: Rule;
  setSelectedCard: (k: Rule) => void;
  setConditionModalOpen: (k: boolean) => void;
  setIsActionModalOpen: (k: boolean) => void;
}) => {
  const dispatch = useAppDispatch();
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId)
  );
  const polyhouses = useAppSelector(PolyhouseSelectors.SelectPolyhouseOptions);
  const isFarmTypeOpen = selectedFarm && selectedFarm?.farmType === "OPEN";
  const selectedRules = useAppSelector(DeviceSelectors.SelectSelectRules);

  const toggleUpdateLoading = useAppSelector((state) =>
    requestingSelector(state, [DeviceActions.UPDATE_RULES], card.ruleId)
  );

  const error = useAppSelector((state) =>
    selectError(state, DeviceActions.UPDATE_RULES_FINISHED, card.ruleId)
  );

  const deleteRule = (card: Rule) => {
    dispatch(DeviceActions.deleteRule(card.ruleId));
  };

  const getPolyhouse = (polyhouseId: string) => {
    const polyhouse = polyhouses.find(
      (polyhouse) => polyhouse.value === polyhouseId
    );

    return polyhouse;
  };

  const updateToggel = (value: boolean, card: Rule) => {
    const updatedValue = {
      isActive: value,
    };
    dispatch(DeviceActions.updateRules(card.ruleId, card.ruleId, updatedValue));
  };

  const toggleButton = (value: boolean) => {
    updateToggel(value, card);
  };

  useEffect(() => {
    dispatch(removeByActionType(DeviceActions.UPDATE_RULES_FINISHED));
  }, []);
  return (
    <div>
      <Card
        title={
          <EditableRuleField
            fieldName="name"
            value={card?.name}
            placeholder={getTranslation("rule.namePlaceholder")}
            data-testid="editable-farm-field-name"
            udf={{
              rules: [
                {
                  required: true,
                  message: getTranslation("global.nameError"),
                },
              ],
            }}
            selectedRule={card}
          >
            {card.name || "-"}
          </EditableRuleField>
        }
        className={`cursor_pointer shadow-box 
                  ${selectedRules?.ruleId === card.ruleId && "cardHighlight"}
                `}
        extra={
          <>
            <div>
              <Popconfirm
                title={getTranslation("global.areYouSure")}
                okText={getTranslation("global.yes")}
                cancelText={getTranslation("global.cancel")}
                onConfirm={() => deleteRule(card)}
                disabled={!card.conditions}
              >
                <DeleteOutlined
                  style={{ color: card.conditions ? "red" : "gray" }}
                />
              </Popconfirm>
            </div>
          </>
        }
      >
        <div>
          <Fields
            info={[
              {
                label: getTranslation("device.status"),
                value: (
                  <div>
                    <ToggleComponent
                      checkedChildren={getTranslation("device.enabled")}
                      unCheckedChildren={getTranslation("device.disabled")}
                      value={card.isActive}
                      updateToggel={toggleButton}
                      loading={toggleUpdateLoading}
                      error={error}
                    />
                  </div>
                ),
              },
              {
                label: isFarmTypeOpen
                  ? getTranslation("global.plot")
                  : getTranslation("global.polyhouse"),
                value: getPolyhouse(card.polyhouseId)?.label || "-",
              },

              {
                label: getTranslation("rule.conditions"),
                value: (
                  <span
                    className="link"
                    onClick={() => {
                      setSelectedCard(card);
                      setConditionModalOpen(true);
                    }}
                  >
                    {getTranslation("rule.viewConditions")}
                  </span>
                ),
              },
              {
                label: getTranslation("rule.action"),
                value: (
                  <span
                    className="link"
                    onClick={() => {
                      setSelectedCard(card);
                      setIsActionModalOpen(true);
                    }}
                  >
                    {getTranslation("rule.viewActions")}
                  </span>
                ),
              },
            ]}
          />
        </div>
      </Card>
    </div>
  );
};

export default RuleCard;
