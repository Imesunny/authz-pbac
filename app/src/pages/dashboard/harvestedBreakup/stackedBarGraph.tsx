import { useAppSelector } from "@/hooks/redux";
import DashboardSelectors from "@/redux/dashboard/dashboardSelector";
import { ApexOptions } from "apexcharts";
import Chart from "react-apexcharts";
import { StackedType } from "../types";

const StackedBarGraph = ({
  plotData,
  categories,
}: {
  plotData: {
    name: string;
    data: number[];
  }[];
  categories: string[];
}) => {
  const harvestedBreakup: StackedType = useAppSelector(
    DashboardSelectors.SelectHarvestedBreakup
  );

  const maxValue = Math.max(
    ...harvestedBreakup.graphData.map((crop) => crop.totalHarvest)
  );

  const updatedCategories = harvestedBreakup.graphData.map((crop) => {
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
      animations: {
        enabled: true,
        easing: "easeinout",
        speed: 800,
        animateGradually: {
          enabled: true,
          delay: 150,
        },
        dynamicAnimation: {
          enabled: true,
          speed: 350,
        },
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
          const cropData = harvestedBreakup.graphData.find(
            (crop) => crop.name === categoryName
          );
          const unit = cropData ? cropData.unit : "";
          return val + unit;
        },
        title: {
          formatter: function (seriesName) {
            return `${seriesName.split("-")[0].trim()}`;
          },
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
        const cropData = harvestedBreakup.graphData.find(
          (crop) => crop.name === categoryName
        );
        const unit = cropData ? cropData.unit : "";
        return `${val} ${unit}`;
      },

      style: {
        fontSize: "12px",
        colors: ["#fff"],
      },
    },
    legend: {
      show: false,
    },
  };

  return (
    <div data-testid="line-graph">
      {categories && plotData && harvestedBreakup && (
        <Chart
          width="100%"
          height={400}
          series={plotData}
          type="bar"
          options={chartOptions}
        />
      )}
    </div>
  );
};

export default StackedBarGraph;
