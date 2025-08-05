import { useAppSelector } from "@/hooks/redux";
import DashboardSelectors from "@/redux/dashboard/dashboardSelector";
import { ApexOptions } from "apexcharts";
import Chart from "react-apexcharts";
import { StackedType } from "../types";

const BatchePieChart = ({
  plotData,
  categories,
}: {
  plotData: {
    name: string;
    data: number[];
  }[];
  categories: string[];
}) => {
  const batchHarvest: StackedType = useAppSelector(
    DashboardSelectors.SelectBatchHarvest
  );

  const maxValue = Math.max(
    ...batchHarvest.graphData.map((crop) => crop.totalHarvest)
  );

  const updatedCategories = batchHarvest.graphData.map((crop) => {
    return {
      name: crop.name,
      value: `${crop.name} (total: ${crop.totalHarvest} ${crop.unit})`,
    };
  });

  const chartOptions: ApexOptions = {
    chart: {
      type: "bar",
      height: 350,
      stacked: true,
      zoom: {
        enabled: false,
      },
      toolbar: {
        show: false,
      },
    },
    plotOptions: {
      bar: {
        horizontal: true,
      },
    },
    stroke: {
      width: 1,
      colors: ["#fff"],
    },
    xaxis: {
      categories: categories,
    },
    yaxis: {
      title: {
        text: undefined,
      },
    },
    tooltip: {
      y: {
        formatter: function (val, opts) {
          const categoryName = categories[opts.dataPointIndex];
          const cropData = batchHarvest.graphData.find(
            (crop) => crop.name === categoryName
          );
          const unit = cropData ? cropData.unit : "";
          return val + unit;
        },
      },
      x: {
        formatter: (val: number) => {
          const findValue = updatedCategories.find(
            (category) => category.name === String(val)
          );
          const finalValue = findValue ? findValue.value : val;
          return String(finalValue);
        },
      },
    },
    fill: {
      opacity: 1,
    },
    dataLabels: {
      enabled: true,
      formatter: function (val, opts) {
        if (Number(val) < (maxValue * 12) / 100) return "";
        const categoryIndex = opts.dataPointIndex;
        const categoryName = categories[categoryIndex];
        const cropData = batchHarvest.graphData.find(
          (crop) => crop.name === categoryName
        );
        const unit = cropData ? cropData.unit : "";
        return `${val} ${unit}`;
      },
    },
    legend: {
      show: false,
    },
  };

  return (
    <div data-testid="line-graph">
      {batchHarvest && plotData && categories && (
        <Chart
          width="100%"
          height={400}
          series={plotData}
          options={chartOptions}
          type="bar"
        />
      )}
    </div>
  );
};

export default BatchePieChart;
