import { getTranslation } from "@/translation/i18n";
import Fields from "@/utilities/fields/field";

import { useAppSelector } from "@/hooks/redux";
// import DeviceSelectors from "@/redux/device/deviceSelectors";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import { Tag } from "antd";
import EditableRuleField from "./editableRuleField";
import { Rule } from "../../types";

const RuleDetails = ({ selectedRule }: { selectedRule: Rule }) => {
  // const selectedRule = useAppSelector(DeviceSelectors.SelectSelectRules);
  // const [isConditionModalOpen, setConditionModalOpen] = useState(false);
  // const [isActionModalOpen, setIsActionModalOpen] = useState(false);

  const polyhouses = useAppSelector(PolyhouseSelectors.SelectPolyhouseOptions);

  const selectedPolyhouse = useAppSelector((state) =>
    PolyhouseSelectors.SelectPolyhouseByPolyhouseId(
      state,
      selectedRule.polyhouseId
    )
  );

  const stateOption = [
    {
      label: `Enabled`,
      value: "Enabled",
    },
    {
      label: `Disabled`,
      value: "Disabled",
    },
  ];
  const fileds = [
    {
      label: `${getTranslation("global.name")}`,
      value: (
        <EditableRuleField
          fieldName="name"
          value={selectedRule?.name}
          placeholder="Enter the name"
          selectedRule={selectedRule}
          data-testid="editable-farm-field-name"
          udf={{
            rules: [
              {
                required: true,
                message: getTranslation("global.nameError"),
              },
            ],
          }}
        >
          {selectedRule.name || "-"}
        </EditableRuleField>
      ),
    },
    {
      label: `${getTranslation("global.polyhouse")}`,
      value: (
        <EditableRuleField
          fieldName="polyhouseId"
          value={selectedRule.polyhouseId}
          placeholder="Select polyhouse"
          selectedRule={selectedRule}
          udf={{
            options: polyhouses,
            onlyFromLov: true,
            listOfValues: polyhouses,
            rules: [
              {
                required: true,
                message: getTranslation("task.selectPolyhouseError"),
              },
            ],
          }}
          type="string"
        >
          {selectedPolyhouse?.name ?? "-"}
        </EditableRuleField>
      ),
    },
    {
      label: `State`,
      value: (
        <EditableRuleField
          fieldName="isActive"
          value={selectedRule.isActive ? "Enabled" : "Disabled"}
          placeholder="Select the state"
          selectedRule={selectedRule}
          udf={{
            options: stateOption,
            onlyFromLov: true,
            listOfValues: stateOption,
            rules: [
              {
                required: true,
                message: getTranslation("global.stateError"),
              },
            ],
          }}
          type="string"
          isParseField
        >
          {selectedRule.isActive ? (
            <Tag color="success">Enabled</Tag>
          ) : (
            <Tag color="error">Disabled</Tag>
          )}
        </EditableRuleField>
      ),
    },
    // {
    //   label: `Conditions`,
    //   value: (
    //     <span className="link" onClick={() => setConditionModalOpen(true)}>
    //       View conditions
    //     </span>
    //   ),
    // },
    // {
    //   label: `Actions`,
    //   value: (
    //     <span className="link" onClick={() => setIsActionModalOpen(true)}>
    //       View Actions
    //     </span>
    //   ),
    // },
  ];

  // const handleConditionClose = () => {
  //   setConditionModalOpen(false);
  // };
  // const handleActionClose = () => {
  //   setIsActionModalOpen(false);
  // };

  return (
    <>
      <Fields info={fileds} />

      {/* <RuleConditionModal
        isModalOpen={isConditionModalOpen}
        onClose={handleConditionClose}
      />
      <RuleActionsModal
        isModalOpen={isActionModalOpen}
        onClose={handleActionClose}
      /> */}
    </>
  );
};

export default RuleDetails;
