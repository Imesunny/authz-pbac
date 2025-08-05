import routePaths from "@/config/routePaths";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { NetworkDeviceStatusType } from "@/pages/onboarding/utilities";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import PolyhouseActions from "@/redux/polyhouse/action";
import Fields from "@/utilities/fields/field";
import { Images } from "@/utilities/imagesPath";
import { GoogleMap, MarkerF, useLoadScript } from "@react-google-maps/api";
import { Tag } from "antd";
import moment from "moment";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Device, ZoneType } from "../types";
import "./style.scss";
import { DeviceType } from "../utills";
import "./style.scss";
import FarmSelectors from "@/redux/farm/farmSelectors";
import { getTranslation } from "@/translation/i18n";

export const DeviceImage = {
  [DeviceType.DOSING_TYPE]: Images.ONBOARD_DEVICE_SENSOR,
  [DeviceType.STANDALONE_TYPE]: Images.DEVICE,
  [DeviceType.WEATHER_STATION]: Images.WEATHER_STATION,
  [DeviceType.EXTERNAL_DOSING_UNIT]: Images.EXTERNAL_DOSING,
  [DeviceType.CAMERA_UNIT]: Images.CAMERA,
  [DeviceType.WATER_FLOW_METER]: Images.WATER_FLOW_METER,
  [DeviceType.WATER_PRESSURE_SENSOR]: Images.WATER_PRESSURE_SENSOR,
};

