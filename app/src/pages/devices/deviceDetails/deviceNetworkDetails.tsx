import { useAppSelector } from "@/hooks/redux";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import { Device } from "../types";
import Fields from "@/utilities/fields/field";
import PasswordHideComponent from "@/utilities/passwordHideComponent";

function DeviceNetworkDetails() {
  const selectedDevice: Device | null = useAppSelector(
    DeviceSelectors.SelectSelectedDevice
  );
  return (
    <div>
      {selectedDevice?.networkDevice && (
        <div style={{ display: "flex", width: "100%" }}>
          <div style={{ flex: 1 }}>
            <Fields
              info={[
                {
                  label: "Dev EUI",
                  value: (
                    <p className="device-name">
                      {selectedDevice.networkDevice.devEUI
                        ? selectedDevice.networkDevice.devEUI
                        : "-"}
                    </p>
                  ),
                },
                {
                  label: "Join EUI",
                  value: selectedDevice.networkDevice.joinEUI || "-",
                },

                {
                  label: "App key",
                  value: selectedDevice.networkDevice.appKey ? (
                    <PasswordHideComponent
                      password={selectedDevice.networkDevice.appKey}
                      isShow={false}
                      message="Contact support to view the appKey"
                    />
                  ) : (
                    "-"
                  ),
                },
                {
                  label: "OTA pin",
                  value: selectedDevice.networkDevice.OTAPin ? (
                    <PasswordHideComponent
                      password={selectedDevice.networkDevice.OTAPin}
                      isShow={false}
                      message="Contact support to view the OTAPin"
                    />
                  ) : (
                    "-"
                  ),
                },
              ]}
            />
          </div>
          <div style={{ flex: 1 }}>
            <Fields
              info={[
                {
                  label: "App Google",
                  value: selectedDevice?.networkDevice?.ble?.appGoogle || "-",
                },

                {
                  label: "App IOS",
                  value: selectedDevice?.networkDevice?.ble?.appIOS || "-",
                },

                {
                  label: "AT pin",
                  value: selectedDevice?.networkDevice?.atPin ? (
                    <PasswordHideComponent
                      password={selectedDevice.networkDevice.atPin}
                      isShow={false}
                      message="Contact support to view the atPin"
                    />
                  ) : (
                    "-"
                  ),
                },
              ]}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default DeviceNetworkDetails;
