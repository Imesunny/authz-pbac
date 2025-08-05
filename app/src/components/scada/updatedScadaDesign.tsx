import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { WeatherData } from "@/pages/dashboard/weatherStation";
import DashboardActions from "@/redux/dashboard/action";
import DashboardSelectors from "@/redux/dashboard/dashboardSelector";
import DeviceActions from "@/redux/device/action";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import FarmSelectors from "@/redux/farm/farmSelectors";
import IrrigationActions from "@/redux/irrigation/action";
import IrrigationSelector from "@/redux/irrigation/irrigationSelector";
import PolyhouseActions from "@/redux/polyhouse/action";
import { makeRequestingSelector } from "@/redux/requesting/requestingSelector";
import { getWindDirection } from "@/utilities/nameUtils";
import { Popover, Tooltip } from "antd";
import { useCallback, useEffect, useRef, useState } from "react";
import { FaMinus, FaPlus, FaEye, FaEyeSlash } from "react-icons/fa";
import { transformArrayToObject } from ".";
import PageLoading from "../common/loading/PageLoading";
import AnimatedPipe from "./AnimatedPipe";
import Label from "./Label";
import PowerSwitch from "./PowerSwitch";
import Rectangle from "./Rectangle";
import ShortPipe from "./ShortPipe";
import ValveControl from "./ValveControl";

const PopoverTrigger = ({ children, content, title }: any) => {
  const [visible, setVisible] = useState(false);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(false);

  // Check if device is mobile or tablet
  useEffect(() => {
    const checkDevice = () => {
      const isMobileOrTabletDevice =
        window.innerWidth <= 1024 || // Tablets and smaller devices
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
          navigator.userAgent
        ) ||
        "ontouchstart" in window ||
        navigator.maxTouchPoints > 0;

      setIsMobileOrTablet(isMobileOrTabletDevice);
    };

    checkDevice();
    window.addEventListener("resize", checkDevice);
    return () => window.removeEventListener("resize", checkDevice);
  }, []);

  const handleVisibilityChange = useCallback((visibility: boolean) => {
    setVisible(visibility);
  }, []);

  const handleClick = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      if (isMobileOrTablet) {
        e.preventDefault();
        e.stopPropagation();
        setVisible((prev) => !prev);
      }
    },
    [isMobileOrTablet]
  );

  const handleMouseEnter = useCallback(() => {
    if (!isMobileOrTablet) {
      setVisible(true);
    }
  }, [isMobileOrTablet]);

  const handleMouseLeave = useCallback(() => {
    if (!isMobileOrTablet) {
      setVisible(false);
    }
  }, [isMobileOrTablet]);

  return (
    <Popover
      content={content}
      title={title}
      trigger="click"
      open={visible}
      onOpenChange={handleVisibilityChange}
      placement="top"
      overlayStyle={{
        maxWidth: "300px",
        zIndex: 1001,
      }}
      destroyTooltipOnHide={true}
    >
      <g
        onClick={handleClick}
        onTouchEnd={handleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{ cursor: "pointer" }}
      >
        {children}
      </g>
    </Popover>
  );
};

interface GrowingArea {
  wateringType: string;
  nutrientDosing: string;
  area: number;
  rowCount: number;
  plantCountPerRow: number;
  rowSpacing: number;
  plantSpacing: number;
}

interface Zone {
  name: string;
  zoneId: string;
  systemType: string;
  area: number;
  growingArea: GrowingArea;
  createdBy: string;
  updatedBy: string;
  createdDate: string;
  updatedDate: string;
  zoneUtilisation: string;
  activeLifeCycles: number;
  controls: any;
}

interface Polyhouse {
  [key: string]: {
    zones: Zone[];
    [key: string]: any;
  };
}

function getZoneDetail(polyhouseData: Polyhouse, zoneId: string): Zone | null {
  for (const polyhouseId in polyhouseData) {
    const polyhouse = polyhouseData[polyhouseId];
    if (polyhouse.zones && Array.isArray(polyhouse.zones)) {
      const zone = polyhouse.zones.find((zone) => zone.zoneId === zoneId);
      if (zone) {
        return zone;
      }
    }
  }
  return null;
}

const deviceId = "67f2f99e854b6df4713f4179";
const roundToTwoDecimals = (num: number) => {
  return Math.round(num * 100) / 100;
};

const renderWeatherValue = (parameterId: string, data: Record<string, any>) => {
  const parameter = data[parameterId];
  if (!parameter) return null;

  const value =
    typeof +parameter.currentValue === "number"
      ? roundToTwoDecimals(parameter.currentValue)
      : parameter.currentValue;

  return (
    <>
      {value} {parameter.unit}
    </>
  );
};
const selectLoading = makeRequestingSelector();

