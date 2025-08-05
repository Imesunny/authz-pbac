import Card from "@/components/ui/card";
import ControlCard from "@/pages/polyhouse/polyhouseDetails/Components/controls/controlCard";
import { Control } from "@/pages/polyhouse/types";
import { getTranslation } from "@/translation/i18n";
import { Empty } from "antd";
import { useEffect, useState } from "react";
import { Device } from "../types";
import "./style.scss";

const GpioControls = ({
  device,
  setStepTwoValues,
  controlsData,
}: {
  device: Device;
  setStepTwoValues: (p: { [k: string]: any }) => void;
  controlsData: any;
}) => {
  const [controls, setControls] = useState<Control[] | null>(null);
  const [editingValues, setEditingValues] = useState<{
    [k: string]: {
      isOn?: boolean | string | undefined;
      controlId: string;
      duration?: string | number | undefined;
    };
  }>();

  useEffect(() => {
    if (device.settings?.gpios) {
      const array: Control[] = [];
      Object.values(device.settings?.gpios)
        .flat()
        .forEach((gpio: any) => {
          const { control } = gpio;
          array.push(control);
        });

      setControls(array);
    }
  }, [device]);

  useEffect(() => {
    if (controlsData) {
      setEditingValues(controlsData);
    }
  }, [controlsData]);

  useEffect(() => {
    if (editingValues) {
      const values = Object.values(editingValues).flat();
      const array = values.map((value) => {
        let duration = 0;
        if (value.duration) {
          const durationArray = (value.duration as string).split(":");
          duration = (Number(durationArray[0]) * 3600 +
            Number(durationArray[1]) * 60 +
            Number(durationArray[2])) as number;
        }
        return {
          type: "AUTOMATION",
          isActive: true,
          config: {
            ...value,
            isOn: value.isOn && value.isOn === "ON" ? true : false,
            duration: duration,
          },
        };
      });

      setStepTwoValues({
        ...setStepTwoValues,
        AUTOMATION: array,
      });
    }
  }, [editingValues]);
  return (
    <div>
      {controls && controls.length > 0 ? (
        <div className="gpioCards">
          {controls.map((control) => {
            return (
              <div>
                <ControlCard
                  data={control}
                  isRuleAttached
                  editingValues={editingValues as any}
                  setEditingValues={setEditingValues}
                />
              </div>
            );
          })}
        </div>
      ) : (
        <Card>
          <span
            style={{
              color: "gray",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <Empty description={getTranslation("rule.controlsNotMapped")} />
          </span>
        </Card>
      )}
    </div>
  );
};

export default GpioControls;