const DeviceHeader = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const selectedDevice: Device | null = useAppSelector(
    DeviceSelectors.SelectSelectedDevice
  );
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId || "")
  );

  const isFarmTypeOpen = selectedFarm && selectedFarm?.farmType === "OPEN";

  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(
    null
  );

  // const center = {
  //   lat: 18.5204,
  //   lng: 73.8567,
  // };

  const libraries: "places"[] = ["places"];
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY as string,
    libraries,
  });

  const handleLocationRedirect = () => {
    if (!selectedDevice?.zone?.type) return;

    const isPolyhouse = ZoneType.POLYHOUSE === selectedDevice?.zone?.type;
    const isFarm = ZoneType.FARM === selectedDevice?.zone?.type;

    dispatch(PolyhouseActions.setSelectedPolyhouse(null));
    dispatch(PolyhouseActions.setSelectedZone(null));
    dispatch(PolyhouseActions.setSelectedNursery(null));

    if (isFarm) {
      navigate(
        routePaths.farmDetails.replace(":farmId", selectedDevice?.zone?.zoneId)
      );
    } else {
      navigate(
        isPolyhouse
          ? isFarmTypeOpen
            ? routePaths.plotDetails.replace(
                ":polyhouseId",
                selectedDevice?.zone?.polyhouseId
              )
            : routePaths.polyhouseDetails.replace(
                ":polyhouseId",
                selectedDevice?.zone?.polyhouseId
              )
          : isFarmTypeOpen
          ? routePaths[
              (selectedDevice?.zone?.type?.toLowerCase() +
                "Details") as keyof typeof routePaths
            ]
              .replace("polyhouse", "plot")
              .replace(":polyhouseId", selectedDevice?.zone?.polyhouseId)
              .replace(
                `:${selectedDevice?.zone?.type?.toLowerCase()}Id`,
                selectedDevice?.zone?.zoneId
              )
          : routePaths[
              (selectedDevice?.zone?.type?.toLowerCase() +
                "Details") as keyof typeof routePaths
            ]
              .replace(":polyhouseId", selectedDevice?.zone?.polyhouseId)
              .replace(
                `:${selectedDevice?.zone?.type?.toLowerCase()}Id`,
                selectedDevice?.zone?.zoneId
              )
      );
    }
  };

  useEffect(() => {
    if (
      selectedDevice &&
      selectedDevice?.location?.lat &&
      selectedDevice?.location?.long
    ) {
      setLocation({
        lat: selectedDevice.location.lat,
        lng: selectedDevice.location.long,
      });
    }
  }, [selectedDevice]);

  return (
    <div>
      {selectedDevice && (
        <div className="device-header-container">
          <div className="device-details">
            <img
              src={DeviceImage[selectedDevice.type]}
              style={{ height: "150px", width: "150px", borderRadius: "4px" }}
            />

            <div>
              <Fields
                info={[
                  {
                    label: getTranslation("global.name"),
                    value: (
                      <p className="device-name">
                        {selectedDevice.deviceName
                          ? selectedDevice.deviceName.toLowerCase()
                          : "-"}
                      </p>
                    ),
                  },
                  {
                    label: getTranslation("device.version"),
                    value: selectedDevice.version,
                  },
                  {
                    label: getTranslation("device.hardwareVersion"),
                    value: selectedDevice.networkDevice.hardwareVersion || "-",
                  },
                  {
                    label: "Firmware version",
                    value: selectedDevice.networkDevice.firmwareVersion || "-",
                  },
                  {
                    label: getTranslation("device.serialNumber"),
                    value: selectedDevice.manufacturingDetails.serialNumber,
                  },
                ]}
              />
            </div>
            <div>
              <Fields
                info={[
                  {
                    label: getTranslation("device.status"),
                    value: (
                      <div style={{ display: "flex", alignItems: "center" }}>
                        <Tag
                          color={
                            selectedDevice?.networkDevice?.status === "ONLINE"
                              ? "success"
                              : "error"
                          }
                        >
                          {selectedDevice?.networkDevice?.status}
                        </Tag>
                        <div
                          className={`dot ${
                            selectedDevice?.networkDevice?.status ===
                            NetworkDeviceStatusType.ONLINE
                              ? "green-dot"
                              : "red-dot"
                          } red-dot`}
                        />
                      </div>
                    ),
                  },
                  {
                    label: getTranslation("device.installationDate"),
                    value: selectedDevice?.installationDetails?.installedDate
                      ? moment(
                          selectedDevice.installationDetails.installedDate *
                            1000
                        ).format("DD-MM-YYYY")
                      : "-",
                  },
                  {
                    label: getTranslation("global.location"),
                    value: selectedDevice?.zone?.name ? (
                      <p className="link" onClick={handleLocationRedirect}>
                        {" "}
                        {selectedDevice?.zone?.name}
                      </p>
                    ) : (
                      // <Link
                      //   to={
                      //     selectedDevice?.zone?.type
                      //       ? ZoneType.POLYHOUSE === selectedDevice?.zone?.type
                      //         ? routePaths.polyhouseDetails.replace(
                      //             ":polyhouseId",
                      //             selectedDevice?.zone?.polyhouseId
                      //           )
                      //         : routePaths[
                      //             (selectedDevice?.zone?.type?.toLowerCase() +
                      //               "Details") as keyof typeof routePaths
                      //           ]
                      //             .replace(
                      //               ":polyhouseId",
                      //               selectedDevice?.zone?.polyhouseId
                      //             )
                      //             .replace(
                      //               `:${selectedDevice?.zone?.type?.toLowerCase()}Id`,
                      //               selectedDevice?.zone?.zoneId
                      //             )
                      //       : ""
                      //   }
                      //   className="link"
                      // >
                      //
                      // </Link>
                      "-"
                    ),
                  },
                  {
                    label: "Manufacturer",
                    value: selectedDevice.manufacturingDetails.manufacturer,
                  },
                  {
                    label: "Manufactured Date",
                    value: selectedDevice?.manufacturingDetails
                      ?.manufacturedDate
                      ? moment(
                          selectedDevice.manufacturingDetails.manufacturedDate *
                            1000
                        ).format("DD-MM-YYYY")
                      : "-",
                  },
                ]}
              />
            </div>
          </div>

          {location && isLoaded && !loadError && (
            <div className="map-container">
              <GoogleMap
                mapContainerStyle={{
                  width: "100%",
                  height: "100%",
                }}
                center={location}
                zoom={25}
              >
                <MarkerF position={location} />
              </GoogleMap>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DeviceHeader;
