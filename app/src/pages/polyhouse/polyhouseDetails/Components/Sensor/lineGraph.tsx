import moment from "moment";
import React, { useEffect, useState } from "react";
import Chart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import { theme } from "antd";
import "./style.scss";

const { useToken } = theme;

interface LineGraphProps {
  labels: string[];
  values: number[];
  unit?: string;
}

const LineGraph: React.FC<LineGraphProps> = ({ labels, values, unit }) => {
  const theme = useToken();

  const [isRefresh, setIsRefresh] = useState<boolean>(false);

  const timestamps = labels.map((label) =>
    moment(label, "DD-MM-YYYY HH:mm:ss").format("YYYY-MM-DDTHH:mm:ss")
  );

  useEffect(() => {
    setIsRefresh(!isRefresh);
  }, []);

  const chartOptions: ApexOptions = {
    chart: {
      type: "line",
      height: "100%",
      fontFamily:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial',
      dropShadow: {
        enabled: true,
        color: "#000",
        top: 18,
        left: 7,
        blur: 10,
        opacity: 0.2,
      },
      zoom: {
        enabled: false,
      },
      toolbar: {
        show: false,
      },
    },
    markers: {
      size: 4,
      colors: [theme.token.colorPrimary],
      strokeColors: "#fff",
      strokeWidth: 2,
      hover: {
        size: 6,
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: "smooth",
      width: 3,
      colors: [theme.token.colorPrimary],
    },

    grid: {
      borderColor: "#e7e7e7",
      row: {
        colors: ["#f3f3f3", "transparent"],
        opacity: 0.3,
      },
    },

    colors: [theme.token.colorPrimary],

    xaxis: {
      type: "datetime",
      categories: timestamps,
      title: {
        text: "Time",
        style: {
          fontSize: "14px",
          fontWeight: 700,
          color: theme.token.colorTextHeading,
        },
      },
      labels: {
        datetimeFormatter: {
          year: "yyyy",
          month: "MMM 'yy",
          day: "dd MMM",
          hour: "HH:mm",
        },
        formatter: (value: string) => moment(value).format("DD-MM HH:mm"),
      },
    },

    yaxis: {
      title: {
        text: unit || "",
        style: {
          fontSize: "14px",
          fontWeight: 700, // Made title bold
          color: theme.token.colorTextHeading,
        },
      },
    },

    tooltip: {
      x: {
        formatter: (value: number) =>
          moment(value).format("DD-MM-YYYY HH:mm:ss"),
      },
    },
  };

  const chartSeries = [
    {
      name: "value",
      data: values,
    },
  ];

  return (
    <div data-testid="line-graph">
      <Chart
        options={chartOptions}
        series={chartSeries}
        type="line"
        width="100%"
        // height={500}
        height={350}
        data-testid="chart"
      />
    </div>
  );
};

export default LineGraph;
