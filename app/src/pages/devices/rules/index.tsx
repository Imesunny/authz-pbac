import Button from "@/components/common/button";
import Tooltip from "@/components/common/tooltip";
import Card from "@/components/ui/card";
import { getTranslation } from "@/translation/i18n";
import { Flex } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import { useEffect, useState } from "react";
import AddRuleModal from "./addRulesModal";
import { useAppSelector } from "@/hooks/redux";
import FarmSelectors from "@/redux/farm/farmSelectors";
import { useDispatch } from "react-redux";
import DeviceActions from "@/redux/device/action";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import requestingSelector from "@/redux/requesting/requestingSelector";
import RuleCards from "./ruleCards";
import RuleSideBar from "./sidebar/ruleSideBar";
import DeviceSelectors from "@/redux/device/deviceSelectors";

const selectError = makeSelectErrorModel();

const Rules = () => {
  const dispatch = useDispatch();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const handleModalCancel = () => {
    setIsModalOpen(false);
  };

  const error = useAppSelector((state) =>
    selectError(state, DeviceActions.REQUEST_RULES_FINISHED)
  );

  const loading = useAppSelector((state) =>
    requestingSelector(state, [DeviceActions.REQUEST_RULES])
  );

  const selectedRule = useAppSelector(DeviceSelectors.SelectSelectRules);

  const currentFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  useEffect(() => {
    if (!error && currentFarmId) {
      dispatch(DeviceActions.requestRules());
      dispatch(DeviceActions.setRule(null));
    }
  }, [currentFarmId]);

  const onRefresh = () => {
    dispatch(DeviceActions.requestRules());
    dispatch(DeviceActions.setRule(null));
  };

  return (
    <div style={{ display: "flex" }}>
      <Card
        bordered={false}
        title={getTranslation("rule.ruleBasedAutomation")}
        style={{
          borderRadius: "10px",
          width: !selectedRule ? "100%" : "calc( 100% - 350px)",
        }}
        extra={
          <Flex gap={20}>
            <Tooltip title={getTranslation("global.refresh")}>
              <Button
                className="refreshButton"
                onClick={onRefresh}
                loading={loading}
                icon={<ReloadOutlined style={{ color: "green" }} />}
                label={""}
                data-testid="refresh-button"
                type="default"
              />
            </Tooltip>
            <Button
              label={getTranslation("rule.add")}
              onClick={() => {
                setIsModalOpen(true);
              }}
              style={{ padding: "none" }}
              loading={false}
            />
          </Flex>
        }
      >
        <AddRuleModal
          isModalOpen={isModalOpen}
          handleCancel={handleModalCancel}
        />
        <div className="tableFullHeightContainer">
          <div
            style={{
              transition: "all 0.4s",
              width: "100%",
            }}
          >
            <RuleCards />
          </div>
        </div>
      </Card>
      <RuleSideBar />
    </div>
  );
};

export default Rules;
