import Card from "@/components/ui/card";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import DashboardActions from "@/redux/dashboard/action";
import DashboardSelectors from "@/redux/dashboard/dashboardSelector";
import FarmSelectors from "@/redux/farm/farmSelectors";
import { Flex, Spin } from "antd";
import Tooltip from "@/components/common/tooltip";
import { getTranslation } from "@/translation/i18n";
import Button from "@/components/common/button";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { ReloadOutlined, LoadingOutlined } from "@ant-design/icons";
import StackedBarGraph from "./stackedBarGraph";
import { StackedType } from "../types";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";
import { IoInformationCircle } from "react-icons/io5";

const selectError = makeSelectErrorModel();

const HarvestedBreakup = ({ isEmpty }: { isEmpty?: boolean }) => {
  const dispatch = useAppDispatch();
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const harvestedBreakup: StackedType = useAppSelector(
    DashboardSelectors.SelectHarvestedBreakup
  );

  const onRefresh = () => {
    dispatch(DashboardActions.requestHarvestedBreakup(selectedFarmId));
  };

  const loading = useAppSelector((state) =>
    requestingSelector(state, [DashboardActions.REQUEST_HARVESTED_BREAKUP])
  );

  const error = useAppSelector((state) =>
    selectError(state, DashboardActions.REQUEST_HARVESTED_BREAKUP_FINISHED)
  );

  const categories =
    harvestedBreakup && harvestedBreakup.graphData.map((crop) => crop.name);
  const plotData =
    harvestedBreakup &&
    harvestedBreakup.graphData.flatMap((crop) => {
      const index = categories.indexOf(crop.name);
      return crop.data
        .filter((lifeCycle) => lifeCycle.harvest !== 0)
        .map((lifeCycle, idx) => {
          return {
            name: `${lifeCycle.name}-v${idx}${index}`,
            data: categories.map((_, i) =>
              i === index ? lifeCycle.harvest : 0
            ),
          };
        });
    });

  return (
    <div>
      <Card
        className="hideCardHeaderDivider cardHeight"
        bordered={false}
        title={getTranslation("dashboard.harvestedBreakup")}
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
                data-testid="harvestedBreakup-refresh-button"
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
              data-testid="harvestedBreakup-loader"
              indicator={<LoadingOutlined spin />}
              size="large"
            />
          </span>
        )}

        {error && !loading && <FullAlertError error={error} />}

        {!loading && !isEmpty && harvestedBreakup && (
          <>
            <StackedBarGraph plotData={plotData} categories={categories} />
          </>
        )}
      </Card>
    </div>
  );
};

export default HarvestedBreakup;
