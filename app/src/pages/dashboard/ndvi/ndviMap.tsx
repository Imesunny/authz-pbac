import { useEffect, useState } from "react";
import { Card, Select, Spin } from "antd";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import DashboardSelectors from "@/redux/dashboard/dashboardSelector";
import DashboardActions from "@/redux/dashboard/action";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import { MapContainer, TileLayer, Polygon } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { LoadingOutlined } from "@ant-design/icons";
import { RocketOutlined, InfoCircleOutlined } from "@ant-design/icons";
import FullAlertError from "@/components/common/error/FullAlertError";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import { InfoMap } from "./infoMap";
import { IoMdArrowDropright } from "react-icons/io";
import Cloud from "@/components/ui/Cloud";

const selectError = makeSelectErrorModel();

const MapComponent = () => {
  const dispatch = useAppDispatch();
  const [polygonCoords, setPolygonCoords] = useState<
    google.maps.LatLngLiteral[]
  >([]);
  const [satelliteImage, setSatelliteImage] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<number | undefined>(
    undefined
  );
  const [ndviImages, setNdviImages] = useState<any[]>([]);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [hasMoreData, setHasMoreData] = useState<boolean>(true);
  const [isScroll, setIsScroll] = useState<boolean>(false);

  const layer: any = useAppSelector(DashboardSelectors.SelectLayer);

  const [selectedLayer, setSelectedLayer] = useState<string>("ndvi");

  const loading = useAppSelector((state) =>
    requestingSelector(state, [
      DashboardActions.REQUEST_POLYGON,
      DashboardActions.REQUEST_NDVI_IMAGES,
    ])
  );

  // const isLayerDataFetchLoading = useAppSelector((state) =>
  //   requestingSelector(state, [DashboardActions.REQUEST_LAYER_MAPPING])
  // );

  const polygon: any = useAppSelector(DashboardSelectors.SelectPolygon);

  const error = useAppSelector((state) =>
    selectError(state, DashboardActions.REQUEST_POLYGON_FINISHED)
  );

  const layerError = useAppSelector((state) =>
    selectError(state, DashboardActions.REQUEST_LAYER_MAPPING_FINISHED)
  );

  const mapErr = useAppSelector((state) =>
    selectError(state, DashboardActions.REQUEST_NDVI_IMAGES_FINISHED)
  );

  const map: any = useAppSelector(DashboardSelectors.SelectNdviMap);

  useEffect(() => {
    if (!map) {
      dispatch(DashboardActions.requestPolygon());
      dispatch(DashboardActions.requestNdviImages());
    }
  }, [map]);

  useEffect(() => {
    if (map && map.length > 0) {
      const latestImage = map[0];
      const statsUrl = latestImage?.stats?.[selectedLayer];
      dispatch(DashboardActions.requestLayerMapping(statsUrl));
    }
  }, [map]);

  useEffect(() => {
    if (polygon && map) {
      const { coordinates } = polygon.geo_json.geometry;
      setPolygonCoords(
        coordinates[0].map((coord: [number, number]) => ({
          lat: coord[1],
          lng: coord[0],
        }))
      );

      fetchSatelliteImage();
      fetchNDVIImageHistory();
    }
  }, [polygon, map]);

  const fetchNDVIImageHistory = async () => {
    setNdviImages(map);
    setHasMoreData(map && map.length > 0);
  };

  const fetchSatelliteImage = () => {
    if (map && map.length > 0) {
      const latestImage = map[0];

      setSatelliteImage(latestImage.tile.ndvi);
      setSelectedDate(latestImage.dt);
    }
  };

  const handleDateChange = (date: number) => {
    setSelectedDate(date);
    const selectedImage = ndviImages.find((img) => img.dt === date);
    if (selectedImage) {
      setSatelliteImage(selectedImage.tile?.[selectedLayer]);
      const statsUrl = selectedImage?.stats?.[selectedLayer];
      dispatch(DashboardActions.requestLayerMapping(statsUrl));
    }
  };

  const layerOptions = [
    { label: getTranslation("global.ndvi"), value: "ndvi" },
    { label: getTranslation("ndvi.evi"), value: "evi" },
    { label: getTranslation("ndvi.evi2"), value: "evi2" },
    { label: getTranslation("ndvi.nri"), value: "nri" },
    { label: getTranslation("ndvi.dswi"), value: "dswi" },
    { label: getTranslation("ndvi.ndwi"), value: "ndwi" },
  ];

  useEffect(() => {
    const dateSelector = document.querySelector(".dateSelector");
    if (dateSelector && isScroll) {
      dateSelector.scrollTo({
        left: dateSelector.scrollWidth,
        behavior: "smooth",
      });
    }
  }, [ndviImages.length]);

  const loadMoreData = () => {
    if (isLoadingMore || !hasMoreData) return;

    setIsLoadingMore(true);

    const oldestTimestamp =
      ndviImages.length > 0
        ? Math.min(...ndviImages.map((img) => img.dt))
        : Math.floor(Date.now() / 1000);

    const endTime = oldestTimestamp - 86400;
    const startTime = endTime - 86400 * 30;

    dispatch(
      DashboardActions.requestNdviImages(startTime, endTime, () => {
        setIsLoadingMore(false);
        setIsScroll(true);
      })
    );
  };

  return (
    <Card
      title={getTranslation("sidebar.cropHealth")}
      bordered={false}
      style={{ borderRadius: "10px" }}
      className="ndviMapContainer"
    >
      {error && <FullAlertError error={error} />}

      {mapErr && <FullAlertError error={mapErr} />}

      {loading && (
        <span style={{ display: "flex", justifyContent: "center" }}>
          <Spin indicator={<LoadingOutlined spin />} size="large" />
        </span>
      )}

      {polygon && map && (
        <div>
          {selectedLayer && InfoMap[selectedLayer] && (
            <div className="infoSection">
              <div className="infoHeader">
                <InfoCircleOutlined className="infoIcon" />
                <h3>{InfoMap[selectedLayer].title}</h3>
              </div>
              <p className="infoDescription">{InfoMap[selectedLayer].define}</p>
              <p className="infoReadTitle">How to read</p>
              <ul className="infoReadList">
                {InfoMap[selectedLayer].howToRead.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="mapFlexContainer">
            <div className="mapSection">
              <div className="mapWrapper">
                <MapContainer
                  center={[polygon.center[1], polygon.center[0]]}
                  zoom={16}
                  zoomControl={true}
                  whenReady={() => {
                    const map = (
                      document.querySelector(".leaflet-container") as any
                    )?.__leaflet_map__;
                    if (map && polygonCoords.length > 0) {
                      map.fitBounds(
                        polygonCoords.map((coord) => [coord.lat, coord.lng])
                      );
                    }
                  }}
                >
                  <TileLayer
                    url="https://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}"
                    maxZoom={50}
                    subdomains={["mt0", "mt1", "mt2", "mt3"]}
                  />

                  {satelliteImage && (
                    <TileLayer
                      url={satelliteImage}
                      maxZoom={20}
                      opacity={0.8}
                    />
                  )}

                  {polygonCoords.length > 0 && (
                    <Polygon
                      positions={polygonCoords.map((coord) => [
                        coord.lat,
                        coord.lng,
                      ])}
                      pathOptions={{
                        color: "green",
                        weight: 2,
                        fillOpacity: 0,
                      }}
                    />
                  )}
                </MapContainer>
              </div>

              <div className="dateNavigator">
                <div className="dateSelector">
                  {ndviImages.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => handleDateChange(image.dt)}
                      className={`dateButton ${
                        selectedDate === image.dt ? "active" : ""
                      }`}
                    >
                      <div className="dateLabel">
                        {new Date(image.dt * 1000).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </div>
                      <div className="imageInfo">
                        <p
                          className="dataIcon"
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "4px",
                          }}
                        >
                          <Cloud value={image.cl} color={"#0088ff"} />
                          <span
                            style={{
                              color: selectedDate === image.dt ? "#ffff" : "",
                              display: "flex",
                            }}
                          >
                            {image.cl}%
                          </span>
                        </p>
                        <span
                          className="dataIcon"
                          style={{
                            color: selectedDate === image.dt ? "#ffff" : "",
                            display: "flex",
                            alignItems: "center",
                            gap: "4px",
                          }}
                        >
                          <RocketOutlined /> {image.type}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
                {hasMoreData && (
                  <button
                    onClick={loadMoreData}
                    className="loadMoreButton"
                    disabled={isLoadingMore}
                  >
                    {isLoadingMore ? (
                      <Spin indicator={<LoadingOutlined spin />} size="small" />
                    ) : (
                      <IoMdArrowDropright size={20} />
                    )}
                  </button>
                )}
              </div>
            </div>
            <div className="ndviDetailsContainer">
              <div className="headerSection">
                <div className="layerLabel">
                  <span>{getTranslation("ndvi.layer")}</span>
                </div>
                <h3 className="ndviTitle">
                  <Select
                    value={selectedLayer}
                    onChange={(value) => {
                      setSelectedLayer(value);
                      const selectedImage = ndviImages.find(
                        (img) => img.dt === selectedDate
                      );
                      if (selectedImage) {
                        setSatelliteImage(selectedImage.tile?.[value]);
                        const statsUrl = selectedImage?.stats?.[value];
                        dispatch(
                          DashboardActions.requestLayerMapping(statsUrl)
                        );
                      }
                    }}
                    options={layerOptions}
                    style={{ width: "100%" }}
                  />
                </h3>
                {selectedDate && (
                  <div className="layerLabel">
                    {new Date(selectedDate * 1000).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </div>
                )}
              </div>

              {/* {isLayerDataFetchLoading ? (
                <span style={{ display: "flex", justifyContent: "center" }}>
                  <Spin indicator={<LoadingOutlined spin />} size="large" />
                </span>
              ) : ( */}
              <>
                {layerError ? (
                  <FullAlertError error={layerError} />
                ) : (
                  layer && (
                    <>
                      <div className="statsSection">
                        {[
                          {
                            label: getTranslation("global.max"),
                            value: layer.max,
                          },
                          {
                            label: getTranslation("global.mean"),
                            value: layer.mean,
                          },
                          {
                            label: getTranslation("global.median"),
                            value: layer.median,
                          },
                          {
                            label: getTranslation("global.min"),
                            value: layer.min,
                          },
                          {
                            label: getTranslation("global.deviation"),
                            value: layer.std,
                          },
                          {
                            label: getTranslation("global.num"),
                            value: layer.num,
                          },
                        ].map((item) => (
                          <div key={item.label} className="statItem">
                            <span>{item.label}</span>
                            <span>
                              {typeof item.value === "number" &&
                              item.label !== getTranslation("global.num")
                                ? item.value.toFixed(2)
                                : item.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </>
                  )
                )}
              </>
              {/* )} */}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};

export default MapComponent;
