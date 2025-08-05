import SideBar from "@/components/ui/sidebar";
import { getTranslation } from "@/translation/i18n";
import Fields from "@/utilities/fields/field";
import { Divider, Drawer } from "antd";
import { IoClose } from "react-icons/io5";
import EditableNurseryField from "./editableNurseryField";
import { useAppSelector } from "@/hooks/redux";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import {
  numberValidator,
  nurseryGerminationType,
  nurseryType,
  wateringType,
} from "@/pages/farm/CreateFarm/const";
import "../Zones/style.scss";

function NurserySideBar({
  isSidebarOpen,
  setIsSidebarOpen,
  availableWidth,
}: {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (k: boolean) => void;
  availableWidth?: number;
}) {
  const selectedNursery = useAppSelector(
    PolyhouseSelectors.SelectSelectedNursery
  );
  const selectedPolyhouse = useAppSelector(
    PolyhouseSelectors.SelectSelectedPolyhouse
  );
  const fields = [
    {
      label: `${getTranslation("global.name")}`,
      value: (
        <EditableNurseryField
          fieldName="name"
          value={selectedNursery?.name}
          nurseryId={selectedNursery?.nurseryId}
          polyhouseId={selectedPolyhouse?.polyhouseId}
        >
          {selectedNursery?.name}
        </EditableNurseryField>
      ),
    },

    {
      label: `${getTranslation(
        "farm.createFarm.polyhouse.nursery.nurseryType"
      )}`,
      value: (
        <EditableNurseryField
          fieldName="type"
          value={selectedNursery?.type}
          nurseryId={selectedNursery?.nurseryId}
          polyhouseId={selectedPolyhouse?.polyhouseId}
          udf={{
            options: nurseryType,
            onlyFromLov: true,
            listOfValues: nurseryType,
          }}
          type="string"
        >
          {selectedNursery?.type}
        </EditableNurseryField>
      ),
    },
    {
      label: `${getTranslation("farm.createFarm.polyhouse.nursery.area")}`,
      value: (
        <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
          <div>
            <EditableNurseryField
              fieldName="area"
              isParseField
              customValidator={numberValidator}
              value={selectedNursery?.area}
              nurseryId={selectedNursery?.nurseryId}
              polyhouseId={selectedPolyhouse?.polyhouseId}
            >
              <div>{selectedNursery?.area}</div>
            </EditableNurseryField>
          </div>
          <p style={{ fontSize: "10px" }}>{getTranslation("global.sqMeter")}</p>
        </div>
      ),
    },

    {
      label: `${getTranslation(
        "farm.createFarm.polyhouse.nursery.germinationType"
      )}`,
      value: (
        <EditableNurseryField
          fieldName="germinationType"
          value={selectedNursery?.germinationType}
          nurseryId={selectedNursery?.nurseryId}
          polyhouseId={selectedPolyhouse?.polyhouseId}
          udf={{
            options: nurseryGerminationType,
            onlyFromLov: true,
            listOfValues: nurseryGerminationType,
          }}
          type="string"
        >
          {selectedNursery?.germinationType}
        </EditableNurseryField>
      ),
    },

    {
      label: `${getTranslation(
        "polyhouse.polyhouseDetails.nurseries.germinationArea"
      )}`,
      value: (
        <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
          <div>
            <EditableNurseryField
              fieldName="germinationArea"
              isParseField
              customValidator={numberValidator}
              value={selectedNursery?.germinationArea}
              nurseryId={selectedNursery?.nurseryId}
              polyhouseId={selectedPolyhouse?.polyhouseId}
            >
              <div>{selectedNursery?.germinationArea}</div>
            </EditableNurseryField>
          </div>
          <p style={{ fontSize: "10px" }}>{getTranslation("global.sqMeter")}</p>
        </div>
      ),
    },
    {
      label: `${getTranslation(
        "farm.createFarm.polyhouse.nursery.wateringType"
      )}`,
      value: (
        <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
          <div>
            <EditableNurseryField
              fieldName="wateringType"
              value={selectedNursery?.wateringType}
              nurseryId={selectedNursery?.nurseryId}
              polyhouseId={selectedPolyhouse?.polyhouseId}
              udf={{
                options: wateringType,
                onlyFromLov: true,
                listOfValues: wateringType,
              }}
              type="string"
            >
              <div>{selectedNursery?.wateringType}</div>
            </EditableNurseryField>
          </div>
        </div>
      ),
    },
  ];

  const NurserySlider = ({ width }: { width: number }) => (
    <SideBar
      isResponsive
      isOpen={isSidebarOpen}
      width={width}
      style={{ overflow: "auto", maxHeight: `${window.innerHeight - 80}px` }}
    >
      <div
        style={{
          padding: "20px 20px",
          width: "100%",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <h3>{getTranslation("nursery.sidebar.nurseryDetails")}</h3>
          <IoClose
            size={20}
            className="close-icon"
            onClick={() => setIsSidebarOpen(false)}
          />
        </div>
        <Divider
          style={{
            margin: "10px 0px",
          }}
        />
        {availableWidth && availableWidth < 922 ? (
          <div className="zone-responsive-sidebar">
            <Fields
              info={fields}
              style={{ display: "flex", flexDirection: "column" }}
            />
          </div>
        ) : (
          <div className="zone-sidebar">
            <Fields info={fields} />
          </div>
        )}
      </div>
    </SideBar>
  );
  return (
    <div>
      {availableWidth && availableWidth < 922 ? (
        <div className="zone-responsive-sidebar">
          <Drawer
            title={false}
            placement="right"
            closable={false}
            onClose={() => setIsSidebarOpen(false)}
            visible={isSidebarOpen}
            key={"right"}
            width={300}
            className={`drawer-sidebar zone-responsive-sidebar`}
          >
            {NurserySlider({ width: 300 })}
          </Drawer>
        </div>
      ) : (
        <div className="zone-sidebar">{NurserySlider({ width: 350 })}</div>
      )}
    </div>
  );
}

export default NurserySideBar;
