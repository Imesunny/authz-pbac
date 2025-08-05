/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState } from "react";
import GpioPinConfigrationModal from "./gpioPinConfigrationModal";
import EllipsisedName from "@/utilities/ellipsisedName";
import { chunkArray } from "./index";

interface GpioPinConfigrationProps {
  pinConfigrations: { [k: string]: string | boolean }[];
  setPinConfigrations: (value: { [k: string]: string | boolean }[]) => void;
}

const GpioPinConfigration = ({
  pinConfigrations,
  setPinConfigrations,
}: GpioPinConfigrationProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [selectedPin, setSelectedPin] = useState<{
    [k: string]: string | boolean;
  } | null>(null);

  const handleModalDone = (values: { [k: string]: string | boolean }) => {
    const updatedPinConfigrations = pinConfigrations.map((pinConfigration) => {
      if (selectedPin && pinConfigration.name === selectedPin.name) {
        return {
          ...pinConfigration,
          ...values,
        };
      }

      return pinConfigration;
    });
    setPinConfigrations(updatedPinConfigrations);
    setIsModalOpen(false);
    setSelectedPin(null);
  };

  const handleModalCancel = () => {
    setIsModalOpen(false);
  };

  const handelOnClick = (pin: { [k: string]: string | boolean }) => {
    setSelectedPin(pin);
    setIsModalOpen(true);
  };

  const chunkedPins = chunkArray(pinConfigrations, 6);

  return (
    <div>
      <GpioPinConfigrationModal
        unconfigratedPins={[]}
        gpioPin={selectedPin}
        isModalOpen={isModalOpen}
        handleModalDone={handleModalDone}
        handleCancel={handleModalCancel}
      />
      <div className="dosing-unit-grid-container">
        {chunkedPins &&
          chunkedPins.map((row, rowIndex) => (
            <div key={rowIndex} className="dosing-unit-grid-row">
              {row.map((pin) => (
                <span key={String(pin.name)} className="dosing-unit-grid-item">
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "85px",
                      height: "85px",
                      boxShadow: "rgba(149, 157, 165, 0.2) 0px 8px 24px",
                      cursor: "pointer",
                      backgroundColor: pin.componentId
                        ? "rgba(0, 199, 30, 0.4)"
                        : "#e1e1e1",
                    }}
                    onClick={() => handelOnClick(pin)}
                  >
                    <EllipsisedName
                      name={pin.label ? String(pin.label) : String(pin.name)}
                      width="80px"
                      style={{
                        textAlign: "center",
                        color: "black",
                        fontSize: "16px",
                      }}
                    />
                  </div>
                </span>
              ))}
            </div>
          ))}
      </div>
    </div>
  );
};

export default GpioPinConfigration;
