import moment from "moment";
import React, { useEffect, useState } from "react";
import Chart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import { theme } from "antd";
import "./style.scss";

const { useToken } = theme;

interface StackedBarGraphProps {
  labels: string[];
  datasets: {
    name: string;
    data: number[];
    color?: string;
  }[];
  unit?: string;
}

const StackedBarGraph: React.FC<StackedBarGraphProps> = ({
  labels,
  datasets,
  unit,
}) => {
  const theme = useToken();
  const [isRefresh, setIsRefresh] = useState<boolean>(false);

  console.log(
    "BarGraph rendered with labels:",
    labels,
    "and datasets:",
    datasets
  );
  // Format dates properly
  const formattedLabels = labels.map((label) =>
    moment(label, "DD-MM-YYYY HH:mm:ss").format("DD/MM")
  );

  // Reverse datasets data to match labels
  const reversedDatasets = datasets.map((dataset) => ({
    ...dataset,
    data: [...dataset.data],
  }));

  useEffect(() => {
    setIsRefresh(!isRefresh);
  }, []);

  const chartOptions: ApexOptions = {
    chart: {
      type: "bar",
      height: "100%",
      stacked: true,
      fontFamily:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial',
      toolbar: {
        show: false,
      },
      zoom: {
        enabled: true,
        type: "x",
        autoScaleYaxis: false,
      },
      selection: {
        enabled: true,
        type: "x",
      },
    },
    plotOptions: {
      bar: {
        borderRadius: 4,
        horizontal: false,
        columnWidth: labels.length > 20 ? "90%" : "70%", // Adjust column width based on data
        dataLabels: {
          position: "center",
        },
      },
    },
    dataLabels: {
      enabled: false, // Changed from true to false
      formatter: function (val: number) {
        return val > 0 ? val.toFixed(1) + (unit ? ` ${unit}` : "") : "";
      },
      style: {
        fontSize: "10px",
        colors: ["#fff"],
        fontWeight: "bold",
      },
      dropShadow: {
        enabled: true,
        top: 1,
        left: 1,
        blur: 1,
        color: "#000",
        opacity: 0.45,
      },
    },
    grid: {
      borderColor: "#e7e7e7",
      row: {
        colors: ["#f3f3f3", "transparent"],
        opacity: 0.3,
      },
    },
    colors: datasets.map(
      (dataset, index) =>
        dataset.color ||
        // [
        //   theme.token.colorPrimary,
        //   "#52c41a",
        //   "#fa8c16",
        //   "#eb2f96",
        //   "#722ed1",
        //   "#13c2c2",
        // ]
        ["#1890ff", "#52c41a", "#fa8c16", "#f5222d", "#722ed1", "#fa541c"][
          index
        ] ||
        theme.token.colorPrimary
    ),
    xaxis: {
      categories: formattedLabels,
      title: {
        text: "Time",
        style: {
          fontSize: "14px",
          fontWeight: 700,
          color: theme.token.colorTextHeading,
        },
        offsetY: -35,
      },
      labels: {
        rotate: -45,
        rotateAlways: true,
        style: {
          fontSize: labels.length > 20 ? "10px" : "12px", // Smaller font for more data
        },
        offsetY: 0,
        maxHeight: 80,
      },
      // Add tick configuration for better spacing
      tickAmount:
        labels.length > 30 ? Math.floor(labels.length / 3) : undefined,
      axisBorder: {
        show: true,
      },
      axisTicks: {
        show: true,
      },
      tickPlacement: "on",
    },
    yaxis: {
      title: {
        text: unit || "",
        style: {
          fontSize: "14px",
          fontWeight: 700,
          color: theme.token.colorTextHeading,
        },
      },
      min: 0,
      tickAmount: 6,
    },
    tooltip: {
      y: {
        formatter: (val: number) => `${val.toFixed(2)} ${unit || ""}`,
      },
    },
    legend: {
      show: true,
      position: "top",
      horizontalAlign: "center",
      floating: false,
      fontSize: "12px",
      fontFamily: "inherit",
      offsetY: 0,
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          dataLabels: {
            enabled: false,
          },
          legend: {
            position: "bottom",
          },
        },
      },
    ],
  };

  const chartSeries = reversedDatasets.map((dataset) => ({
    name: dataset.name,
    data: dataset.data,
  }));

  return (
    <div data-testid="stacked-bar-graph">
      <Chart
        options={chartOptions}
        series={chartSeries}
        type="bar"
        width="100%"
        height={350}
        data-testid="stacked-chart"
      />
    </div>
  );
};

export default StackedBarGraph;
