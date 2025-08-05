import Card from "@/components/ui/card";
import { ApexOptions } from "apexcharts";
import ReactApexChart from "react-apexcharts";

const WeatherStationDashboard = () => {
  // Sample mock data (replace with real-time data via props or API)
  const weatherData = {
    temperature: 31.2,
    humidity: 58,
    windSpeed: 3.2,
    windDirection: "NE",
    rainfall: 1.1,
    pressure: 1012,
    uvIndex: 3,
    lux: 13000,
    lastUpdated: "Apr 5, 2025 | 2:30 PM",
  };

  const temperatureChart: {
    series: ApexAxisChartSeries;
    options: ApexOptions;
  } = {
    series: [
      {
        name: "Temperature (°C)",
        data: [29, 30, 31, 32, 31.2],
      },
    ],
    options: {
      chart: {
        type: "line" as const,
        height: 350,
        toolbar: {
          show: false,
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
      xaxis: {
        categories: ["10AM", "11AM", "12PM", "1PM", "2PM"],
      },

      colors: ["#f39c12"],
      title: {
        text: "Temperature Trend",
        align: "left",
      },
    },
  };

  return (
    <div style={{ marginTop: "20px" }}>
      <Card
        // title={"🌤️ Weather Station Dashboard"}
        bordered={false}
        style={{ borderRadius: "10px" }}
      >
        <div
          style={{
            fontFamily: "sans-serif",
            // padding: "20px",
            // maxWidth: "1000px",
            margin: "0 auto",
          }}
        >
          <h2>🌤️ Weather Station Dashboard</h2>
          <p>📍 Farm A | 🕒 {weatherData.lastUpdated}</p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
              gap: "20px",
              marginTop: "20px",
            }}
          >
            {[
              {
                label: "Temperature",
                value: `${weatherData.temperature} °C`,
                icon: "🌡️",
              },
              {
                label: "Humidity",
                value: `${weatherData.humidity}%`,
                icon: "💧",
              },
              {
                label: "Wind Speed",
                value: `${weatherData.windSpeed} m/s`,
                icon: "🌬️",
              },
              {
                label: "Wind Direction",
                value: weatherData.windDirection,
                icon: "🧭",
              },
              {
                label: "Rainfall (24h)",
                value: `${weatherData.rainfall} mm`,
                icon: "🌧️",
              },
              {
                label: "Pressure",
                value: `${weatherData.pressure} hPa`,
                icon: "📉",
              },
              { label: "UV Index", value: weatherData.uvIndex, icon: "☀️" },
              {
                label: "Light Intensity",
                value: `${weatherData.lux} Lux`,
                icon: "💡",
              },
            ].map((param) => (
              <div
                key={param.label}
                style={{
                  background: "#f5f5f5",
                  padding: "15px",
                  borderRadius: "10px",
                  boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
                }}
              >
                <h4 style={{ margin: 0 }}>
                  {param.icon} {param.label}
                </h4>
                <p style={{ fontSize: "1.5em", margin: "10px 0 0" }}>
                  {param.value}
                </p>
              </div>
            ))}
          </div>

          <div style={{ marginTop: "40px" }}>
            <ReactApexChart
              options={temperatureChart.options}
              series={temperatureChart.series}
              type="line"
              height={350}
            />
          </div>
        </div>
      </Card>
    </div>
  );
};

export default WeatherStationDashboard;

// import ReactApexChart from "react-apexcharts";
// import "@fontsource/inter";
// import { ApexOptions } from "apexcharts";

// const WeatherStationDashboard = () => {
//   // Sample mock data (replace with real-time data via props or API)
//   const weatherData = {
//     temperature: 31.2,
//     humidity: 58,
//     windSpeed: 3.2,
//     windDirection: "NE",
//     rainfall: 1.1,
//     pressure: 1012,
//     uvIndex: 3,
//     lux: 13000,
//     lastUpdated: "Apr 5, 2025 | 2:30 PM",
//   };

//   const temperatureChart: {
//     series: ApexAxisChartSeries;
//     options: ApexOptions;
//   } = {
//     series: [
//       {
//         name: "Temperature (°C)",
//         data: [29, 30, 31, 32, 31.2],
//       },
//     ],
//     options: {
//       chart: {
//         type: "line" as const,
//         height: 350,
//       },
//       xaxis: {
//         categories: ["10AM", "11AM", "12PM", "1PM", "2PM"],
//       },
//       stroke: {
//         curve: "smooth",
//       },
//       colors: ["#f39c12"],
//       title: {
//         text: "Temperature Trend",
//         align: "left",
//       },
//     },
//   };

//   return (
//     <div
//       style={{
//         fontFamily: "Inter, sans-serif",
//         padding: "20px",
//         maxWidth: "1000px",
//         margin: "0 auto",
//       }}
//     >
//       <h2>🌤️ Weather Station Dashboard</h2>
//       <p>📍 Farm A | 🕒 {weatherData.lastUpdated}</p>

//       <div
//         style={{
//           display: "grid",
//           gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
//           gap: "20px",
//           marginTop: "20px",
//         }}
//       >
//         {[
//           {
//             label: "Temperature",
//             value: `${weatherData.temperature} °C`,
//             icon: "🌡️",
//           },
//           { label: "Humidity", value: `${weatherData.humidity}%`, icon: "💧" },
//           {
//             label: "Wind Speed",
//             value: `${weatherData.windSpeed} m/s`,
//             icon: "🌬️",
//           },
//           {
//             label: "Wind Direction",
//             value: weatherData.windDirection,
//             icon: "🧭",
//           },
//           {
//             label: "Rainfall (24h)",
//             value: `${weatherData.rainfall} mm`,
//             icon: "🌧️",
//           },
//           {
//             label: "Pressure",
//             value: `${weatherData.pressure} hPa`,
//             icon: "📉",
//           },
//           { label: "UV Index", value: weatherData.uvIndex, icon: "☀️" },
//           {
//             label: "Light Intensity",
//             value: `${weatherData.lux} Lux`,
//             icon: "💡",
//           },
//         ].map((param, index) => (
//           <div
//             key={param.label}
//             style={{
//               background: "#f5f5f5",
//               padding: "15px",
//               borderRadius: "10px",
//               boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
//               textAlign: "center",
//               animation: `fadeInUp 0.5s ease ${index * 0.1}s both`,
//             }}
//           >
//             <h4 style={{ margin: 0, fontSize: "1.2em" }}>
//               {param.icon} {param.label}
//             </h4>
//             <p style={{ fontSize: "1.5em", margin: "10px 0 0" }}>
//               {param.value}
//             </p>
//           </div>
//         ))}
//       </div>

//       <div style={{ marginTop: "40px" }}>
//         <ReactApexChart
//           options={temperatureChart.options}
//           series={temperatureChart.series}
//           type="line"
//           height={350}
//         />
//       </div>

//       <style>
//         {`
//           @keyframes fadeInUp {
//             0% {
//               opacity: 0;
//               transform: translateY(20px);
//             }
//             100% {
//               opacity: 1;
//               transform: translateY(0);
//             }
//           }
//         `}
//       </style>
//     </div>
//   );
// };

// export default WeatherStationDashboard;
