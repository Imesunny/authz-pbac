import FullAlertError from "@/components/common/error/FullAlertError";
import { useAppSelector } from "@/hooks/redux";
import { Nursery, Zone } from "@/pages/farm/types";
import { Control, Polyhouse } from "@/pages/polyhouse/types";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import PolyhouseActions from "@/redux/polyhouse/action";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import { getTranslation } from "@/translation/i18n";
import { Card, Empty } from "antd";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ControlCard from "./controlCard";
import Fan from "./fan";
import LEDTubeLight from "./ledTubelight";
import "./style.scss";
import WaterPump from "./waterPump";

export const ComponentRender = {
  1: WaterPump,
  4: Fan,
  12: LEDTubeLight,
};

const selectError = makeSelectErrorModel();

const Controls = () => {
  const { nurseryId, zoneId, polyhouseId } = useParams();

  const [controls, setControls] = useState<Control[]>([]);

  const selectedPolyhouse: Polyhouse = useAppSelector(
    PolyhouseSelectors.SelectSelectedPolyhouse
  );
  const selectedZone: Zone = useAppSelector(
    PolyhouseSelectors.SelectSelectedZone
  );
  const selectedNursery: Nursery = useAppSelector(
    PolyhouseSelectors.SelectSelectedNursery
  );

  const error = useAppSelector((state) =>
    selectError(state, PolyhouseActions.UPDATE_CONTROL_VALUE_FINISHED)
  );

  useEffect(() => {
    if (nurseryId) {
      setControls(selectedNursery.controls as Control[]);
    }
    if (zoneId) {
      setControls(selectedZone.controls as Control[]);
    }
    if (polyhouseId && !nurseryId && !zoneId) {
      setControls(selectedPolyhouse.controls as Control[]);
    }
  }, [selectedPolyhouse, selectedNursery, selectedZone]);

  return (
    <div>
      <FullAlertError error={error} />
      {controls.length > 0 ? (
        <div className="controls-container">
          {controls.map((control) => {
            return <ControlCard data={control} />;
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
            <Empty description={getTranslation("global.controlsNotMapped")} />
          </span>
        </Card>
      )}
    </div>
  );
};

export default Controls;
