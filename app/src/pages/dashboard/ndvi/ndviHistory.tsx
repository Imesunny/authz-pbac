import { lazy, Suspense } from "react";
import { Spin } from "antd";
import { useAppSelector } from "@/hooks/redux";
import DashboardSelectors from "@/redux/dashboard/dashboardSelector";
import { getTranslation } from "@/translation/i18n";

const Chart = lazy(() => import("react-apexcharts"));

const NDVIHistory = () => {
  interface NDVIHistoryPoint {
    dt: number;
    cl: number;
    data: {
      max: number;
      mean: number;
      min: number;
    };
  }

  const ndviHistoricalData: NDVIHistoryPoint[] | any = useAppSelector(
    DashboardSelectors.SelectNdviHistory
  );

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    );

    const newDate = new Intl.DateTimeFormat(navigator.language, {
      month: "short",
      day: "2-digit",
      year: "numeric",
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    }).format(localDate);

    return newDate;
  };

  const chartOptions = {
    chart: {
      type: "line" as const,
      height: 350,
      background: "#FFFFFF",
      toolbar: {
        show: false,
        tools: {
          download: true,
          selection: true,
          zoom: true,
          zoomin: true,
          zoomout: true,
          pan: true,
          reset: true,
        },
      },
    },
    grid: {
      borderColor: "#f1f1f1",
      strokeDashArray: 4,
    },
    stroke: {
      curve: "smooth",
      width: [3, 3, 3],
      dashArray: [0, 0, 0],
    },
    colors: ["#4CAF50", "#2196F3", "#FF5252"],
    xaxis: {
      type: "datetime" as const,
      categories: ndviHistoricalData.map(
        (point: { dt: number }) => point.dt * 1000
      ),
      title: {
        text: "Date",
        style: {
          fontSize: "12px",
          fontWeight: 500,
        },
      },
      labels: {
        formatter: formatDate,
        style: {
          fontSize: "12px",
        },
      },
      axisBorder: {
        show: true,
        color: "#78909C",
      },
    },
    yaxis: {
      title: {
        text: getTranslation("ndvi.value") as string,
        style: {
          fontSize: "12px",
          fontWeight: 500,
        },
      },
      min: -0.15,
      max: 1,
      tickAmount: 5,
      labels: {
        formatter: (value: number) => value.toFixed(2),
        style: {
          fontSize: "12px",
        },
      },
    },
    legend: {
      position: "top",
      horizontalAlign: "right",
      floating: true,
      fontSize: "12px",
    },
    tooltip: {
      theme: "light",
      shared: true,
      intersect: false,
      y: {
        formatter: (value: number) => value.toFixed(2),
      },
      custom: function ({ dataPointIndex }: { dataPointIndex: number }) {
        const point = ndviHistoricalData[dataPointIndex];
        return `
          <div style="padding: 10px; background: white; border: 1px solid #e3e3e3; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <div style="display: grid; gap: 4px;">
              <div style="color: #2196F3;">Max: ${point.data.max.toFixed(
                2
              )}</div>
              <div style="color: #4CAF50;">Mean: ${point.data.mean.toFixed(
                2
              )}</div>
              <div style="color: #FF5252;">Min: ${point.data.min.toFixed(
                2
              )}</div>
              <div>Cloud Coverage: ${point.cl}%</div>
            </div>
          </div>
        `;
      },
    },
    markers: {
      size: 5,
      hover: {
        size: 7,
      },
    },
  };

  const series = [
    {
      name: getTranslation("ndvi.mean"),
      data: ndviHistoricalData.map(
        (point: NDVIHistoryPoint) => point.data.mean
      ),
    },
    {
      name: getTranslation("ndvi.max"),
      data: ndviHistoricalData.map((point: NDVIHistoryPoint) => point.data.max),
    },
    {
      name: getTranslation("ndvi.min"),
      data: ndviHistoricalData.map((point: NDVIHistoryPoint) => point.data.min),
    },
  ];

  return (
    <div className="ndviFlexContainer">
      <div className="chartContainer">
        <Suspense fallback={<Spin size="large" className="chartLoader" />}>
          <Chart
            options={chartOptions}
            series={series}
            type="line"
            height={350}
          />
        </Suspense>
      </div>

      <div className="scaleContainer">
        <p>{getTranslation("ndvi.scale")} :</p>
        <ul>
          <li>0.8 to 1.0: {getTranslation("ndvi.denseVegetation")}</li>
          <li>0.4 to 0.8: {getTranslation("ndvi.moderateVegetation")}</li>
          <li>0.2 to 0.4: {getTranslation("ndvi.sparseVegetation")}</li>
          <li>0 to 0.2: {getTranslation("ndvi.bareSoil")}</li>
          <li>
            {getTranslation("ndvi.lessThan")} 0:{" "}
            {getTranslation("ndvi.waterOrClouds")}
          </li>
        </ul>
      </div>
    </div>
  );
};

export default NDVIHistory;
