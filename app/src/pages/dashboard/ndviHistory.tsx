import Card from "@/components/ui/card";
import { lazy } from "react";
import "./style.scss";

const Chart = lazy(() => import("react-apexcharts"));

const NDVIHistroyData = [
  {
    cl: 100,
    data: {
      max: 0.28174603174603174,
      mean: 0.10761132729564171,
      median: 0.09810476045443668,
      min: 0.02653927813163482,
      num: 162,
      p25: 0.08291793119835916,
      p75: 0.1255840216417334,
      std: 0.04109513200898905,
    },
    dc: 100,
    dt: 1742860800,
    type: "s2",
    zoom: 13,
  },
  {
    cl: 100,
    data: {
      max: 0.28365106874638935,
      mean: 0.10277631665596405,
      median: 0.09189795743877481,
      min: 0.029345372460496615,
      num: 162,
      p25: 0.08277778113651661,
      p75: 0.11323584772177547,
      std: 0.03909699631070321,
    },
    dc: 100,
    dt: 1742428800,
    type: "s2",
    zoom: 13,
  },
  {
    cl: 100,
    data: {
      max: 0.24024119327197715,
      mean: 0.10213810416032369,
      median: 0.09138853350326981,
      min: 0.04146100691016782,
      num: 162,
      p25: 0.07226527452876844,
      p75: 0.11295219206150707,
      std: 0.03882444333448797,
    },
    dc: 100,
    dt: 1741996800,
    type: "s2",
    zoom: 13,
  },
  {
    cl: 100,
    data: {
      max: 0.28339140534262486,
      mean: 0.1192488490238626,
      median: 0.11026421117718524,
      min: 0.0622997508009968,
      num: 162,
      p25: 0.08852712419717743,
      p75: 0.13786672026180577,
      std: 0.040043129346743575,
    },
    dc: 100,
    dt: 1741564800,
    type: "s2",
    zoom: 13,
  },
  {
    cl: 100,
    data: {
      max: 0.3284132841328413,
      mean: 0.16227791204880387,
      median: 0.15176827877950128,
      min: 0.08377896613190731,
      num: 162,
      p25: 0.12982227995442702,
      p75: 0.1914045328158391,
      std: 0.04708923743983384,
    },
    dc: 100,
    dt: 1741132800,
    type: "s2",
    zoom: 13,
  },
];

const NDVIHistory = () => {
  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "2-digit",
    }).format(date);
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
      categories: NDVIHistroyData.map((point) => point.dt * 1000),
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
        text: "NDVI Value",
        style: {
          fontSize: "12px",
          fontWeight: 500,
        },
      },
      min: 0,
      max: 0.4,
      tickAmount: 8,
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
      custom: function ({ dataPointIndex }: any) {
        const point = NDVIHistroyData[dataPointIndex];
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
      name: "Mean NDVI",
      data: NDVIHistroyData.map((point) => point.data.mean),
    },
    {
      name: "Max NDVI",
      data: NDVIHistroyData.map((point) => point.data.max),
    },
    {
      name: "Min NDVI",
      data: NDVIHistroyData.map((point) => point.data.min),
    },
  ];

  //   return (
  //     <div
  //       style={{
  //         width: "100%",
  //       }}
  //     >
  //       <Card
  //         className="cardHeight"
  //         bordered={false}
  //         title={"NDVI History Analysis"}
  //         style={{ borderRadius: "10px" }}
  //       >
  //         <div style={{ display: "flex", gap: "10px" }}>
  //           <div style={{ flex: "1" }}>
  //             <Chart
  //               options={chartOptions}
  //               series={series}
  //               type="line"
  //               height={380}
  //             />
  //           </div>
  //           <div
  //             style={{
  //               marginTop: "16px",
  //               fontSize: "14px",
  //             }}
  //           >
  //             <p>NDVI Scale :</p>
  //             <ul
  //               style={{
  //                 listStyleType: "disc",
  //                 marginLeft: "20px",
  //               }}
  //             >
  //               <li>0.8 to 1.0: Dense vegetation</li>
  //               <li>0.4 to 0.8: Moderate vegetation</li>
  //               <li>0.2 to 0.4: Sparse vegetation</li>
  //               <li>0 to 0.2: Bare soil</li>
  //               <li>Less than 0: Water or clouds</li>
  //             </ul>
  //           </div>
  //         </div>
  //       </Card>
  //     </div>
  //   );

  //   return (
  //     <div className="ndviHistoryContainer">
  //       <Card
  //         className="cardHeight"
  //         bordered={false}
  //         title={"NDVI History Analysis"}
  //         style={{ borderRadius: "10px" }}
  //       >
  //         <div className="ndviFlexContainer">
  //           <div className="chartContainer">
  //             <Chart
  //               options={chartOptions}
  //               series={series}
  //               type="line"
  //               height={380}
  //             />
  //           </div>
  //           <div className="scaleContainer">
  //             <p>NDVI Scale :</p>
  //             <ul>
  //               <li>0.8 to 1.0: Dense vegetation</li>
  //               <li>0.4 to 0.8: Moderate vegetation</li>
  //               <li>0.2 to 0.4: Sparse vegetation</li>
  //               <li>0 to 0.2: Bare soil</li>
  //               <li>Less than 0: Water or clouds</li>
  //             </ul>
  //           </div>
  //         </div>
  //       </Card>
  //     </div>
  //   );

  return (
    <div className="ndviHistoryContainer">
      <Card
        bordered={false}
        title={"NDVI History Analysis"}
        style={{ borderRadius: "10px", width: "100%" }}
      >
        <div className="ndviFlexContainer">
          <div className="chartContainer">
            <Chart
              options={chartOptions}
              series={series}
              type="line"
              height={350} // Match the height in chartOptions
            />
          </div>
          <div className="scaleContainer">
            <p>NDVI Scale :</p>
            <ul>
              <li>0.8 to 1.0: Dense vegetation</li>
              <li>0.4 to 0.8: Moderate vegetation</li>
              <li>0.2 to 0.4: Sparse vegetation</li>
              <li>0 to 0.2: Bare soil</li>
              <li>Less than 0: Water or clouds</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default NDVIHistory;
