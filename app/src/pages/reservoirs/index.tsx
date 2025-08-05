import Button from "@/components/common/button";
import Tooltip from "@/components/common/tooltip";
import routePaths from "@/config/routePaths";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import FarmSelectors from "@/redux/farm/farmSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import ReservoirActions from "@/redux/reservoir/action";
import ReservoirSelectors from "@/redux/reservoir/reservoirSelectors";
import { getTranslation } from "@/translation/i18n";
import { ReloadOutlined } from "@ant-design/icons";
import { Card, Flex } from "antd";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ReservoirCard from "./reservoirCard";
import ReservoirSideBar from "./Sidebar";
import "./style.scss";

const Reservoirs = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const loading = useAppSelector((state) =>
    requestingSelector(state, [ReservoirActions.REQUEST_RESERVOIR])
  );

  const selectedReservoir = useAppSelector(
    ReservoirSelectors.SelectSelectedReservoir
  );

  useEffect(() => {
    if (selectedFarmId) {
      dispatch(ReservoirActions.fetchReservoir());
    }
  }, [selectedFarmId]);

  const onRefresh = () => {
    dispatch(ReservoirActions.fetchReservoir());
  };

  useEffect(() => {
    return () => {
      dispatch(ReservoirActions.setSelectedReservoir(null));
    };
  }, []);

  return (
    <div style={{ display: "flex", gap: "10px" }}>
      <Card
        bordered={false}
        title={getTranslation("global.reservoirs")}
        style={{
          borderRadius: "10px",
          width: !selectedReservoir ? "100%" : "calc( 100% - 350px)",
          maxHeight: `${window.innerHeight - 80}px`,
          height: "100%",
          overflow: "auto",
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
                data-testid="reservoir-refresh-button"
                type="default"
              />
            </Tooltip>
            <Button
              label={getTranslation("farm.createFarm.addFarm.addReservoir")}
              onClick={() => {
                navigate(routePaths.reservoirCreate);
              }}
              style={{ padding: "none" }}
              loading={false}
            />
          </Flex>
        }
      >
        <ReservoirCard />
      </Card>
      <ReservoirSideBar />
    </div>
  );
};

export default Reservoirs;
