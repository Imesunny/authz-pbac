import moment from "moment";
import React, { useEffect, useState } from "react";
import Chart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import { theme } from "antd";
import "./style.scss";

const { useToken } = theme;

interface BarGraphProps {
  labels: string[];
  values: number[];
  unit?: string;
}

const BarGraph: React.FC<BarGraphProps> = ({ labels, values, unit }) => {
  const theme = useToken();
  const [isRefresh, setIsRefresh] = useState<boolean>(false);

  // Format dates properly
  const formattedLabels = labels
    .map((label) => moment(label, "DD-MM-YYYY HH:mm:ss").format("DD/MM"))
    .reverse();

  const reversedValues = [...values].reverse();

  useEffect(() => {
    setIsRefresh(!isRefresh);
  }, []);

  const chartOptions: ApexOptions = {
    chart: {
      type: "bar",
      height: "100%",
      fontFamily:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial',
      toolbar: {
        show: false,
      },
    },
    plotOptions: {
      bar: {
        borderRadius: 4,
        horizontal: false,
        columnWidth: "70%",
        distributed: true,
        dataLabels: {
          position: "top", // top, center, bottom
        },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: function (val: number) {
        return val.toFixed(2) + (unit ? ` ${unit}` : "");
      },
      offsetY: -20,
      style: {
        fontSize: "12px",
        colors: [theme.token.colorTextHeading],
      },
    },
    grid: {
      borderColor: "#e7e7e7",
      row: {
        colors: ["#f3f3f3", "transparent"],
        opacity: 0.3,
      },
    },
    colors: Array(values.length).fill(theme.token.colorPrimary),
    xaxis: {
      categories: formattedLabels,
      title: {
        text: "Time",
        style: {
          fontSize: "14px",
          fontWeight: 700,
          color: theme.token.colorTextHeading,
        },
        offsetY: -35, // Add this to move the title up
      },
      labels: {
        rotate: -45,
        rotateAlways: true,
        style: {
          fontSize: "12px",
        },
        offsetY: 0, // Add this to adjust label position
      },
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
      max: Math.ceil(Math.max(...values) / 10) * 10,
      tickAmount: 6,
    },
    tooltip: {
      y: {
        formatter: (val: number) => `${val.toFixed(2)} ${unit || ""}`,
      },
    },
    legend: {
      show: false,
    },
  };

  const chartSeries = [
    {
      name: "value",
      data: reversedValues,
    },
  ];

  return (
    <div data-testid="bar-graph">
      <Chart
        options={chartOptions}
        series={chartSeries}
        type="bar"
        width="100%"
        height={350}
        data-testid="chart"
      />
    </div>
  );
};

export default BarGraph;
