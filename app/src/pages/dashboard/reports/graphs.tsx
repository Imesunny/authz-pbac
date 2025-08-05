import { useAppSelector } from "@/hooks/redux";
// import DashboardActions from "@/redux/dashboard/action";
// import FarmSelectors from "@/redux/farm/farmSelectors";
// import { useEffect } from "react";
import "../style.scss";
import { DonutType, StackedType } from "../types";
import DashboardSelectors from "@/redux/dashboard/dashboardSelector";
import MortalityRate from "../mortalityRate";
import HarvestedBreakup from "../harvestedBreakup";
import TasksGraph from "../tasks";
import BatchesGraph from "../batches";

const Graphs = () => {
  const harvestedBreakup: StackedType = useAppSelector(
    DashboardSelectors.SelectHarvestedBreakup
  );

  const mortalityRate: DonutType = useAppSelector(
    DashboardSelectors.SelectMortalityRate
  );
  const dashboardTasks: DonutType = useAppSelector(
    DashboardSelectors.SelectDashBoardTasks
  );

  const batchHarvest: StackedType = useAppSelector(
    DashboardSelectors.SelectBatchHarvest
  );

  const mortalityRateSeries =
    mortalityRate && mortalityRate.graphData.map((stage) => stage.total);

  const isMortalityRateSeriesAllZero =
    mortalityRate &&
    mortalityRateSeries.filter((element) => element === 0).length ===
      mortalityRateSeries.length;

  const dashboardTasksSeries =
    dashboardTasks && dashboardTasks.graphData.map((stage) => stage.total);

  const isDashboardTasksAllZero =
    dashboardTasks &&
    dashboardTasksSeries.filter((element) => element === 0).length ===
      dashboardTasksSeries.length;

  const categories =
    harvestedBreakup && harvestedBreakup.graphData.map((crop) => crop.name);

  let plotData: any = [];

  if (harvestedBreakup) {
    plotData = harvestedBreakup.graphData.flatMap((crop) => {
      const index = categories.indexOf(crop.name);
      return crop.data
        .filter((lifeCycle) => lifeCycle.harvest !== 0)
        .map((lifeCycle) => {
          return {
            name: lifeCycle.name,
            data: categories.map((_, i) =>
              i === index ? lifeCycle.harvest : 0
            ),
          };
        });
    });
  }

  const batchHarvestCategories =
    batchHarvest && batchHarvest.graphData.map((crop) => crop.name);

  let batchHarvestPlotData: any = [];

  if (batchHarvest) {
    batchHarvestPlotData = batchHarvest.graphData.flatMap((crop) => {
      const index = batchHarvestCategories.indexOf(crop.name);

      return crop.data.flatMap((lifeCycle) =>
        lifeCycle.batches
          .filter((batch) => batch.harvest !== 0)
          .map((batch) => ({
            name: batch.batchName,
            data: batchHarvestCategories.map((_, i) =>
              i === index ? batch.harvest : 0
            ),
          }))
      );
    });
  }

  return (
    <>
      <div>
        <div className="dashboardCard">
          <MortalityRate isEmpty={isMortalityRateSeriesAllZero} />
          <HarvestedBreakup isEmpty={plotData.length === 0} />
          <TasksGraph isEmpty={isDashboardTasksAllZero} />
          <BatchesGraph isEmpty={batchHarvestPlotData.length === 0} />
        </div>
      </div>
    </>
  );
};

export default Graphs;
