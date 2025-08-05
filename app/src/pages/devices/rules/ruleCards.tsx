import { Spin } from "antd";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { LoadingOutlined } from "@ant-design/icons";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";
import { useAppSelector } from "@/hooks/redux";
import DeviceActions from "@/redux/device/action";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import { Rule } from "../types";
import RuleConditionModal from "./sidebar/ruleConditions";
import RuleActionsModal from "./sidebar/ruleActionsModal";
import { useState } from "react";
import { getTranslation } from "@/translation/i18n";
import RuleCard from "./ruleCard";

const selectError = makeSelectErrorModel();

const RuleCards = () => {
  const [isConditionModalOpen, setConditionModalOpen] = useState(false);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [selectedCard, setSelectedCard] = useState<Rule | null>(null);

  const rules = useAppSelector(DeviceSelectors.SelectRules);

  const loading = useAppSelector((state) =>
    requestingSelector(state, [DeviceActions.REQUEST_RULES])
  );

  const error = useAppSelector((state) =>
    selectError(state, DeviceActions.REQUEST_RULES_FINISHED)
  );

  const deleteError = useAppSelector((state) =>
    selectError(state, DeviceActions.DELETE_RULES_FINISHED)
  );

  const handleConditionClose = () => {
    setConditionModalOpen(false);
  };
  const handleActionClose = () => {
    setIsActionModalOpen(false);
  };

  return (
    <div>
      {loading && (
        <span style={{ display: "flex", justifyContent: "center" }}>
          <Spin indicator={<LoadingOutlined spin />} size="large" />
        </span>
      )}

      {error && <FullAlertError error={error} />}
      {deleteError && <FullAlertError error={deleteError} />}

      {!loading && !error && !rules && (
        <span
          style={{ color: "gray", display: "flex", justifyContent: "center" }}
        >
          {getTranslation("rule.noRules")}
        </span>
      )}

      {!loading && !error && rules && rules.length === 0 && (
        <span
          style={{ color: "gray", display: "flex", justifyContent: "center" }}
        >
          {getTranslation("rule.noRules")}
        </span>
      )}
      {!loading && rules && (
        <div className="grid-container">
          {rules.map((card: Rule, i: string) => {
            return (
              <div key={i} className="grid-item">
                <RuleCard
                  card={card}
                  setSelectedCard={setSelectedCard}
                  setConditionModalOpen={setConditionModalOpen}
                  setIsActionModalOpen={setIsActionModalOpen}
                />
              </div>
            );
          })}

          <RuleConditionModal
            isModalOpen={isConditionModalOpen}
            onClose={handleConditionClose}
            selectedRule={selectedCard}
          />
          <RuleActionsModal
            isModalOpen={isActionModalOpen}
            onClose={handleActionClose}
            selectedRule={selectedCard}
          />
        </div>
      )}
    </div>
  );
};

export default RuleCards;