const UpdatedScadaDesign = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const dispatch = useAppDispatch();
  const [viewBox, setViewBox] = useState({
    width: 1000,
    height: 1200,
    x: 755,
    y: -15,
  });
  const [sensorData, setSensorData] = useState<
    Record<string, Record<string, any>>
  >({});

  const [zoomLevel, setZoomLevel] = useState(1.5);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [lastTouchDistance, setLastTouchDistance] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [showWeatherStation, setShowWeatherStation] = useState(true);

  const [gpios, setGpios] = useState({
    gpio6: { isActive: false, label: "SV2", controlId: "", id: "gpio6" },
    gpio7: { isActive: false, label: "SV1", controlId: "", id: "gpi07" },
    gpio8: { isActive: false, label: "SV3", controlId: "", id: "gpio8" },
    gpio9: { isActive: false, label: "SV4", controlId: "", id: "gpio9" },
    gpio10: { isActive: false, label: "SV5", controlId: "", id: "gpio10" },
    gpio11: { isActive: false, label: "SV6", controlId: "", id: "gpio11" },
    gpio12: { isActive: false, label: "SV7", controlId: "", id: "gpio12" },
    gpio23: {
      isActive: false,
      label: "Motor Pump",
      controlId: "",
      id: "gpio23",
    },
  });
  const [weatherData, setWeatherData] = useState<any>({});

  const deviceConfig = useAppSelector(DeviceSelectors.SelectDeviceConfig);
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const sensors = useAppSelector(IrrigationSelector.SelectSensors);
  const devicesWithSensors = useAppSelector(
    IrrigationSelector.SelectDevicesWithSensors
  );
  const polyhouses = useAppSelector(IrrigationSelector.SelectPolyhouses);
  const irrigationPrediction = useAppSelector(
    IrrigationSelector.SelectIrrigationPrediction
  );

  const isDeviceOnline =
    devicesWithSensors?.["67f2f99e854b6df4713f4179"]?.networkDevice?.status ===
    "ONLINE";

  const loading = useAppSelector((state) =>
    selectLoading(state, [
      DashboardActions.REQUEST_WEATHER_STATION_DATA,
      IrrigationActions.REQUEST_POLYHOUSES,
      IrrigationActions.REQUEST_SENSORS,
      IrrigationActions.REQUEST_DEVICES_WITH_SENSORS,
    ])
  );

  const weatherStation: WeatherData[] = useAppSelector(
    DashboardSelectors.SelectWeatherStation
  );

  const handleOpenCloseValve = (gpio: string) => {
    // setGpios((prev) => ({
    //   ...prev,
    //   [gpio]: {
    //     ...prev[gpio as keyof typeof prev],
    //     isActive: !prev[gpio as keyof typeof prev].isActive,
    //   },
    // }));
    const gpioData = gpios[gpio as keyof typeof gpios];

    dispatch(
      PolyhouseActions.updateControl(
        {
          control: {
            active: !gpios[gpio as keyof typeof gpios].isActive,
            gpio: gpio,
            deviceId,
          },
        },
        gpioData.controlId,
        (result: any) => {
          setGpios((prev) => ({
            ...prev,
            [gpio]: {
              ...prev[gpio as keyof typeof prev],
              isActive: result.active,
            },
          }));
        }
      )
    );
  };

  useEffect(() => {
    dispatch(DeviceActions.requestDeviceConfig(deviceId));
  }, []);

  // Detect mobile device and set initial weather station visibility
  useEffect(() => {
    const checkIsMobile = () => {
      const isMobileDevice =
        window.innerWidth <= 768 ||
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
          navigator.userAgent
        ) ||
        "ontouchstart" in window ||
        navigator.maxTouchPoints > 0;

      setIsMobile(isMobileDevice);
      setShowWeatherStation(!isMobileDevice); // Hide on mobile, show on desktop
    };

    checkIsMobile();
    window.addEventListener("resize", checkIsMobile);

    return () => window.removeEventListener("resize", checkIsMobile);
  }, []);

  useEffect(() => {
    const updateViewBox = () => {
      if (svgRef.current) {
        const bbox = svgRef.current.getBBox();
        setViewBox({
          width: Math.max(bbox.width + 100, 2300),
          height: Math.max(bbox.height + 100, 1880),
          // width: 2300 / 3, // Adjusted for initial zoom level
          // height: 1880 / 3,
          x: 0,
          y: 0,
        });
      }
    };
    // updateViewBox();
    window.addEventListener("resize", updateViewBox);
    return () => window.removeEventListener("resize", updateViewBox);
  }, []);

  useEffect(() => {
    if (deviceConfig?.gpios) {
      Object.keys(deviceConfig?.gpios).map((key) => {
        if (gpios[key as keyof typeof gpios]) {
          setGpios((prev) => ({
            ...prev,
            [key]: {
              ...prev[key as keyof typeof prev],
              isActive: deviceConfig?.gpios[key]?.control?.active,
              controlId: deviceConfig?.gpios[key]?.control?.controlId,
              label: deviceConfig?.gpios[key]?.control?.label
                ? deviceConfig?.gpios[key]?.control?.label
                : prev[key as keyof typeof prev].label,
            },
          }));
        }
      });
    }
  }, [deviceConfig]);

  useEffect(() => {
    if (
      weatherStation &&
      Array.isArray(weatherStation) &&
      weatherStation.length > 0
    ) {
      const weather = weatherStation.find(
        (item: any) => item.sensorComponent === "WEATHER_STATION"
      );

      if (weather) {
        const parametersObject = transformArrayToObject(weather?.parameters);
        setWeatherData(parametersObject);
      }
    }
  }, [weatherStation]);

  useEffect(() => {
    if (selectedFarmId) {
      dispatch(DashboardActions.requestWeatherStation(selectedFarmId));
      dispatch(IrrigationActions.requestIrrigation(selectedFarmId));
    }
  }, [selectedFarmId]);

  useEffect(() => {
    if (sensors) {
      const formatedSensors: any = {};

      // Handle sensors as an object
      Object.keys(sensors).forEach((sensorId: any) => {
        // Initialize zone if it doesn't exist
        if (!formatedSensors[sensorId]) {
          formatedSensors[sensorId] = {};
        }

        sensors[sensorId].forEach((sensor: any) => {
          // Process sensor parameters
          if (sensor.parameters) {
            const parametersObject = transformArrayToObject(sensor.parameters);
            formatedSensors[sensorId] = {
              ...formatedSensors[sensorId],
              ...parametersObject,
            };
          }
        });
      });

      setSensorData(formatedSensors);
    }
  }, [sensors]);

  useEffect(() => {
    dispatch(DeviceActions.setDevice({ id: deviceId }));
  }, []);

  useEffect(() => {
    dispatch(
      IrrigationActions.requestSensors([
        "zn8287e80a",
        "zn6b313f8c",
        "zn9abf5b1b",
        "znd62480cf",
      ])
    );
    dispatch(
      IrrigationActions.requestDevicesWithSensors([
        "67ff4a55dd1c8b4ff0239110",
        "67f8b39b854b6df4713f4189",
        "67ff4b05dd1c8b4ff0239111",
        "67f8b352854b6df4713f4188",
        "67f2f99e854b6df4713f4179",
      ])
    );
  }, []);

  useEffect(() => {
    if (selectedFarmId) {
      dispatch(IrrigationActions.requestPolyhouses());
    }
  }, [selectedFarmId]);

  const handleZoom = (factor: number) => {
    const newZoomLevel = Math.min(Math.max(zoomLevel * factor, 0.5), 3);
    const centerX = viewBox.x + viewBox.width / 2;
    const centerY = viewBox.y + viewBox.height / 2;

    const newWidth = 2300 / newZoomLevel;
    const newHeight = 1880 / newZoomLevel;

    setViewBox({
      width: newWidth,
      height: newHeight,
      x: centerX - newWidth / 2,
      y: centerY - newHeight / 2,
    });
    setZoomLevel(newZoomLevel);
  };

  const handleWheel = (event: WheelEvent) => {
    event.preventDefault();
    const factor = event.deltaY > 0 ? 1.1 : 0.9;
    handleZoom(factor);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;

    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;

    setViewBox((prev) => ({
      ...prev,
      x: prev.x - dx / zoomLevel,
      y: prev.y - dy / zoomLevel,
    }));

    setDragStart({ x: e.clientX, y: e.clientY });
  };

  // Helper function to calculate distance between two touches
  const getTouchDistance = (touch1: React.Touch, touch2: React.Touch) => {
    const dx = touch1.clientX - touch2.clientX;
    const dy = touch1.clientY - touch2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  // Touch event handlers for mobile support
  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();

    if (e.touches.length === 1) {
      // Single touch - start dragging
      const touch = e.touches[0];
      setIsDragging(true);
      setDragStart({ x: touch.clientX, y: touch.clientY });
    } else if (e.touches.length === 2) {
      // Two touches - start pinch zoom
      setIsDragging(false);
      const distance = getTouchDistance(e.touches[0], e.touches[1]);
      setLastTouchDistance(distance);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    e.preventDefault();

    if (e.touches.length === 1 && isDragging) {
      // Single touch - handle dragging
      const touch = e.touches[0];
      const dx = (touch.clientX - dragStart.x) * 2.5;
      const dy = (touch.clientY - dragStart.y) * 2.5;

      setViewBox((prev) => ({
        ...prev,
        x: prev.x - dx / zoomLevel,
        y: prev.y - dy / zoomLevel,
      }));

      setDragStart({ x: touch.clientX, y: touch.clientY });
    } else if (e.touches.length === 2) {
      // Two touches - handle pinch zoom
      const distance = getTouchDistance(e.touches[0], e.touches[1]);

      if (lastTouchDistance > 0) {
        const scale = distance / lastTouchDistance;
        const newZoomLevel = Math.max(0.5, Math.min(5, zoomLevel * scale));
        setZoomLevel(newZoomLevel);
      }

      setLastTouchDistance(distance);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setLastTouchDistance(0);
  };

  const handlePan = useCallback(
    (dx: number, dy: number) => {
      setViewBox((prev) => ({
        ...prev,
        x: prev.x + (dx * 50) / zoomLevel,
        y: prev.y + (dy * 50) / zoomLevel,
      }));
    },
    [zoomLevel]
  );

  const handleMouseUp = () => {
    setIsDragging(false);
  };
  useEffect(() => {
    const svg = svgRef.current;
    if (svg) {
      svg.addEventListener("wheel", handleWheel, { passive: false });
      return () => svg.removeEventListener("wheel", handleWheel);
    }
  }, [zoomLevel]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      )
        return;

      const panStep = 30; // how many pixels to move per key press (scaled by zoom level)

      switch (e.key) {
        case "+":
        case "=":
          handleZoom(1.1); // zoom in
          break;
        case "-":
        case "_":
          handleZoom(0.9); // zoom out
          break;
        case "ArrowLeft":
          handlePan(-panStep, 0);
          break;
        case "ArrowRight":
          handlePan(panStep, 0);
          break;
        case "ArrowUp":
          handlePan(0, -panStep);
          break;
        case "ArrowDown":
          handlePan(0, panStep);
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleZoom, handlePan]);

  if (loading) {
    return <PageLoading style={{ height: "60vh" }} />;
  }

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        borderRadius: "10px",
        overflow: "hidden",
        position: "relative",
        display: "flex",
        justifyContent: "flex-start",
        touchAction: "none", // Prevents default touch behaviors on the container
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 20,
          right: 20,
          zIndex: 1000,
          display: "flex",
          flexDirection: "column",
          gap: "10px",
        }}
      >
        <button
          onClick={() => handleZoom(1.1)}
          style={{
            backgroundColor: "#fff",
            border: "1px solid #ccc",
            borderRadius: "4px",
            cursor: "pointer",
            height: "40px",
            width: "40px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <FaPlus />
        </button>
        <button
          onClick={() => handleZoom(0.9)}
          style={{
            backgroundColor: "#fff",
            border: "1px solid #ccc",
            borderRadius: "4px",
            cursor: "pointer",
            height: "40px",
            width: "40px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <FaMinus />
        </button>
        {isMobile && (
          <Tooltip
            title={
              showWeatherStation
                ? "Hide Weather Station"
                : "Show Weather Station"
            }
          >
            <button
              onClick={() => setShowWeatherStation(!showWeatherStation)}
              style={{
                backgroundColor: "#fff",
                border: "1px solid #ccc",
                borderRadius: "4px",
                cursor: "pointer",
                height: "40px",
                width: "40px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#333",
                boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
              }}
            >
              {!showWeatherStation ? (
                <FaEyeSlash fontSize={20} />
              ) : (
                <FaEye fontSize={20} />
              )}
            </button>
          </Tooltip>
        )}
      </div>

      <div
        style={{
          padding: "20px",
          width: "100%",
          height: "100%",
          position: "relative",
          overflow: "auto",
          scrollBehavior: "smooth",
          WebkitOverflowScrolling: "touch",
        }}
      >
        {(showWeatherStation || !isMobile) && (
          <div
            style={{
              position: "absolute",
              top: "18px",
              left: "18px",
              height: "350px",
              transition: isMobile
                ? "opacity 0.3s ease-in-out, transform 0.3s ease-in-out"
                : "none",
              opacity: isMobile ? (showWeatherStation ? 1 : 0) : 1,
              transform: isMobile
                ? showWeatherStation
                  ? "translateX(0)"
                  : "translateX(-20px)"
                : "translateX(0)",
            }}
          >
            <svg style={{ height: "100%", width: "100%" }}>
              <Rectangle
                x={10}
                y={10}
                width={170}
                height={270}
                fill="#1E88E5"
              />
              <Label
                x={65}
                y={10}
                label="Weather Station"
                width="auto"
                fontSize={14}
                textY={30}
                height={30}
                borderRadius={4}
                maxWidth={700}
                centerX={false}
              />

              <g transform="translate(0, 0)">
                <Tooltip title="Temperature" placement="bottom">
                  <g transform="translate(9, 60)">
                    {/* Temperature Sensor */}
                    <rect
                      x="17"
                      y="5"
                      width="8"
                      height="20"
                      fill="#ddd"
                      rx="4"
                    />
                    <rect
                      x="19"
                      y="15"
                      width="4"
                      height="8"
                      fill="#f44336"
                      rx="2"
                    />

                    {/* Temperature Label */}
                    <text
                      x="60"
                      y="20"
                      fontSize="12"
                      fontWeight="bold"
                      fill="#ffff"
                      textAnchor="middle"
                    >
                      {renderWeatherValue("PMTEMP1A2B3C", weatherData)}
                    </text>
                  </g>
                </Tooltip>
                <Tooltip title="Air Humidity" placement="bottom">
                  <g transform="translate(32, 105)">
                    <path
                      d="M0,-10 C0,-10 8,0 8,5 C8,11 4,15 0,15 C-4,15 -8,11 -8,5 C-8,0 0,-10 0,-10"
                      fill="#4FC3F7"
                      opacity="0.8"
                    >
                      <animate
                        attributeName="opacity"
                        values="0.8;1;0.8"
                        dur="2s"
                        repeatCount="indefinite"
                      />
                    </path>

                    <path
                      d="M-4,7 Q-2,5 0,7 T4,7"
                      fill="none"
                      stroke="#fff"
                      strokeWidth="1"
                    >
                      <animate
                        attributeName="d"
                        values="M-4,7 Q-2,5 0,7 T4,7;M-4,7 Q-2,9 0,7 T4,7;M-4,7 Q-2,5 0,7 T4,7"
                        dur="2s"
                        repeatCount="indefinite"
                      />
                    </path>

                    <text
                      x="42"
                      y="5"
                      fontSize="12"
                      fontWeight="bold"
                      fill="#fff"
                      textAnchor="middle"
                    >
                      {renderWeatherValue("PMHUMI4D5E6F", weatherData)}
                    </text>
                  </g>
                </Tooltip>
                <Tooltip title="Wind Speed" placement="bottom">
                  <g transform="translate(32, 145)">
                    <circle
                      cx="0"
                      cy="0"
                      r="10"
                      fill="none"
                      stroke="#fff"
                      strokeWidth="1"
                      opacity="0.3"
                    />

                    <g>
                      <path
                        d="M0,0 C2,-6 5,-8 0,-9 C-2,-8 -2,-6 0,0"
                        fill="#fff"
                        opacity="0.9"
                      >
                        <animateTransform
                          attributeName="transform"
                          type="rotate"
                          from="0 0 0"
                          to="360 0 0"
                          dur="1.5s"
                          repeatCount="indefinite"
                        />
                      </path>
                      <path
                        d="M0,0 C2,-6 5,-8 0,-9 C-2,-8 -2,-6 0,0"
                        fill="#fff"
                        opacity="0.9"
                        transform="rotate(120 0 0)"
                      >
                        <animateTransform
                          attributeName="transform"
                          type="rotate"
                          from="120 0 0"
                          to="480 0 0"
                          dur="1.5s"
                          repeatCount="indefinite"
                        />
                      </path>
                      <path
                        d="M0,0 C2,-6 5,-8 0,-9 C-2,-8 -2,-6 0,0"
                        fill="#fff"
                        opacity="0.9"
                        transform="rotate(240 0 0)"
                      >
                        <animateTransform
                          attributeName="transform"
                          type="rotate"
                          from="240 0 0"
                          to="600 0 0"
                          dur="1.5s"
                          repeatCount="indefinite"
                        />
                      </path>
                    </g>

                    <circle cx="0" cy="0" r="1.5" fill="#fff" />

                    <text
                      x="50"
                      y="5"
                      fontSize="12"
                      fontWeight="bold"
                      fill="#ffff"
                      textAnchor="middle"
                    >
                      {renderWeatherValue("PMWSPD7G8H9I", weatherData)}
                    </text>
                  </g>
                </Tooltip>

                <Tooltip title="Wind Direction" placement="bottom">
                  <g transform="translate(32, 182)">
                    <circle
                      cx="0"
                      cy="0"
                      r="10"
                      fill="none"
                      stroke="#fff"
                      strokeWidth="1"
                    />

                    <text
                      x="0"
                      y="-7"
                      fontSize="6"
                      fill="#fff"
                      textAnchor="middle"
                    >
                      N
                    </text>
                    <text
                      x="7"
                      y="0"
                      fontSize="6"
                      fill="#fff"
                      textAnchor="start"
                    >
                      E
                    </text>
                    <text
                      x="0"
                      y="8"
                      fontSize="6"
                      fill="#fff"
                      textAnchor="middle"
                    >
                      S
                    </text>
                    <text
                      x="-7"
                      y="0"
                      fontSize="6"
                      fill="#fff"
                      textAnchor="end"
                    >
                      W
                    </text>

                    <path
                      d="M0,-6 L2,-2 L0,6 L-2,-2 Z"
                      fill="#fff"
                      transform="rotate(45)"
                    >
                      <animateTransform
                        attributeName="transform"
                        type="rotate"
                        from="0"
                        to="360"
                        dur="10s"
                        repeatCount="indefinite"
                      />
                    </path>

                    <text
                      x="54"
                      y="5"
                      fontSize="12"
                      fontWeight="bold"
                      fill="#fff"
                      textAnchor="middle"
                    >
                      {renderWeatherValue("PMWDIR1J2K3L", weatherData)}
                      {getWindDirection(
                        weatherData?.PMWDIR1J2K3L?.currentValue
                      )}
                    </text>
                  </g>
                </Tooltip>
                {/* <Tooltip title="Rainfall Intensity" placement="bottom">
              <g transform="translate(32, 220)">
                <path d="M-5,-10 Q-5,-12 -4,-13 T-3,-10 T-5,-10" fill="#fff">
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    values="0,-10; 0,20"
                    dur="1s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="1;0"
                    dur="1s"
                    repeatCount="indefinite"
                  />
                </path>

                <path d="M0,-8 Q0,-10 1,-11 T2,-8 T0,-8" fill="#fff">
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    values="0,-10; 0,20"
                    dur="1s"
                    begin="0.3s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="1;0"
                    dur="1s"
                    begin="0.3s"
                    repeatCount="indefinite"
                  />
                </path>

                <path d="M5,-12 Q5,-14 6,-15 T7,-12 T5,-12" fill="#fff">
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    values="0,-10; 0,20"
                    dur="1s"
                    begin="0.6s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="1;0"
                    dur="1s"
                    begin="0.6s"
                    repeatCount="indefinite"
                  />
                </path>

                <text
                  x="35"
                  y="5"
                  fontSize="12"
                  fontWeight="bold"
                  fill="#fff"
                  textAnchor="middle"
                >
                  {renderWeatherValue("PMRAIN4M5N6O", weatherData)}
                </text>
              </g>
            </Tooltip> */}
                <Tooltip title="Light Intensity" placement="bottom">
                  <g transform="translate(32, 217)">
                    <circle cx="0" cy="0" r="8" fill="#FFD700" />
                    <g>
                      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
                        <line
                          x1="0"
                          y1="0"
                          x2="12"
                          y2="0"
                          stroke="#FFD700"
                          strokeWidth="2"
                          transform={`rotate(${angle})`}
                        >
                          <animate
                            attributeName="opacity"
                            values="0.3;1;0.3"
                            dur="3s"
                            repeatCount="indefinite"
                          />
                        </line>
                      ))}
                    </g>
                    <text
                      x="50"
                      y="5"
                      fontSize="12"
                      fontWeight="bold"
                      fill="#fff"
                      textAnchor="middle"
                    >
                      {renderWeatherValue("PMLITE7P8Q9R", weatherData)}
                    </text>
                  </g>
                </Tooltip>

                {/* <Tooltip title="UV Index" placement="bottom">
              <g transform="translate(32, 290)">
                <rect
                  x="-12"
                  y="-6"
                  width="24"
                  height="12"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="1"
                />
                <rect x="-10" y="-4" width="20" height="8" fill="#FF4500">
                  <animate
                    attributeName="fill"
                    values="#FF4500;#FF8C00;#FF4500"
                    dur="3s"
                    repeatCount="indefinite"
                  />
                </rect>
                <text
                  x="35"
                  y="5"
                  fontSize="12"
                  fontWeight="bold"
                  fill="#fff"
                  textAnchor="middle"
                >
                  UV 8
                </text>
              </g>
            </Tooltip> */}

                <Popover
                  title="Weather Station"
                  content={
                    <div>
                      <p>
                        Rainfall Intensity:{" "}
                        <strong>
                          {renderWeatherValue("PMRAIN4M5N6O", weatherData)}
                        </strong>
                      </p>
                      <p>
                        UV Index:{" "}
                        <strong>
                          {renderWeatherValue("PMUVIN1S2T3U", weatherData)}
                        </strong>
                      </p>
                      <p>
                        Pressure:{" "}
                        <strong>
                          {renderWeatherValue("PMPRES4V5W6X", weatherData)}
                        </strong>
                      </p>
                      <p>
                        Peak Wind Gust:{" "}
                        <strong>
                          {renderWeatherValue("PMGUST1B2C3D", weatherData)}
                        </strong>
                      </p>
                      <p>
                        Cumulative Rainfall:{" "}
                        <strong>
                          {renderWeatherValue("PMCRAI4E5F6G", weatherData)}
                        </strong>
                      </p>
                      <p>
                        Battery Level:{" "}
                        <strong>
                          {renderWeatherValue("PMBATT7Y8Z9A", weatherData)}
                        </strong>
                      </p>
                    </div>
                  }
                >
                  <g transform="translate(32, 250)">
                    <rect
                      x="-15"
                      y="-10"
                      width="80"
                      height="25"
                      rx="4"
                      fill="#8D6E63"
                      opacity="0.8"
                    >
                      <animate
                        attributeName="opacity"
                        values="0.8;1;0.8"
                        dur="2s"
                        repeatCount="indefinite"
                      />
                    </rect>
                    <text
                      x="25"
                      y="5"
                      fontSize="12"
                      fontWeight="bold"
                      fill="#fff"
                      textAnchor="middle"
                    >
                      Weather +5
                    </text>
                  </g>
                </Popover>

                {/* <Tooltip title="Pressure" placement="bottom">
              <g transform="translate(32, 320)">
                <circle
                  cx="0"
                  cy="0"
                  r="10"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="1"
                />

                {[-45, -22.5, 0, 22.5, 45].map((angle) => (
                  <line
                    x1="0"
                    y1="-7"
                    x2="0"
                    y2="-9"
                    stroke="#fff"
                    strokeWidth="1"
                    transform={`rotate(${angle})`}
                  />
                ))}

                <path
                  d="M0,2 L0,-7"
                  stroke="#FF4444"
                  strokeWidth="1.5"
                  transform="rotate(-20)"
                >
                  <animateTransform
                    attributeName="transform"
                    type="rotate"
                    values="-20;20;-20"
                    dur="4s"
                    repeatCount="indefinite"
                  />
                </path>

                <circle cx="0" cy="0" r="1.5" fill="#fff" />

                <text
                  x="30"
                  y="5"
                  fontSize="12"
                  fontWeight="bold"
                  fill="#fff"
                  textAnchor="middle"
                >
                  1013
                </text>
              </g>
            </Tooltip>

            <Tooltip title="Cumulative Rainfall" placement="bottom">
              <g transform="translate(32, 350)">
                <path d="M-5,-10 Q-5,-12 -4,-13 T-3,-10 T-5,-10" fill="#fff">
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    values="0,-10; 0,20"
                    dur="1s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="1;0"
                    dur="1s"
                    repeatCount="indefinite"
                  />
                </path>

                <path d="M0,-8 Q0,-10 1,-11 T2,-8 T0,-8" fill="#fff">
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    values="0,-10; 0,20"
                    dur="1s"
                    begin="0.3s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="1;0"
                    dur="1s"
                    begin="0.3s"
                    repeatCount="indefinite"
                  />
                </path>

                <path d="M5,-12 Q5,-14 6,-15 T7,-12 T5,-12" fill="#fff">
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    values="0,-10; 0,20"
                    dur="1s"
                    begin="0.6s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="1;0"
                    dur="1s"
                    begin="0.6s"
                    repeatCount="indefinite"
                  />
                </path>

                <text
                  x="35"
                  y="5"
                  fontSize="12"
                  fontWeight="bold"
                  fill="#fff"
                  textAnchor="middle"
                >
                  {renderWeatherValue("PMCRAI4E5F6G", weatherData)}
                </text>
              </g>
            </Tooltip>

            <Tooltip title="Peak Wind Gust" placement="bottom">
              <g transform="translate(32, 380)">
                <circle
                  cx="0"
                  cy="0"
                  r="10"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="1"
                  opacity="0.3"
                />

                <g>
                  <path
                    d="M0,0 C2,-6 5,-8 0,-9 C-2,-8 -2,-6 0,0"
                    fill="#fff"
                    opacity="0.9"
                  >
                    <animateTransform
                      attributeName="transform"
                      type="rotate"
                      from="0 0 0"
                      to="360 0 0"
                      dur="1.5s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <path
                    d="M0,0 C2,-6 5,-8 0,-9 C-2,-8 -2,-6 0,0"
                    fill="#fff"
                    opacity="0.9"
                    transform="rotate(120 0 0)"
                  >
                    <animateTransform
                      attributeName="transform"
                      type="rotate"
                      from="120 0 0"
                      to="480 0 0"
                      dur="1.5s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <path
                    d="M0,0 C2,-6 5,-8 0,-9 C-2,-8 -2,-6 0,0"
                    fill="#fff"
                    opacity="0.9"
                    transform="rotate(240 0 0)"
                  >
                    <animateTransform
                      attributeName="transform"
                      type="rotate"
                      from="240 0 0"
                      to="600 0 0"
                      dur="1.5s"
                      repeatCount="indefinite"
                    />
                  </path>
                </g>

                <circle cx="0" cy="0" r="1.5" fill="#fff" />

                <text
                  x="50"
                  y="5"
                  fontSize="12"
                  fontWeight="bold"
                  fill="#ffff"
                  textAnchor="middle"
                >
                  {renderWeatherValue("PMGUST1B2C3D", weatherData)}
                </text>
              </g>
            </Tooltip> */}

                {/* <Popover
              title="Camera 1"
              content={
                <VideoJS
                  options={{
                    autoplay: true,
                    controls: true,
                    loop: true,
                    responsive: true,
                    fluid: false, // Set fluid to false when using fixed height
                    sources: [{ src: "/videos/sample.mp4", type: "video/mp4" }],
                  }}
                  height={300} // You can pass number or string like '300px'
                  onReady={() => {}}
                />
              }
            >
              <g transform="translate(590, 17)">
               Camera Body
                <rect
                  x="-12"
                  y="-10"
                  width="24"
                  height="18"
                  rx="2"
                  fill="#607D8B"
                  opacity="0.9"
                >
                  <animate
                    attributeName="opacity"
                    values="0.9;1;0.9"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                </rect>

                <circle
                  cx="0"
                  cy="-1"
                  r="6"
                  fill="#455A64"
                  stroke="#78909C"
                  strokeWidth="1"
                />
                <circle cx="0" cy="-1" r="4" fill="#263238" />

                <rect x="6" y="-8" width="3" height="3" rx="1" fill="#FFD54F">
                  <animate
                    attributeName="fill"
                    values="#FFD54F;#FFF176;#FFD54F"
                    dur="1s"
                    repeatCount="indefinite"
                  />
                </rect>
              </g>
            </Popover>  */}
              </g>

              <Rectangle
                x={10}
                y={285}
                width={170}
                height={70}
                fill="#1E88E5"
              />
              <Rectangle
                x={15}
                y={292}
                width={15}
                height={15}
                fill={isDeviceOnline ? "green" : "red"}
                className={`status-dot status-${true ? "green" : "red"}-dot`}
                radius={10}
                opacity={0.1}
                strokeWidth={0}
              />
              <Label
                x={85}
                y={280}
                width="auto"
                fontSize={10}
                label={isDeviceOnline ? "Device online" : "Device Offline"}
                textY={23}
                height={20}
                borderRadius={4}
                maxWidth={400}
                centerX={false}
              />
              <Rectangle
                x={15}
                y={322}
                width={15}
                height={15}
                fill={isDeviceOnline ? "green" : "red"}
                className={`status-dot status-${
                  isDeviceOnline ? "green" : "red"
                }-dot`}
                radius={10}
                opacity={0.1}
                strokeWidth={0}
              />
              <Label
                x={85}
                y={310}
                width="auto"
                fontSize={10}
                label={
                  isDeviceOnline
                    ? "Internet connected"
                    : "No Internet Connection"
                }
                textY={23}
                height={20}
                borderRadius={4}
                maxWidth={400}
                centerX={false}
              />
            </svg>
          </div>
        )}

        <svg
          ref={svgRef}
          viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`}
          style={{
            width: "100%",
            height: "100%",
            display: "block",
            border: "1px solid #ccc",
            borderRadius: "10px",
            backgroundColor: "rgba(0,0,0,0.05)",
            cursor: isDragging ? "grabbing" : "grab",
            backgroundImage: `url("/scada/farm.png")`,
            userSelect: "none", // Prevents text selection
            WebkitUserSelect: "none", // Safari support
            MozUserSelect: "none", // Firefox support
            msUserSelect: "none", // IE support
            touchAction: "pan-x pan-y",
            overscrollBehavior: "contain",
          }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
        >
          {/* ******* 1.5 Acre R&D Farm ******* */}

          {/* Main container rectangle */}
          <Rectangle x={400} y={105} width={670} height={290} fill="#E8F5E9" />

          {/* Labels on top */}
          <Label
            x={445}
            y={15}
            width="auto"
            fontSize={18}
            label={`${polyhouses?.["pld913ee77"]?.name ?? ""} `}
            textY={35}
            height={40}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
          />

          <PopoverTrigger
            title={"Irrigation Requirement"}
            // open={true}

            content={
              <div>
                {irrigationPrediction &&
                irrigationPrediction?.irrigationResponse?.["pld913ee77"]
                  .irrigationRequirement ? (
                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <p>Irrigation: </p>
                      <strong>
                        {irrigationPrediction?.irrigationResponse?.[
                          "pld913ee77"
                        ].irrigationRequirement?.gir_acre_liters
                          ? `${Math.round(
                              parseFloat(
                                irrigationPrediction?.irrigationResponse?.[
                                  "pld913ee77"
                                ].irrigationRequirement?.gir_acre_liters
                              ) * 1.5
                            )} Liters/day`
                          : "-"}
                      </strong>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <p>Yesterday's rainfall: </p>
                      <strong>
                        {`${Math.round(
                          parseFloat(
                            irrigationPrediction?.irrigationResponse?.[
                              "pld913ee77"
                            ].weather?.rainfallLitersPerAcre
                          ) * 1.5
                        )} Liters`}
                      </strong>
                    </div>
                  </div>
                ) : (
                  <>
                    <p style={{ color: "gray" }}>No data available</p>
                  </>
                )}
              </div>
            }
          >
            <g transform="translate(700, 30)">
              <rect
                x="-15"
                y="-10"
                width="190"
                height="40"
                rx="4"
                fill="#E8F5E9"
                opacity="0.8"
                cursor="pointer"
              >
                <animate
                  attributeName="opacity"
                  values="0.8;1;0.8"
                  dur="2s"
                  repeatCount="indefinite"
                />
              </rect>

              <text
                x="100"
                y="15"
                fontSize="14"
                fontWeight="bold"
                fill="#000000"
                textAnchor="middle"
                cursor="pointer"
              >
                Irrigation Prediction
              </text>
            </g>
          </PopoverTrigger>

          <image
            href="/scada/irrigation-system.png"
            x="695"
            y="25"
            width="30"
            height="30"
          />

          {/* zone 1 pipe */}
          <Rectangle x={405} y={110} width={325} height={280} fill="#66BB6A" />
          <AnimatedPipe
            x={460}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio11.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={495}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio11.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={530}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio11.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={565}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio11.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={600}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio11.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={635}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio11.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={670}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio11.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={705}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio11.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={740}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio11.isActive}
            rotation={90}
            direction="left"
          />

          <ValveControl
            x={620}
            y={395}
            width={85}
            height={70}
            rotation={90}
            isOpen={gpios.gpio11.isActive}
            onClick={() => handleOpenCloseValve("gpio11")}
            gpio="gpio11"
            controlId={gpios.gpio11.controlId}
          />

          <Label
            x={650}
            y={395}
            label={`${gpios.gpio11.label}  `}
            width="auto"
            fontSize={14}
            textY={30}
            height={30}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
            fill="#1E88E5"
            textColor="#FFFFFF"
          />

          <image
            href="/scada/left-top-elbow-pipe.svg"
            x="535"
            y="465"
            width={85}
            height={70}
          />
          <AnimatedPipe
            x={262}
            y={415}
            width={280}
            height={170}
            isFlowing={gpios.gpio23.isActive}
            direction="right"
          />

          <image
            href="/scada/bottom-right-elbow-pipe.svg"
            x="130"
            y="466"
            width="195"
            height={68}
          />

          <image
            href="/scada/right-tee-pipe.svg"
            x="189"
            y="533"
            width="77"
            height="67"
          />

          {sensorData["zn8287e80a"] && (
            <g style={{ cursor: "pointer" }}>
              {/* EC Indicator */}

              <Tooltip title="EC">
                <g transform="translate(425, 130)">
                  {/* EC Droplet */}
                  <path
                    d="M0,-12 C0,-12 10,0 10,6 C10,13 5,18 0,18 C-5,18 -10,13 -10,6 C-10,0 0,-12 0,-12"
                    fill="#1E88E5"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  {/* EC Text */}
                  <text
                    x="0"
                    y="2"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    EC
                  </text>
                  {/* Animated waves */}
                  <path
                    d="M-5,8 Q-2.5,6 0,8 T5,8"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-5,8 Q-2.5,6 0,8 T5,8;M-5,8 Q-2.5,10 0,8 T5,8;M-5,8 Q-2.5,6 0,8 T5,8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <text
                    x="45"
                    y="8"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn8287e80a"]?.PMELE1A2B3A?.currentValue ?? 0}{" "}
                    dS/m
                  </text>
                </g>
              </Tooltip>

              <Tooltip title="PH">
                <g transform="translate(550, 130)">
                  <path
                    d="M0,-12 C0,-12 10,0 10,6 C10,13 5,18 0,18 C-5,18 -10,13 -10,6 C-10,0 0,-12 0,-12"
                    fill="#7E57C2"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <text
                    x="0"
                    y="2"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    pH
                  </text>
                  <path
                    d="M-5,8 Q-2.5,6 0,8 T5,8"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-5,8 Q-2.5,6 0,8 T5,8;M-5,8 Q-2.5,10 0,8 T5,8;M-5,8 Q-2.5,6 0,8 T5,8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <text
                    x="25"
                    y="5"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn8287e80a"]?.PMPH1A2B3C1?.currentValue ?? 0}
                  </text>
                </g>
              </Tooltip>

              <PopoverTrigger
                title="Soil Sensors"
                content={
                  <div>
                    <p>
                      Nitrogen:{" "}
                      {renderWeatherValue(
                        "PMNITROGEN1",
                        sensorData["zn8287e80a"]
                      )}
                    </p>
                    <p>
                      Phosphorous:{" "}
                      {renderWeatherValue(
                        "PMPHOSPHOROUS",
                        sensorData["zn8287e80a"]
                      )}
                    </p>
                    <p>
                      Potassium:{" "}
                      {renderWeatherValue(
                        "PMPOTASSIUM",
                        sensorData["zn8287e80a"]
                      )}
                    </p>
                    <p>
                      Soil Moisture:{" "}
                      {renderWeatherValue(
                        "PMSOILHUMID",
                        sensorData["zn8287e80a"]
                      )}
                    </p>
                    <p>
                      Soil Temperature:{" "}
                      {renderWeatherValue(
                        "PMSOILTEMP",
                        sensorData["zn8287e80a"]
                      )}
                    </p>
                  </div>
                }
              >
                <g transform="translate(650, 130)">
                  <rect
                    x="-15"
                    y="-10"
                    width="82"
                    height="22"
                    rx="10"
                    fill="#8D6E63"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </rect>
                  <text
                    x="26"
                    y="4"
                    fontSize="10"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    Soil Sensor +3
                  </text>
                </g>
              </PopoverTrigger>

              {/* Humidity Indicator */}
              <Tooltip title="Weather Humidity">
                <g transform="translate(600, 160)">
                  <path
                    d="M0,-10 C0,-10 8,0 8,5 C8,11 4,15 0,15 C-4,15 -8,11 -8,5 C-8,0 0,-10 0,-10"
                    fill="#1E88E5"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>

                  <path
                    d="M-4,7 Q-2,5 0,7 T4,7"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-4,7 Q-2,5 0,7 T4,7;M-4,7 Q-2,9 0,7 T4,7;M-4,7 Q-2,5 0,7 T4,7"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>

                  <text
                    x="35"
                    y="5"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn8287e80a"]?.PMWEATHUMID?.currentValue ?? 0} %
                  </text>
                </g>
              </Tooltip>

              {/* CO2 Indicator */}
              <Tooltip title="CO2">
                <g transform="translate(480, 160)">
                  <defs>
                    <radialGradient id="co2Gradient">
                      <stop offset="0%" stopColor="#FF7043" />
                      <stop offset="100%" stopColor="#FF5722" />
                    </radialGradient>
                  </defs>
                  <circle
                    cx="0"
                    cy="0"
                    r="12"
                    fill="url(#co2Gradient)"
                    opacity="0.8"
                    stroke="#fff"
                    strokeWidth="0.5"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </circle>

                  <text
                    x="0"
                    y="3"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    CO₂
                  </text>
                  <text
                    x="45"
                    y="5"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn8287e80a"]?.PMCO21A2B3G?.currentValue ?? 0}{" "}
                    PPM
                  </text>
                </g>
              </Tooltip>
            </g>
          )}

          {/* zone 2 pipe */}
          <Rectangle x={740} y={110} width={325} height={280} fill="#66BB6A" />
          <AnimatedPipe
            x={800}
            y={180}
            width={70}
            height={210}
            isFlowing={gpios.gpio12.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={835}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio12.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={870}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio12.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={905}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio12.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={940}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio12.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={975}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio12.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1010}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio12.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1045}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio12.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1075}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio12.isActive}
            rotation={90}
            direction="left"
          />

          <ValveControl
            x={967}
            y={395}
            width={85}
            height={70}
            rotation={90}
            isOpen={gpios.gpio12.isActive}
            onClick={() => handleOpenCloseValve("gpio12")}
            gpio="gpio12"
            controlId={gpios.gpio12.controlId}
          />

          <Label
            x={995}
            y={395}
            label={`${gpios.gpio12.label}  `}
            width="auto"
            fontSize={14}
            textY={30}
            height={30}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
            fill="#1E88E5"
            textColor="#FFFFFF"
          />

          <ShortPipe
            x={963}
            y={465}
            width={77}
            height={67}
            isFlowing={gpios.gpio23.isActive}
            direction="left"
            rotation={90}
          />
          <image
            href="/scada/left-top-elbow-pipe.svg"
            x={882}
            y={532}
            width={85}
            height={70}
          />
          <AnimatedPipe
            x={610}
            y={482}
            width={280}
            height={170}
            isFlowing={gpios.gpio23.isActive}
            direction="right"
          />
          <AnimatedPipe
            x={330}
            y={482}
            width={280}
            height={170}
            isFlowing={gpios.gpio23.isActive}
            direction="right"
          />
          <ShortPipe
            x={198}
            y={532.5}
            width={195}
            height={68}
            isFlowing={gpios.gpio23.isActive}
            direction="right"
          />

          <Label
            x={446}
            y={61}
            width="auto"
            fontSize={14}
            label={`${getZoneDetail(polyhouses, "zn8287e80a")?.name ?? ""} `}
            textY={30}
            height={30}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
            fill="#1E88E5"
            textColor="#FFFFFF"
          />
          <Label
            x={785}
            y={61}
            width="auto"
            fontSize={14}
            label={`${getZoneDetail(polyhouses, "zn6b313f8c")?.name ?? ""} `}
            textY={30}
            height={30}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
            fill="#1E88E5"
            textColor="#FFFFFF"
          />

          {sensorData["zn6b313f8c"] && (
            <g style={{ cursor: "pointer" }}>
              {/* EC Indicator */}

              <Tooltip title="EC">
                <g transform="translate(765, 130)">
                  {/* EC Droplet */}
                  <path
                    d="M0,-12 C0,-12 10,0 10,6 C10,13 5,18 0,18 C-5,18 -10,13 -10,6 C-10,0 0,-12 0,-12"
                    fill="#1E88E5"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  {/* EC Text */}
                  <text
                    x="0"
                    y="2"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    EC
                  </text>
                  {/* Animated waves */}
                  <path
                    d="M-5,8 Q-2.5,6 0,8 T5,8"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-5,8 Q-2.5,6 0,8 T5,8;M-5,8 Q-2.5,10 0,8 T5,8;M-5,8 Q-2.5,6 0,8 T5,8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <text
                    x="45"
                    y="8"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn6b313f8c"]?.PMELE1A2B3A?.currentValue ?? 0}{" "}
                    dS/m
                  </text>
                </g>
              </Tooltip>

              <Tooltip title="PH">
                <g transform="translate(890, 130)">
                  <path
                    d="M0,-12 C0,-12 10,0 10,6 C10,13 5,18 0,18 C-5,18 -10,13 -10,6 C-10,0 0,-12 0,-12"
                    fill="#7E57C2"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <text
                    x="0"
                    y="2"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    pH
                  </text>
                  <path
                    d="M-5,8 Q-2.5,6 0,8 T5,8"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-5,8 Q-2.5,6 0,8 T5,8;M-5,8 Q-2.5,10 0,8 T5,8;M-5,8 Q-2.5,6 0,8 T5,8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <text
                    x="28"
                    y="5"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn6b313f8c"]?.PMPH1A2B3C1?.currentValue ?? 0}
                  </text>
                </g>
              </Tooltip>

              <Tooltip
                title={
                  <div>
                    <p>
                      Nitrogen:{" "}
                      {renderWeatherValue(
                        "PMNITROGEN1",
                        sensorData["zn6b313f8c"]
                      )}
                    </p>
                    <p>
                      Phosphorous:{" "}
                      {renderWeatherValue(
                        "PMPHOSPHOROUS",
                        sensorData["zn6b313f8c"]
                      )}
                    </p>
                    <p>
                      Potassium:{" "}
                      {renderWeatherValue(
                        "PMPOTASSIUM",
                        sensorData["zn6b313f8c"]
                      )}
                    </p>
                    <p>
                      Soil Moisture:{" "}
                      {renderWeatherValue(
                        "PMSOILHUMID",
                        sensorData["zn6b313f8c"]
                      )}
                    </p>
                    <p>
                      Soil Temperature:{" "}
                      {renderWeatherValue(
                        "PMSOILTEMP",
                        sensorData["zn6b313f8c"]
                      )}
                    </p>
                  </div>
                }
              >
                <g transform="translate(990, 130)">
                  <rect
                    x="-15"
                    y="-10"
                    width="82"
                    height="22"
                    rx="10"
                    fill="#8D6E63"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </rect>
                  <text
                    x="26"
                    y="4"
                    fontSize="10"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    Soil Sensor +3
                  </text>
                </g>
              </Tooltip>

              <Tooltip title="CO2">
                <g transform="translate(800, 160)">
                  <defs>
                    <radialGradient id="co2Gradient">
                      <stop offset="0%" stopColor="#FF7043" />
                      <stop offset="100%" stopColor="#FF5722" />
                    </radialGradient>
                  </defs>
                  <circle
                    cx="0"
                    cy="0"
                    r="12"
                    fill="url(#co2Gradient)"
                    opacity="0.8"
                    stroke="#fff"
                    strokeWidth="0.5"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </circle>

                  <text
                    x="0"
                    y="3"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    CO₂
                  </text>
                  <text
                    x="40"
                    y="5"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn6b313f8c"]?.PMCO21A2B3G?.currentValue ?? 0}{" "}
                    PPM
                  </text>
                </g>
              </Tooltip>
              {/* Humidity Indicator */}
              <Tooltip title="Weather Humidity">
                <g transform="translate(920, 160)">
                  <path
                    d="M0,-10 C0,-10 8,0 8,5 C8,11 4,15 0,15 C-4,15 -8,11 -8,5 C-8,0 0,-10 0,-10"
                    fill="#1E88E5"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>

                  <path
                    d="M-4,7 Q-2,5 0,7 T4,7"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-4,7 Q-2,5 0,7 T4,7;M-4,7 Q-2,9 0,7 T4,7;M-4,7 Q-2,5 0,7 T4,7"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>

                  <text
                    x="35"
                    y="7"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn6b313f8c"]?.PMWEATHUMID?.currentValue ?? 0} %
                  </text>
                </g>
              </Tooltip>

              {/* CO2 Indicator */}
            </g>
          )}

          {/* <image
            href="/scada/right-flow-meter.svg"
            x="182.5"
            y="575"
            width="155"
            height="130"
          /> */}
          <Label
            x={730}
            y={1390}
            width="auto"
            fontSize={14}
            label={`${
              devicesWithSensors?.["67f8b352854b6df4713f4188"]?.deviceName ??
              "Water flow "
            } `}
            textY={30}
            height={30}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
            fill="#1E88E5"
            textColor="#FFFFFF"
          />

          <PopoverTrigger
            title={
              devicesWithSensors?.["67f8b352854b6df4713f4188"]?.deviceName ??
              "Water flow "
            }
            content={
              <div>
                {
                  <div>
                    <p>
                      Flow Rate:{" "}
                      <strong>
                        {roundToTwoDecimals(
                          devicesWithSensors?.[
                            "67f8b352854b6df4713f4188"
                          ]?.sensors?.[0]?.parameters?.find(
                            (sensor: any) =>
                              sensor.parameterId === "PMFLOW1A2B3"
                          )?.currentValue ?? 0
                        )}{" "}
                        L/Hr
                      </strong>
                    </p>
                    <p>
                      Net Flow:{" "}
                      <strong>
                        {roundToTwoDecimals(
                          devicesWithSensors?.[
                            "67f8b352854b6df4713f4188"
                          ]?.sensors?.[0]?.parameters?.find(
                            (sensor: any) =>
                              sensor.parameterId === "PMNETFLOW123"
                          )?.currentValue ?? 0
                        )}{" "}
                        L
                      </strong>
                    </p>
                  </div>
                }
              </div>
            }
          >
            <g transform="translate(700, 1450)">
              <rect
                x="-15"
                y="-10"
                width="80"
                height="25"
                rx="4"
                fill="#8D6E63"
                opacity="0.8"
              >
                <animate
                  attributeName="opacity"
                  values="0.8;1;0.8"
                  dur="2s"
                  repeatCount="indefinite"
                />
              </rect>
              <text
                x="25"
                y="5"
                fontSize="12"
                fontWeight="bold"
                fill="#fff"
                textAnchor="middle"
              >
                Sensors +2
              </text>
            </g>
          </PopoverTrigger>

          <Label
            x={915}
            y={1325}
            width="auto"
            fontSize={14}
            label={`${
              devicesWithSensors?.["67ff4b05dd1c8b4ff0239111"]?.deviceName ??
              "Water pressure "
            } `}
            textY={30}
            height={30}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
            fill="#1E88E5"
            textColor="#FFFFFF"
          />

          <PopoverTrigger
            title={
              devicesWithSensors?.["67ff4b05dd1c8b4ff0239111"]?.deviceName ??
              "Water pressure "
            }
            content={
              <div>
                <div>
                  <p>
                    Water Pressure:{" "}
                    <strong>
                      {roundToTwoDecimals(
                        devicesWithSensors?.[
                          "67ff4b05dd1c8b4ff0239111"
                        ]?.sensors?.[0]?.parameters?.find(
                          (sensor: any) => sensor.parameterId === "PMWATERPRES"
                        )?.currentValue ?? 0
                      )}{" "}
                      MPa
                    </strong>
                  </p>
                </div>
              </div>
            }
          >
            <g transform="translate(900, 1380)">
              <rect
                x="-15"
                y="-10"
                width="80"
                height="25"
                rx="4"
                fill="#8D6E63"
                opacity="0.8"
              >
                <animate
                  attributeName="opacity"
                  values="0.8;1;0.8"
                  dur="2s"
                  repeatCount="indefinite"
                />
              </rect>
              <text
                x="25"
                y="5"
                fontSize="12"
                fontWeight="bold"
                fill="#fff"
                textAnchor="middle"
              >
                Sensors +1
              </text>
            </g>
          </PopoverTrigger>

          {/* <image
            href="/scada/vertical-inline-flow-meter.svg"
            x="150"
            y="705"
            width="155"
            height="130"
          /> */}

          {/* <image
            href="/scada/right-tee-pipe.svg"
            x="188.5"
            y="835"
            width="77"
            height="67"
          /> */}

          {/* <AnimatedPipe
            x={287}
            y={835}
            width={120}
            height={255}
            isFlowing={gpios.gpio8.isActive}
            rotation={90}
            direction="left"
          /> */}
          {/* ------------------------------- */}

          <image
            href="/scada/top-right-elbow-pipe.svg"
            x="185"
            y="600"
            width="83"
            height="68"
          />

          <image
            href="/scada/bottom-flow-meter.svg"
            x="248"
            y="602"
            width="155"
            height="130"
          />
          <ShortPipe
            x={327}
            y={601}
            width={195}
            height={68}
            isFlowing={gpios.gpio23.isActive}
            direction="left"
          />

          <image
            href="/scada/horizontal-inline-flow-meter.svg"
            x="460"
            y="575"
            width="130"
            height="120"
          />

          {/* <AnimatedPipe
            x={590}
            y={528}
            width={275}
            height={165}
            isFlowing={gpios.gpio23.isActive}
            direction="left"
          /> */}

          <image
            href="/scada/bottom-tee-pipe.svg"
            x="585"
            y="602"
            width="77"
            height="67"
          />

          <ShortPipe
            x={663}
            y={670}
            width={79}
            height={69}
            isFlowing={gpios.gpio23.isActive}
            direction="left"
            rotation={90}
          />
          {/* <ShortPipe
            x={663}
            y={710}
            width={79}
            height={69}
            isFlowing={gpios.gpio23.isActive}
            direction="left"
            rotation={90}
          /> */}
          <ShortPipe
            x={663}
            y={740}
            width={79}
            height={69}
            isFlowing={gpios.gpio23.isActive}
            direction="left"
            rotation={90}
          />
          {/* <HorizontalWheelValve
            x={677}
            y={715}
            width={105}
            height={95}
            rotation={90}
            isOpen={gpios.gpio23.isActive}
            onClick={() => handleOpenCloseValve("gpio23")}
            gpio="gpio23"
            controlId={gpios.gpio23.controlId}
          /> */}
          {/* ------------------------------- */}

          <AnimatedPipe
            x={684}
            y={810}
            width={120}
            height={255}
            isFlowing={gpios.gpio23.isActive}
            rotation={90}
            direction="left"
          />

          {/* <Label
            x={562}
            y={740}
            label={`${gpios.gpio8.label}  `}
            width="auto"
            fontSize={14}
            textY={30}
            height={30}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
            fill="#1E88E5"
            textColor="#FFFFFF"
          /> */}

          <ShortPipe
            x={661.5}
            y={1065}
            width={75}
            height={65}
            isFlowing={gpios.gpio23.isActive}
            direction="left"
            rotation={90}
          />
          <image
            href="/scada/right-tee-pipe.svg"
            x="586"
            y="1130"
            width="77"
            height="67"
          />
          <image
            href="/scada/bottom-tee-pipe.svg"
            x="654"
            y="1130"
            width="77"
            height="67"
          />
          <ShortPipe
            x={664}
            y={1197}
            width={79}
            height={69}
            isFlowing={gpios.gpio23.isActive}
            direction="left"
            rotation={90}
          />

          <image
            href="/scada/top-right-elbow-pipe.svg"
            x="582.5"
            y="1257"
            width="83"
            height="68"
          />

          <ShortPipe
            x={594}
            y={1257}
            width={195}
            height={68}
            isFlowing={gpios.gpio23.isActive}
            direction="left"
          />

          <image
            href="/scada/bottom-flow-meter.svg"
            x="714"
            y="1259"
            width="155"
            height="130"
          />
          <Label
            x={150}
            y={660}
            width="auto"
            fontSize={14}
            label={`${
              devicesWithSensors?.["67ff4a55dd1c8b4ff0239110"]?.deviceName ??
              "Water flow "
            } `}
            textY={30}
            height={30}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
            fill="#1E88E5"
            textColor="#FFFFFF"
          />
          <PopoverTrigger
            title={
              devicesWithSensors?.["67ff4a55dd1c8b4ff0239110"]?.deviceName ??
              "Water flow "
            }
            content={
              <div>
                <div>
                  <p>
                    Flow Rate:{" "}
                    <strong>
                      {roundToTwoDecimals(
                        devicesWithSensors?.[
                          "67ff4a55dd1c8b4ff0239110"
                        ]?.sensors?.[0]?.parameters?.find(
                          (sensor: any) => sensor.parameterId === "PMFLOW1A2B3"
                        )?.currentValue ?? 0
                      )}{" "}
                      L/Hr
                    </strong>
                  </p>
                  <p>
                    Net Flow:{" "}
                    <strong>
                      {roundToTwoDecimals(
                        devicesWithSensors?.[
                          "67ff4a55dd1c8b4ff0239110"
                        ]?.sensors?.[0]?.parameters?.find(
                          (sensor: any) => sensor.parameterId === "PMNETFLOW123"
                        )?.currentValue ?? 0
                      )}{" "}
                      L
                    </strong>
                  </p>
                </div>
              </div>
            }
          >
            <g transform="translate(120, 720)">
              <rect
                x="-15"
                y="-10"
                width="80"
                height="25"
                rx="4"
                fill="#8D6E63"
                opacity="0.8"
              >
                <animate
                  attributeName="opacity"
                  values="0.8;1;0.8"
                  dur="2s"
                  repeatCount="indefinite"
                />
              </rect>
              <text
                x="25"
                y="5"
                fontSize="12"
                fontWeight="bold"
                fill="#fff"
                textAnchor="middle"
              >
                Sensors +2
              </text>
            </g>
          </PopoverTrigger>
          <PopoverTrigger
            title={
              devicesWithSensors?.["67f8b39b854b6df4713f4189"]?.deviceName ??
              "Water pressure "
            }
            content={
              <div>
                <div>
                  <p>
                    Water Pressure:{" "}
                    <strong>
                      {roundToTwoDecimals(
                        devicesWithSensors?.[
                          "67f8b39b854b6df4713f4189"
                        ]?.sensors?.[0]?.parameters?.find(
                          (sensor: any) => sensor.parameterId === "PMWATERPRES"
                        )?.currentValue ?? 0
                      )}{" "}
                      MPa
                    </strong>
                  </p>
                </div>
              </div>
            }
          >
            <g transform="translate(410, 725)">
              <rect
                x="-15"
                y="-10"
                width="80"
                height="25"
                rx="4"
                fill="#8D6E63"
                opacity="0.8"
              >
                <animate
                  attributeName="opacity"
                  values="0.8;1;0.8"
                  dur="2s"
                  repeatCount="indefinite"
                />
              </rect>
              <text
                x="25"
                y="5"
                fontSize="12"
                fontWeight="bold"
                fill="#fff"
                textAnchor="middle"
              >
                Sensors +1
              </text>
            </g>
          </PopoverTrigger>

          <Label
            x={440}
            y={665}
            width="auto"
            fontSize={14}
            label={`${
              devicesWithSensors?.["67f8b39b854b6df4713f4189"]?.deviceName ??
              "Water pressure "
            } `}
            textY={30}
            height={30}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
            fill="#1E88E5"
            textColor="#FFFFFF"
          />
          <image
            href="/scada/horizontal-inline-flow-meter.svg"
            x="857"
            y="1232"
            width="130"
            height="120"
          />

          <AnimatedPipe
            x={987}
            y={1210}
            width={275}
            height={165}
            isFlowing={gpios.gpio23.isActive}
            direction="left"
          />

          <image
            href="/scada/bottom-tee-pipe.svg"
            x="1257"
            y="1259"
            width="77"
            height="67"
          />
          <AnimatedPipe
            x={1330}
            y={1210}
            width={275}
            height={165}
            isFlowing={gpios.gpio23.isActive}
            direction="left"
          />
          <image
            href="/scada/long-bottom-filter.svg"
            x="1499"
            y="1260"
            width="280"
            height="200"
          />

          <Label
            x={1545}
            y={1325}
            width="auto"
            fontSize={14}
            label="Sand filter"
            textY={30}
            height={30}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
            fill="#1E88E5"
            textColor="#FFFFFF"
          />

          <image
            href="/scada/left-top-elbow-pipe.svg"
            x="1735"
            y="1260"
            width="83"
            height="68"
          />
          <AnimatedPipe
            x={1836}
            y={1005}
            width={120}
            height={255}
            isFlowing={gpios.gpio23.isActive}
            rotation={90}
            direction="right"
          />
          <AnimatedPipe
            x={1836}
            y={750}
            width={120}
            height={255}
            isFlowing={gpios.gpio23.isActive}
            rotation={90}
            direction="right"
          />

          <ShortPipe
            x={1745}
            y={681}
            width={195}
            height={68}
            isFlowing={gpios.gpio23.isActive}
            direction="left"
          />

          <ShortPipe
            x={1813}
            y={681}
            width={195}
            height={68}
            isFlowing={gpios.gpio23.isActive}
            direction="left"
          />

          {/* <AnimatedPipe
            x={1673}
            y={1210}
            width={275}
            height={165}
            isFlowing={gpios.gpio23.isActive}
            direction="left"
          /> */}
          <ShortPipe
            x={1610}
            y={1260}
            width={195}
            height={68}
            isFlowing={gpios.gpio23.isActive}
            direction="left"
          />

          <image
            href="/scada/small-left-motor-pump.svg"
            x="1840"
            y="810"
            width="170"
            height="130"
          />

          <Label
            x={1920}
            y={930}
            label={`${gpios.gpio23.label}  `}
            width="auto"
            fontSize={14}
            textY={30}
            height={30}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
            fill="#1E88E5"
            textColor="#FFFFFF"
          />

          <PowerSwitch
            x={1825}
            y={765}
            height={50}
            width={50}
            isOn={gpios.gpio23.isActive}
            onToggle={() => handleOpenCloseValve("gpio23")}
          />

          <image
            href="/scada/bottom-right-elbow-pipe.svg"
            x="1737"
            y="682"
            width="77"
            height="67"
          />

          <image
            href="/scada/left-bottom-elbow-pipe.svg"
            x="1942"
            y="681"
            width="77"
            height="67"
          />

          <ShortPipe
            x={2020}
            y={748}
            width={79}
            height={69}
            isFlowing={gpios.gpio23.isActive}
            direction="left"
            rotation={90}
          />

          <AnimatedPipe
            x={2010}
            y={821}
            width={275}
            height={165}
            isFlowing={gpios.gpio23.isActive}
            direction="left"
          />

          <ShortPipe
            x={1335}
            y={1325}
            width={79}
            height={69}
            isFlowing={gpios.gpio23.isActive}
            direction="right"
            rotation={90}
          />
          <defs>
            <pattern
              id="waterPattern"
              x="0"
              y="0"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 20 Q10 40, 20 20 T40 20"
                fill="none"
                stroke="rgba(255, 255, 255, 0.3)"
                strokeWidth="3"
              >
                <animate
                  attributeName="d"
                  dur="3s"
                  repeatCount="indefinite"
                  values="M0 20 Q10 40, 20 20 T40 20;
                        M0 30 Q10 10, 20 30 T40 30;
                        M0 20 Q10 40, 20 20 T40 20"
                />
              </path>
            </pattern>
          </defs>

          <g transform="translate(2285, 750)">
            {/* Square Reservoir outline */}
            <rect
              x="0"
              y="-40"
              width="400"
              height="250"
              fill="#2196F3"
              opacity="0.8"
              rx="5"
            />
            {/* Animated water pattern */}
            <rect
              x="0"
              y="-40"
              width="400"
              height="250"
              fill="url(#waterPattern)"
              rx="5"
            />
            {/* Label */}
            <text
              x="190"
              y="50"
              textAnchor="middle"
              fill="white"
              fontSize="18"
              fontWeight="bold"
            >
              Reservoir
            </text>
          </g>
          <Rectangle
            x={1140}
            y={1395}
            width={300}
            height={400}
            fill="#E8F5E9"
          />
          <Rectangle
            x={1140}
            y={1495}
            width={100}
            height={200}
            fill="#E8F5E9"
          />
          <Rectangle
            x={1340}
            y={1495}
            width={100}
            height={200}
            fill="#E8F5E9"
          />
          <Rectangle x={1140} y={1725} width={200} height={70} fill="#E8F5E9" />
          <Label
            x={1195}
            y={1392}
            width="auto"
            fontSize={18}
            label="Control room "
            textY={35}
            height={40}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
          />
          <Label
            x={1195}
            y={1555}
            width="auto"
            fontSize={16}
            label="Fertigation unit"
            textY={35}
            height={40}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
            rotation={90}
            fill="#1E88E5"
            textColor="#FFFFFF"
          />
          <Label
            x={1385}
            y={1630}
            width="auto"
            fontSize={16}
            label="LoRaWAN Router  "
            textY={35}
            height={40}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
            rotation={270}
            fill="#1E88E5"
            textColor="#FFFFFF"
          />
          <Label
            x={1195}
            y={1740}
            width="auto"
            fontSize={16}
            label="Controller "
            textY={35}
            height={40}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
            fill="#1E88E5"
            textColor="#FFFFFF"
          />
          {/* ******* 2.5 Acre APV&D Farm ******* */}

          {/* Main container rectangle */}
          <Rectangle x={1150} y={105} width={870} height={290} fill="#E8F5E9" />

          {/* Labels on top */}
          <Label
            x={1200}
            y={10}
            width="auto"
            fontSize={18}
            label={polyhouses?.["pl2bbeb597"]?.name ?? ""}
            textY={35}
            height={40}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
          />

          <PopoverTrigger
            title={"Irrigation requirement"}
            content={
              <div>
                {irrigationPrediction &&
                irrigationPrediction?.irrigationResponse?.["pl2bbeb597"]
                  .irrigationRequirement ? (
                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <p>Irrigation: </p>
                      <strong>
                        {irrigationPrediction?.irrigationResponse?.[
                          "pl2bbeb597"
                        ].irrigationRequirement?.gir_acre_liters
                          ? `${Math.round(
                              parseFloat(
                                irrigationPrediction?.irrigationResponse?.[
                                  "pl2bbeb597"
                                ].irrigationRequirement?.gir_acre_liters
                              ) * 2.5
                            )} Liters/day`
                          : "-"}
                      </strong>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <p>Yesterday's rainfall: </p>
                      <strong>
                        {`${Math.round(
                          parseFloat(
                            irrigationPrediction?.irrigationResponse?.[
                              "pl2bbeb597"
                            ].weather?.rainfallLitersPerAcre
                          ) * 2.5
                        )} Liters`}
                      </strong>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p style={{ color: "gray" }}>No data available</p>
                  </div>
                )}
              </div>
            }
          >
            <g transform="translate(1450, 25)">
              <rect
                x="-15"
                y="-10"
                width="190"
                height="40"
                rx="4"
                fill="#E8F5E9"
                opacity="0.8"
                cursor="pointer"
              >
                <animate
                  attributeName="opacity"
                  values="0.8;1;0.8"
                  dur="2s"
                  repeatCount="indefinite"
                />
              </rect>

              <text
                x="100"
                y="15"
                fontSize="14"
                fontWeight="bold"
                fill="#000000"
                textAnchor="middle"
                cursor="pointer"
              >
                Irrigation Prediction
              </text>
            </g>
          </PopoverTrigger>

          <image
            href="/scada/irrigation-system.png"
            x="1445"
            y="20"
            width="30"
            height="30"
          />
          {/* zone 1 pipe */}
          <Rectangle x={1155} y={110} width={425} height={280} fill="#66BB6A" />

          <AnimatedPipe
            x={1220}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio8.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1260}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio8.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1300}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio8.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1340}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio8.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1380}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio8.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1420}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio8.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1460}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio8.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1500}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio8.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1540}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio8.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1580}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio8.isActive}
            rotation={90}
            direction="left"
          />

          <ShortPipe
            x={1291}
            y={467}
            width={79}
            height={69}
            isFlowing={gpios.gpio23.isActive}
            direction="left"
            rotation={90}
          />
          <ShortPipe
            x={1291}
            y={537}
            width={79}
            height={69}
            isFlowing={gpios.gpio23.isActive}
            direction="left"
            rotation={90}
          />

          <ValveControl
            x={1294}
            y={397}
            width={85}
            height={70}
            rotation={90}
            isOpen={gpios.gpio8.isActive}
            onClick={() => handleOpenCloseValve("gpio8")}
            gpio="gpio8"
            controlId={gpios.gpio8.controlId}
          />

          <Label
            x={1350}
            y={410}
            label={`${gpios.gpio8.label}  `}
            width="auto"
            fontSize={14}
            textY={30}
            height={30}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
            fill="#1E88E5"
            textColor="#FFFFFF"
          />

          <AnimatedPipe
            x={657}
            y={550}
            width={280}
            height={170}
            isFlowing={gpios.gpio23.isActive}
            direction="right"
          />
          <AnimatedPipe
            x={938}
            y={550}
            width={280}
            height={170}
            isFlowing={gpios.gpio23.isActive}
            direction="right"
          />

          <image
            href="/scada/top-tee-pipe.svg"
            x="1213"
            y={601}
            width="77"
            height="67"
          />

          {/* zone 2 pipe */}
          <Rectangle x={1590} y={110} width={425} height={280} fill="#66BB6A" />

          <AnimatedPipe
            x={1650}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio9.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1695}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio9.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1740}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio9.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1780}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio9.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1820}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio9.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1865}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio9.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1915}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio9.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1965}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio9.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={2010}
            y={180}
            width={60}
            height={210}
            isFlowing={gpios.gpio9.isActive}
            rotation={90}
            direction="left"
          />

          <ShortPipe
            x={1708}
            y={467}
            width={79}
            height={69}
            isFlowing={gpios.gpio23.isActive}
            direction="left"
            rotation={90}
          />
          <ShortPipe
            x={1708}
            y={537}
            width={79}
            height={69}
            isFlowing={gpios.gpio23.isActive}
            direction="left"
            rotation={90}
          />
          <ValveControl
            x={1711}
            y={396}
            width={85}
            height={70}
            rotation={90}
            isOpen={gpios.gpio9.isActive}
            onClick={() => handleOpenCloseValve("gpio9")}
            gpio="gpio9"
            controlId={gpios.gpio9.controlId}
          />

          <Label
            x={1760}
            y={410}
            label={`${gpios.gpio9.label}  `}
            width="auto"
            fontSize={14}
            textY={30}
            height={30}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
            fill="#1E88E5"
            textColor="#FFFFFF"
          />
          <image
            href="/scada/left-top-elbow-pipe.svg"
            x="1627"
            y={601}
            width="83"
            height="68"
          />

          <AnimatedPipe
            x={1286}
            y={550}
            width={280}
            height={170}
            isFlowing={gpios.gpio23.isActive}
            direction="right"
          />

          <ShortPipe
            x={1503}
            y={601}
            width={195}
            height={68}
            isFlowing={gpios.gpio23.isActive}
            direction="right"
          />
          <Label
            x={1200}
            y={60}
            width="auto"
            fontSize={14}
            label={`${getZoneDetail(polyhouses, "zna65f412d")?.name ?? ""} `}
            textY={30}
            height={30}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
            fill="#1E88E5"
            textColor="#FFFFFF"
          />
          <Label
            x={1635}
            y={60}
            width="auto"
            fontSize={14}
            label={`${getZoneDetail(polyhouses, "znd62480cf")?.name ?? ""} `}
            textY={30}
            height={30}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
            fill="#1E88E5"
            textColor="#FFFFFF"
          />

          {/* {sensorData["zn8287e80a"] && (
            <g style={{ cursor: "pointer" }}>
              <Tooltip title="EC">
                <g transform="translate(940, 685)">
                  <path
                    d="M0,-12 C0,-12 10,0 10,6 C10,13 5,18 0,18 C-5,18 -10,13 -10,6 C-10,0 0,-12 0,-12"
                    fill="#1E88E5"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>

                  <text
                    x="0"
                    y="2"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    EC
                  </text>

                  <path
                    d="M-5,8 Q-2.5,6 0,8 T5,8"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-5,8 Q-2.5,6 0,8 T5,8;M-5,8 Q-2.5,10 0,8 T5,8;M-5,8 Q-2.5,6 0,8 T5,8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <text
                    x="43"
                    y="8"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn8287e80a"]?.PMELE1A2B3A?.currentValue ?? 0}{" "}
                    dS/m
                  </text>
                </g>
              </Tooltip>

              <Tooltip title="PH">
                <g transform="translate(1050, 685)">
                  <path
                    d="M0,-12 C0,-12 10,0 10,6 C10,13 5,18 0,18 C-5,18 -10,13 -10,6 C-10,0 0,-12 0,-12"
                    fill="#7E57C2"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <text
                    x="0"
                    y="2"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    pH
                  </text>
                  <path
                    d="M-5,8 Q-2.5,6 0,8 T5,8"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-5,8 Q-2.5,6 0,8 T5,8;M-5,8 Q-2.5,10 0,8 T5,8;M-5,8 Q-2.5,6 0,8 T5,8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <text
                    x="23"
                    y="5"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn8287e80a"]?.PMPH1A2B3C1?.currentValue ?? 0}
                  </text>
                </g>
              </Tooltip>

              <Popover
                title="Soil Sensors"
                content={
                  <div>
                    <p>
                      Nitrogen:{" "}
                      {renderWeatherValue(
                        "PMNITROGEN1",
                        sensorData["zn8287e80a"]
                      )}
                    </p>
                    <p>
                      Phosphorous:{" "}
                      {renderWeatherValue(
                        "PMPHOSPHOROUS",
                        sensorData["zn8287e80a"]
                      )}
                    </p>
                    <p>
                      Potassium:{" "}
                      {renderWeatherValue(
                        "PMPOTASSIUM",
                        sensorData["zn8287e80a"]
                      )}
                    </p>
                    <p>
                      Soil Moisture:{" "}
                      {renderWeatherValue(
                        "PMSOILHUMID",
                        sensorData["zn8287e80a"]
                      )}
                    </p>
                    <p>
                      Soil Temperature:{" "}
                      {renderWeatherValue(
                        "PMSOILTEMP",
                        sensorData["zn8287e80a"]
                      )}
                    </p>
                  </div>
                }
              >
                <g transform="translate(1130, 685)">
                  <rect
                    x="-15"
                    y="-10"
                    width="82"
                    height="22"
                    rx="10"
                    fill="#8D6E63"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </rect>
                  <text
                    x="26"
                    y="4"
                    fontSize="10"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    Soil Sensor +3
                  </text>
                </g>
              </Popover>

              <Tooltip title="CO2">
                <g transform="translate(970, 715)">
                  <defs>
                    <radialGradient id="co2Gradient">
                      <stop offset="0%" stopColor="#FF7043" />
                      <stop offset="100%" stopColor="#FF5722" />
                    </radialGradient>
                  </defs>
                  <circle
                    cx="0"
                    cy="0"
                    r="12"
                    fill="url(#co2Gradient)"
                    opacity="0.8"
                    stroke="#fff"
                    strokeWidth="0.5"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </circle>

                  <text
                    x="0"
                    y="3"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    CO₂
                  </text>
                  <text
                    x="35"
                    y="5"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn9abf5b1b"]?.PMCO21A2B3G?.currentValue ?? 0}{" "}
                    PPM
                  </text>
                </g>
              </Tooltip>

              <Tooltip title="Weather Humidity">
                <g transform="translate(1075, 710)">
                  <path
                    d="M0,-10 C0,-10 8,0 8,5 C8,11 4,15 0,15 C-4,15 -8,11 -8,5 C-8,0 0,-10 0,-10"
                    fill="#1E88E5"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>

                  <path
                    d="M-4,7 Q-2,5 0,7 T4,7"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-4,7 Q-2,5 0,7 T4,7;M-4,7 Q-2,9 0,7 T4,7;M-4,7 Q-2,5 0,7 T4,7"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>

                  <text
                    x="30"
                    y="5"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn9abf5b1b"]?.PMWEATHUMID?.currentValue ?? 0} %
                  </text>
                </g>
              </Tooltip>
            </g>
          )} */}

          {sensorData["znd62480cf"] && (
            <g style={{ cursor: "pointer" }}>
              {/* EC Indicator */}

              <Tooltip title="EC">
                <g transform="translate(1615, 130)">
                  {/* EC Droplet */}
                  <path
                    d="M0,-12 C0,-12 10,0 10,6 C10,13 5,18 0,18 C-5,18 -10,13 -10,6 C-10,0 0,-12 0,-12"
                    fill="#1E88E5"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  {/* EC Text */}
                  <text
                    x="0"
                    y="2"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    EC
                  </text>
                  {/* Animated waves */}
                  <path
                    d="M-5,8 Q-2.5,6 0,8 T5,8"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-5,8 Q-2.5,6 0,8 T5,8;M-5,8 Q-2.5,10 0,8 T5,8;M-5,8 Q-2.5,6 0,8 T5,8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <text
                    x="45"
                    y="8"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["znd62480cf"]?.PMELE1A2B3A?.currentValue ?? 0}{" "}
                    dS/m
                  </text>
                </g>
              </Tooltip>

              <Tooltip title="PH">
                <g transform="translate(1775, 130)">
                  <path
                    d="M0,-12 C0,-12 10,0 10,6 C10,13 5,18 0,18 C-5,18 -10,13 -10,6 C-10,0 0,-12 0,-12"
                    fill="#7E57C2"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <text
                    x="0"
                    y="2"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    pH
                  </text>
                  <path
                    d="M-5,8 Q-2.5,6 0,8 T5,8"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-5,8 Q-2.5,6 0,8 T5,8;M-5,8 Q-2.5,10 0,8 T5,8;M-5,8 Q-2.5,6 0,8 T5,8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <text
                    x="30"
                    y="5"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["znd62480cf"]?.PMPH1A2B3C1?.currentValue ?? 0}
                  </text>
                </g>
              </Tooltip>

              <PopoverTrigger
                title="Soil Sensors"
                content={
                  <div>
                    <p>
                      Nitrogen:{" "}
                      {renderWeatherValue(
                        "PMNITROGEN1",
                        sensorData["znd62480cf"]
                      )}
                    </p>
                    <p>
                      Phosphorous:{" "}
                      {renderWeatherValue(
                        "PMPHOSPHOROUS",
                        sensorData["znd62480cf"]
                      )}
                    </p>
                    <p>
                      Potassium:{" "}
                      {renderWeatherValue(
                        "PMPOTASSIUM",
                        sensorData["znd62480cf"]
                      )}
                    </p>
                    <p>
                      Soil Moisture:{" "}
                      {renderWeatherValue(
                        "PMSOILHUMID",
                        sensorData["znd62480cf"]
                      )}
                    </p>
                    <p>
                      Soil Temperature:{" "}
                      {renderWeatherValue(
                        "PMSOILTEMP",
                        sensorData["znd62480cf"]
                      )}
                    </p>
                  </div>
                }
              >
                <g transform="translate(1890, 132)">
                  <rect
                    x="-15"
                    y="-10"
                    width="82"
                    height="22"
                    rx="10"
                    fill="#8D6E63"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </rect>
                  <text
                    x="26"
                    y="4"
                    fontSize="10"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    Soil Sensor +3
                  </text>
                </g>
              </PopoverTrigger>

              <Tooltip title="CO2">
                <g transform="translate(1675, 160)">
                  <defs>
                    <radialGradient id="co2Gradient">
                      <stop offset="0%" stopColor="#FF7043" />
                      <stop offset="100%" stopColor="#FF5722" />
                    </radialGradient>
                  </defs>
                  <circle
                    cx="0"
                    cy="0"
                    r="12"
                    fill="url(#co2Gradient)"
                    opacity="0.8"
                    stroke="#fff"
                    strokeWidth="0.5"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </circle>

                  <text
                    x="0"
                    y="3"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    CO₂
                  </text>
                  <text
                    x="40"
                    y="5"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["znd62480cf"]?.PMCO21A2B3G?.currentValue ?? 0}{" "}
                    PPM
                  </text>
                </g>
              </Tooltip>

              {/* Humidity Indicator */}
              <Tooltip title="Weather Humidity">
                <g transform="translate(1820, 155)">
                  <path
                    d="M0,-10 C0,-10 8,0 8,5 C8,11 4,15 0,15 C-4,15 -8,11 -8,5 C-8,0 0,-10 0,-10"
                    fill="#1E88E5"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>

                  <path
                    d="M-4,7 Q-2,5 0,7 T4,7"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-4,7 Q-2,5 0,7 T4,7;M-4,7 Q-2,9 0,7 T4,7;M-4,7 Q-2,5 0,7 T4,7"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>

                  <text
                    x="35"
                    y="5"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["znd62480cf"]?.PMWEATHUMID?.currentValue ?? 0} %
                  </text>
                </g>
              </Tooltip>

              {/* CO2 Indicator */}
            </g>
          )}

          {/* ******* 2.5 Acre Replica Farm ******* */}
          {/* Main container rectangle */}
          <Rectangle x={800} y={770} width={870} height={290} fill="#E8F5E9" />
          <Label
            x={849}
            y={680}
            width="auto"
            fontSize={18}
            label={`${polyhouses?.["pl30b96502"]?.name ?? ""} `}
            textY={35}
            height={40}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
          />

          <PopoverTrigger
            title={"Irrigation requirement"}
            content={
              <div>
                {irrigationPrediction &&
                irrigationPrediction?.irrigationResponse?.["pl30b96502"]
                  .irrigationRequirement ? (
                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <p>Irrigation: </p>
                      <strong>
                        {irrigationPrediction?.irrigationResponse?.[
                          "pl30b96502"
                        ].irrigationRequirement?.gir_acre_liters
                          ? `${Math.round(
                              parseFloat(
                                irrigationPrediction?.irrigationResponse?.[
                                  "pl30b96502"
                                ].irrigationRequirement?.gir_acre_liters
                              ) * 2.5
                            )} Liters/day`
                          : "-"}
                      </strong>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <p>Yesterday's rainfall: </p>
                      <strong>
                        {`${Math.round(
                          parseFloat(
                            irrigationPrediction?.irrigationResponse?.[
                              "pl30b96502"
                            ].weather?.rainfallLitersPerAcre
                          ) * 2.5
                        )} Liters`}
                      </strong>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p style={{ color: "gray" }}>No data available</p>
                  </div>
                )}
              </div>
            }
          >
            <g transform="translate(1105, 700)">
              <rect
                x="-15"
                y="-10"
                width="190"
                height="40"
                rx="4"
                fill="#E8F5E9"
                opacity="0.8"
                cursor="pointer"
              >
                <animate
                  attributeName="opacity"
                  values="0.8;1;0.8"
                  dur="2s"
                  repeatCount="indefinite"
                />
              </rect>

              <text
                x="100"
                y="15"
                fontSize="14"
                fontWeight="bold"
                fill="#000000"
                textAnchor="middle"
                cursor="pointer"
              >
                Irrigation Prediction
              </text>
            </g>
          </PopoverTrigger>
          <image
            href="/scada/irrigation-system.png"
            x="1100"
            y="695"
            width="30"
            height="30"
          />
          {/* zone 1 pipe */}
          <Rectangle x={805} y={775} width={425} height={280} fill="#66BB6A" />

          <AnimatedPipe
            x={860}
            y={845}
            width={60}
            height={210}
            isFlowing={gpios.gpio6.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={860}
            y={845}
            width={60}
            height={210}
            isFlowing={gpios.gpio6.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={905}
            y={845}
            width={60}
            height={210}
            isFlowing={gpios.gpio6.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={955}
            y={845}
            width={60}
            height={210}
            isFlowing={gpios.gpio6.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1005}
            y={845}
            width={60}
            height={210}
            isFlowing={gpios.gpio6.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1050}
            y={845}
            width={60}
            height={210}
            isFlowing={gpios.gpio6.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1095}
            y={845}
            width={60}
            height={210}
            isFlowing={gpios.gpio6.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1140}
            y={845}
            width={60}
            height={210}
            isFlowing={gpios.gpio6.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1185}
            y={845}
            width={60}
            height={210}
            isFlowing={gpios.gpio6.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1230}
            y={845}
            width={60}
            height={210}
            isFlowing={gpios.gpio6.isActive}
            rotation={90}
            direction="left"
          />

          <ValveControl
            x={1081}
            y={1060}
            width={85}
            height={70}
            rotation={90}
            isOpen={gpios.gpio6.isActive}
            onClick={() => handleOpenCloseValve("gpio6")}
            gpio="gpio6"
            controlId={gpios.gpio6.controlId}
          />

          <Label
            x={1110}
            y={1075}
            label={`${gpios.gpio6.label}  `}
            width="auto"
            fontSize={14}
            textY={30}
            height={30}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
            fill="#1E88E5"
            textColor="#FFFFFF"
          />

          <image
            href="/scada/left-top-elbow-pipe.svg"
            x="996"
            y="1129"
            width="85"
            height="70"
          />
          <AnimatedPipe
            x={725}
            y={1079}
            width={280}
            height={170}
            isFlowing={gpios.gpio23.isActive}
            direction="right"
          />

          {/* zone 2 pipe */}
          <Rectangle x={1240} y={775} width={425} height={280} fill="#66BB6A" />

          <AnimatedPipe
            x={1300}
            y={845}
            width={60}
            height={210}
            isFlowing={gpios.gpio7.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1345}
            y={845}
            width={60}
            height={210}
            isFlowing={gpios.gpio7.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1390}
            y={845}
            width={60}
            height={210}
            isFlowing={gpios.gpio7.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1435}
            y={845}
            width={60}
            height={210}
            isFlowing={gpios.gpio7.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1480}
            y={845}
            width={60}
            height={210}
            isFlowing={gpios.gpio7.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1525}
            y={845}
            width={60}
            height={210}
            isFlowing={gpios.gpio7.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1570}
            y={845}
            width={60}
            height={210}
            isFlowing={gpios.gpio7.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1615}
            y={845}
            width={60}
            height={210}
            isFlowing={gpios.gpio7.isActive}
            rotation={90}
            direction="left"
          />
          <AnimatedPipe
            x={1660}
            y={845}
            width={60}
            height={210}
            isFlowing={gpios.gpio7.isActive}
            rotation={90}
            direction="left"
          />
          <ValveControl
            x={1432}
            y={1060}
            width={85}
            height={70}
            rotation={90}
            isOpen={gpios.gpio7.isActive}
            onClick={() => handleOpenCloseValve("gpio7")}
            gpio="gpio7"
            controlId={gpios.gpio7.controlId}
          />

          <Label
            x={1470}
            y={1075}
            label={`${gpios.gpio7.label}  `}
            width="auto"
            fontSize={14}
            textY={30}
            height={30}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
            fill="#1E88E5"
            textColor="#FFFFFF"
          />

          <ShortPipe
            x={1429}
            y={1130}
            width={79}
            height={69}
            isFlowing={gpios.gpio23.isActive}
            direction="left"
            rotation={90}
          />
          <image
            href="/scada/left-top-elbow-pipe.svg"
            x="1348"
            y="1197.5"
            width="83"
            height="68"
          />
          <AnimatedPipe
            x={1075}
            y={1146}
            width={280}
            height={170}
            isFlowing={gpios.gpio23.isActive}
            direction="right"
          />
          <AnimatedPipe
            x={795}
            y={1146}
            width={280}
            height={170}
            isFlowing={gpios.gpio23.isActive}
            direction="right"
          />
          <ShortPipe
            x={663}
            y={1197}
            width={195}
            height={68}
            isFlowing={gpios.gpio23.isActive}
            direction="right"
          />
          <image
            href="/scada/top-right-elbow-pipe.svg"
            x="650.5"
            y="1197"
            width="83"
            height="68"
          />

          <Label
            x={850}
            y={725}
            width="auto"
            fontSize={14}
            label={`${getZoneDetail(polyhouses, "zn8928d84b")?.name ?? ""} `}
            textY={30}
            height={30}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
            fill="#1E88E5"
            textColor="#FFFFFF"
          />
          <Label
            x={1286}
            y={725}
            width="auto"
            fontSize={14}
            label={`${getZoneDetail(polyhouses, "zn9abf5b1b")?.name ?? ""} `}
            textY={30}
            height={30}
            borderRadius={4}
            maxWidth={700}
            centerX={false}
            fill="#1E88E5"
            textColor="#FFFFFF"
          />

          {sensorData["zn9abf5b1b"] && (
            <g style={{ cursor: "pointer" }}>
              {/* EC Indicator */}

              <Tooltip title="EC">
                <g transform="translate(1280, 797)">
                  {/* EC Droplet */}
                  <path
                    d="M0,-12 C0,-12 10,0 10,6 C10,13 5,18 0,18 C-5,18 -10,13 -10,6 C-10,0 0,-12 0,-12"
                    fill="#1E88E5"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  {/* EC Text */}
                  <text
                    x="0"
                    y="2"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    EC
                  </text>
                  {/* Animated waves */}
                  <path
                    d="M-5,8 Q-2.5,6 0,8 T5,8"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-5,8 Q-2.5,6 0,8 T5,8;M-5,8 Q-2.5,10 0,8 T5,8;M-5,8 Q-2.5,6 0,8 T5,8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <text
                    x="45"
                    y="8"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn9abf5b1b"]?.PMELE1A2B3A?.currentValue ?? 0}{" "}
                    dS/m
                  </text>
                </g>
              </Tooltip>

              <Tooltip title="PH">
                <g transform="translate(1440, 795)">
                  <path
                    d="M0,-12 C0,-12 10,0 10,6 C10,13 5,18 0,18 C-5,18 -10,13 -10,6 C-10,0 0,-12 0,-12"
                    fill="#7E57C2"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <text
                    x="0"
                    y="2"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    pH
                  </text>
                  <path
                    d="M-5,8 Q-2.5,6 0,8 T5,8"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-5,8 Q-2.5,6 0,8 T5,8;M-5,8 Q-2.5,10 0,8 T5,8;M-5,8 Q-2.5,6 0,8 T5,8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <text
                    x="30"
                    y="5"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn9abf5b1b"]?.PMPH1A2B3C1?.currentValue ?? 0}
                  </text>
                </g>
              </Tooltip>

              <PopoverTrigger
                title="Soil Sensors"
                content={
                  <div>
                    <p>
                      Nitrogen:{" "}
                      {renderWeatherValue(
                        "PMNITROGEN1",
                        sensorData["zn9abf5b1b"]
                      )}
                    </p>
                    <p>
                      Phosphorous:{" "}
                      {renderWeatherValue(
                        "PMPHOSPHOROUS",
                        sensorData["zn9abf5b1b"]
                      )}
                    </p>
                    <p>
                      Potassium:{" "}
                      {renderWeatherValue(
                        "PMPOTASSIUM",
                        sensorData["zn9abf5b1b"]
                      )}
                    </p>
                    <p>
                      Soil Moisture:{" "}
                      {renderWeatherValue(
                        "PMSOILHUMID",
                        sensorData["zn9abf5b1b"]
                      )}
                    </p>
                    <p>
                      Soil Temperature:{" "}
                      {renderWeatherValue(
                        "PMSOILTEMP",
                        sensorData["zn9abf5b1b"]
                      )}
                    </p>
                  </div>
                }
              >
                <g transform="translate(1550, 795)">
                  <rect
                    x="-15"
                    y="-10"
                    width="82"
                    height="22"
                    rx="10"
                    fill="#8D6E63"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </rect>
                  <text
                    x="26"
                    y="4"
                    fontSize="10"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    Soil Sensor +3
                  </text>
                </g>
              </PopoverTrigger>

              <Tooltip title="CO2">
                <g transform="translate(1370, 825)">
                  <defs>
                    <radialGradient id="co2Gradient">
                      <stop offset="0%" stopColor="#FF7043" />
                      <stop offset="100%" stopColor="#FF5722" />
                    </radialGradient>
                  </defs>
                  <circle
                    cx="0"
                    cy="0"
                    r="12"
                    fill="url(#co2Gradient)"
                    opacity="0.8"
                    stroke="#fff"
                    strokeWidth="0.5"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </circle>

                  <text
                    x="0"
                    y="3"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    CO₂
                  </text>
                  <text
                    x="40"
                    y="5"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn9abf5b1b"]?.PMCO21A2B3G?.currentValue ?? 0}{" "}
                    PPM
                  </text>
                </g>
              </Tooltip>

              {/* Humidity Indicator */}
              <Tooltip title="Weather Humidity">
                <g transform="translate(1500, 822)">
                  <path
                    d="M0,-10 C0,-10 8,0 8,5 C8,11 4,15 0,15 C-4,15 -8,11 -8,5 C-8,0 0,-10 0,-10"
                    fill="#1E88E5"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>

                  <path
                    d="M-4,7 Q-2,5 0,7 T4,7"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-4,7 Q-2,5 0,7 T4,7;M-4,7 Q-2,9 0,7 T4,7;M-4,7 Q-2,5 0,7 T4,7"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>

                  <text
                    x="35"
                    y="5"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn9abf5b1b"]?.PMWEATHUMID?.currentValue ?? 0} %
                  </text>
                </g>
              </Tooltip>

              {/* CO2 Indicator */}
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};

export default UpdatedScadaDesign;
