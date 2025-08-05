import Card from "@/components/ui/card";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import DashboardActions from "@/redux/dashboard/action";
import FarmSelectors from "@/redux/farm/farmSelectors";
import { Flex, Spin } from "antd";
import Tooltip from "@/components/common/tooltip";
import { getTranslation } from "@/translation/i18n";
import Button from "@/components/common/button";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { ReloadOutlined, LoadingOutlined } from "@ant-design/icons";
import BatchePieChart from "./batchPieChart";
import DashboardSelectors from "@/redux/dashboard/dashboardSelector";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";
import { IoInformationCircle } from "react-icons/io5";
import { StackedType } from "../types";

const selectError = makeSelectErrorModel();

const BatchesGraph = ({ isEmpty }: { isEmpty?: boolean }) => {
  const dispatch = useAppDispatch();
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  // const batchHarvest = useAppSelector(DashboardSelectors.SelectBatchHarvest);

  const onRefresh = () => {
    dispatch(DashboardActions.requestBatchHarvest(selectedFarmId));
  };

  const loading = useAppSelector((state) =>
    requestingSelector(state, [DashboardActions.REQUEST_BATCH_HARVEST])
  );

  const error = useAppSelector((state) =>
    selectError(state, DashboardActions.REQUEST_BATCH_HARVEST_FINISHED)
  );

  const batchHarvest: StackedType = useAppSelector(
    DashboardSelectors.SelectBatchHarvest
  );

  const categories =
    batchHarvest && batchHarvest.graphData.map((crop) => `${crop.name}`);

  const plotData =
    batchHarvest &&
    batchHarvest.graphData.flatMap((crop) => {
      const index = categories.indexOf(crop.name);

      return crop.data.flatMap((lifeCycle) =>
        lifeCycle.batches
          .filter((batch) => batch.harvest !== 0)
          .map((batch) => ({
            name: batch.batchName,
            data: categories.map((_, i) => (i === index ? batch.harvest : 0)),
          }))
      );
    });

  return (
    <div>
      <Card
        className="hideCardHeaderDivider cardHeight"
        bordered={false}
        title={getTranslation("dashboard.batchesHarvest")}
        style={{ borderRadius: "10px", backgroundColor: "#FAFAFA" }}
        extra={
          <Flex gap={20}>
            <Tooltip title={getTranslation("global.refresh")}>
              <Button
                className="refreshButton"
                onClick={onRefresh}
                loading={loading}
                icon={<ReloadOutlined />}
                label={""}
                data-testid="batchGraph-refresh-button"
                type="default"
              />
            </Tooltip>
          </Flex>
        }
      >
        {!loading && isEmpty && (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginTop: "30%",
              color: "gray",
              gap: "3px",
            }}
          >
            <div style={{ fontSize: "20px" }}>
              <IoInformationCircle />
            </div>
            <div style={{ fontSize: "15px", fontStyle: "italic" }}>
              {getTranslation("polyhouse.polyhouseDetails.lifeCycleGraphQue")}
            </div>
          </div>
        )}
        {loading && (
          <span style={{ display: "flex", justifyContent: "center" }}>
            <Spin
              data-testid="batchGraph-loader"
              indicator={<LoadingOutlined spin />}
              size="large"
            />
          </span>
        )}

        {error && !loading && <FullAlertError error={error} />}

        {!loading && batchHarvest && !isEmpty && (
          <BatchePieChart plotData={plotData} categories={categories} />
        )}
      </Card>
    </div>
  );
};

export default BatchesGraph;
