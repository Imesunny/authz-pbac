import Button from "@/components/common/button";
import Modal from "@/components/ui/modal";
import { Flex, FormInstance } from "antd";
import { BiTargetLock } from "react-icons/bi";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  GoogleMap,
  MarkerF,
  Autocomplete,
  LoadScript,
} from "@react-google-maps/api";
import Input from "@/components/common/input";
import { getTranslation } from "@/translation/i18n";
import { GOOGLE_MAPS_API_KEY } from "@/config/config";

interface AddAddressProps {
  form: FormInstance;
  isRefresh: boolean;
}

const center = {
  lat: 18.5204,
  lng: 73.8567,
};

const AddAddress = ({ form, isRefresh }: AddAddressProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState<any>(null);
  const [map, setMap] = useState<any>(null);
  const [markerPosition, setMarkerPosition] = useState(center);
  const [currentMapCenter, setCurrentMapCenter] = useState(center); // Add this state for dynamic map center
  const [modalAddressValue, setModalAddressValue] = useState(""); // Add this state for modal input
  const mapRef = useRef<any>(null);
  const [isError, setIsError] = useState(false);
  const onLoad = useCallback(function callback(map: any) {
    mapRef.current = map;
    map.setZoom(30);
    setMap(map);
  }, []);
  const onUnmount = useCallback(function callback() {
    mapRef.current = null;
    setMap(null);
  }, []);
  const onClick = () => {
    // When opening the modal, initialize the modal address value from the form
    setModalAddressValue(form.getFieldValue("address") || "");

    // Check if lat/long are already set in the form
    const formLat = form.getFieldValue("lat");
    const formLng = form.getFieldValue("long");

    // If both lat and long are set, use them as the map center
    if (formLat && formLng) {
      const newCenter = {
        lat: parseFloat(formLat),
        lng: parseFloat(formLng),
      };
      setCurrentMapCenter(newCenter);
      setMarkerPosition(newCenter);
    } else {
      // Otherwise use the default center
      setCurrentMapCenter(center);
      setMarkerPosition(center);
    }

    setIsModalOpen(true);
  };
  const onClose = () => {
    setIsModalOpen(false);
  };

  const autocompleteRef = useRef<any>(null);
  const handlePlaceChanged = () => {
    const place = autocompleteRef.current.getPlace();
    if (place) {
      setSelectedPlace(place);
      map?.setCenter(place.geometry.location);
      const lat = place.geometry.location.lat();
      const lng = place.geometry.location.lng();
      const address = place.formatted_address;

      form.setFieldsValue({ address: address });
      form.setFields([
        {
          name: "lat",
          value: lat,
        },
        {
          name: "long",
          value: lng,
        },
      ]);
      setMarkerPosition({
        lat: lat,
        lng: lng,
      });
      setModalAddressValue(address); // Update modal address value
    }
  };
  const handleDragEnd = () => {
    if (mapRef.current) {
      const newCenter = mapRef.current.getCenter().toJSON();
      setMarkerPosition(newCenter);
      setCurrentMapCenter(newCenter); // Update the current map center

      // Perform reverse geocoding to get address from coordinates
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ location: newCenter }, (results, status) => {
        if (status === "OK" && results && results[0]) {
          const address = results[0].formatted_address;

          // Update the modal address state instead of directly manipulating DOM
          setModalAddressValue(address);

          // Update the form fields
          form.setFieldsValue({ address: address });
          form.setFields([
            {
              name: "lat",
              value: newCenter.lat,
            },
            {
              name: "long",
              value: newCenter.lng,
            },
          ]);

          setSelectedPlace({
            formatted_address: address,
            geometry: {
              location: {
                lat: () => newCenter.lat,
                lng: () => newCenter.lng,
              },
            },
          });
        }
      });
    }
  };
  const handleDrag = () => {
    if (mapRef.current) {
      const newCenter = mapRef.current.getCenter().toJSON();
      setMarkerPosition(newCenter);
    }
  };
  const hahdleOk = () => {
    form.setFields([
      {
        name: "lat",
        value: selectedPlace.geometry.location.lat(),
      },
      {
        name: "long",
        value: selectedPlace.geometry.location.lng(),
      },
    ]);
    setIsModalOpen(false);
  };

  useEffect(() => {
    const updatedError = form
      .getFieldsError()
      .some(
        (field) =>
          (field.name[0] === "lat" || field.name[0] === "long") &&
          field.errors.length > 0
      );

    setIsError(updatedError);
  }, [isRefresh]);
  return (
    <>
      <LoadScript
        googleMapsApiKey={GOOGLE_MAPS_API_KEY as string}
        libraries={["places"]}
      >
        <Flex
          style={{ width: "100%", position: "relative" }}
          className="auto-complete"
        >
          <Autocomplete
            onLoad={(autocomplete) => {
              autocompleteRef.current = autocomplete;
            }}
            onPlaceChanged={handlePlaceChanged}
          >
            <div>
              <div>
                <Input
                  label={getTranslation("global.address")}
                  name="address"
                  placeholder={getTranslation("global.addressPlaceholder")}
                  rules={[
                    {
                      required: true,
                      message: getTranslation("global.addressErrMsg"),
                    },
                  ]}
                />
                <Button
                  icon={<BiTargetLock />}
                  iconPosition="start"
                  style={{
                    width: "auto",
                    position: "absolute",
                    right: 15,
                    top: 38,
                    padding: 0,
                  }}
                  onClick={onClick}
                  type="link"
                  label={getTranslation("global.locate")}
                />
              </div>
              <div
                style={{
                  marginTop: "12px",
                  // padding: "8px 12px",
                  // backgroundColor: "#f5f5f5",
                  borderRadius: "6px",
                  display: "flex",
                  gap: "16px",
                  fontSize: "14px",
                  flexDirection: "column",
                }}
              >
                <div style={{ display: "flex", gap: "16px" }}>
                  <span
                    style={{
                      fontWeight: 500,
                      backgroundColor: "#f5f5f5",
                      padding: "8px 12px",
                      borderRadius: "4px",
                    }}
                  >
                    {getTranslation("farm.createFarm.addFarm.address.lat")}:{" "}
                    <span
                      style={{
                        color: form.getFieldError("lat").length
                          ? "#ff4d4f"
                          : "#1677ff",
                      }}
                    >
                      {form.getFieldValue("lat") ||
                        getTranslation(
                          "farm.createFarm.addFarm.address.notSet"
                        )}
                    </span>
                  </span>
                  <span
                    style={{
                      fontWeight: 500,
                      backgroundColor: "#f5f5f5",
                      padding: "8px 12px",
                      borderRadius: "4px",
                    }}
                  >
                    {getTranslation("farm.createFarm.addFarm.address.long")}:{" "}
                    <span
                      style={{
                        color: form.getFieldError("long").length
                          ? "#ff4d4f"
                          : "#1677ff",
                      }}
                    >
                      {form.getFieldValue("long") ||
                        getTranslation(
                          "farm.createFarm.addFarm.address.notSet"
                        )}
                    </span>
                  </span>
                </div>
              </div>

              <div>
                {isError && (
                  <div style={{ color: "#ff4d4f", fontSize: "12px" }}>
                    {getTranslation(
                      "farm.createFarm.addFarm.address.latLongErrorMsg"
                    )}
                  </div>
                )}
              </div>
            </div>
          </Autocomplete>
          <div style={{ display: "none" }}>
            <Input
              name="lat"
              rules={[{ required: true }]}
              value={form.getFieldValue("lat") || "-"}
            />
            <Input
              name="long"
              rules={[{ required: true }]}
              value={form.getFieldValue("long") || "-"}
            />
          </div>
        </Flex>
        <Modal
          onOk={hahdleOk}
          destroyOnClose
          title={getTranslation("global.address")}
          open={isModalOpen}
          // onClose={onClose}
          onCancel={onClose}
        >
          <Autocomplete
            onLoad={(autocomplete) => {
              autocompleteRef.current = autocomplete;
            }}
            onPlaceChanged={handlePlaceChanged}
          >
            <Input
              label={getTranslation("global.address")}
              placeholder={getTranslation("global.searchAddress")}
              value={modalAddressValue}
              onChange={(e) => setModalAddressValue(e.target.value)}
            />
          </Autocomplete>
          <div style={{ width: "100%", height: "400px" }}>
            <GoogleMap
              mapContainerStyle={{ width: "100%", height: "100%" }}
              center={currentMapCenter} // Use dynamic center instead of fixed center
              zoom={10}
              onLoad={onLoad}
              onUnmount={onUnmount}
              onDragEnd={handleDragEnd}
              onDrag={handleDrag}
              onZoomChanged={handleDrag}
            >
              <MarkerF position={markerPosition} />
            </GoogleMap>
          </div>
        </Modal>
      </LoadScript>
    </>
  );
};

export default AddAddress;
