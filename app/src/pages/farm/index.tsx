import Button from "@/components/common/button";
import Tooltip from "@/components/common/tooltip";
import routePaths from "@/config/routePaths";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FarmActions from "@/redux/farm/action";
import FarmSelectors from "@/redux/farm/farmSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import { ReloadOutlined } from "@ant-design/icons";
import { Card, Flex } from "antd";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import FarmCard from "./farmCard";
import FarmSideBar from "./SideBar";
import "./style.scss";

const selectError = makeSelectErrorModel();

const Farm = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const error = useAppSelector((state) =>
    selectError(state, FarmActions.REQUEST_FARMS_FINISHED)
  );

  const selectedFarm = useAppSelector(FarmSelectors.SelectSelectedFarm);

  useEffect(() => {
    if (!error) dispatch(FarmActions.fetchFarms());
  }, []);

  const onRefresh = () => {
    dispatch(FarmActions.fetchFarms(true));
    dispatch(FarmActions.setSelectedFarm(null));
  };
  const loading = useAppSelector((state) =>
    requestingSelector(state, [FarmActions.REQUEST_FARMS])
  );

  return (
    <div className="farm" style={{ display: "flex", gap: "10px" }}>
      <Card
        bordered={false}
        title={getTranslation("global.farms")}
        style={{
          borderRadius: "10px",
          width: !selectedFarm ? "100%" : "calc( 100% - 350px)",
          height: "100%",
          maxHeight: `${window.innerHeight - 80}px`,
          overflow: "auto",
          padding: 0,
          backgroundColor: "white",
        }}
        className="main-card-container"
        extra={
          <Flex gap={20}>
            <Tooltip title={getTranslation("global.refresh")}>
              <Button
                className="refreshButton"
                onClick={onRefresh}
                loading={loading}
                icon={<ReloadOutlined />}
                label={""}
                data-testid="refresh-button"
                type="default"
              />
            </Tooltip>
            <Button
              label={getTranslation("farm.addFarm")}
              onClick={() => {
                navigate(routePaths.farmCreate);
              }}
              style={{ padding: "none" }}
              loading={false}
            />
          </Flex>
        }
      >
        <FarmCard />
      </Card>
      <FarmSideBar />
    </div>
  );
};

export default Farm;
