import SideBar from "@/components/ui/sidebar";
import { getTranslation } from "@/translation/i18n";
import EditableZoneField from "./editableZoneFields";
import { useAppSelector } from "@/hooks/redux";
import PolyhouseSelectors from "@/redux/polyhouse/polyhouseSelectors";
import Fields from "@/utilities/fields/field";
import { IoClose } from "react-icons/io5";
import { ColorPicker, Divider, Drawer } from "antd";
import {
  numberValidator,
  nutrientDosing,
  wateringType,
  zoneSystemType,
} from "@/pages/farm/CreateFarm/const";
import "./style.scss";

const ZoneSideBar = ({
  isSidebarOpen,
  setIsSidebarOpen,
  availableWidth,
}: {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (k: boolean) => void;
  availableWidth?: number;
}) => {
  const selectedZone = useAppSelector(PolyhouseSelectors.SelectSelectedZone);
  const selectedPolyhouse = useAppSelector(
    PolyhouseSelectors.SelectSelectedPolyhouse
  );

  const fields = [
    {
      label: `${getTranslation("global.name")}`,
      value: (
        <EditableZoneField
          fieldName="name"
          value={selectedZone?.name}
          zoneId={selectedZone?.zoneId}
          polyhouseId={selectedPolyhouse?.polyhouseId}
        >
          {selectedZone?.name}
        </EditableZoneField>
      ),
    },
    {
      label: `${getTranslation("farm.createFarm.polyhouse.zone.systemType")}`,
      value: (
        <EditableZoneField
          fieldName="systemType"
          value={selectedZone?.systemType}
          zoneId={selectedZone?.zoneId}
          polyhouseId={selectedPolyhouse?.polyhouseId}
          udf={{
            options: zoneSystemType,
            onlyFromLov: true,
            listOfValues: zoneSystemType,
          }}
          type="string"
        >
          {selectedZone?.systemType}
        </EditableZoneField>
      ),
    },
    {
      label: `${getTranslation("polyhouse.polyhouseDetails.zones.zoneArea")}`,
      value: (
        <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
          <div>
            <EditableZoneField
              fieldName="area"
              label="area"
              value={selectedZone?.area}
              zoneId={selectedZone?.zoneId}
              polyhouseId={selectedPolyhouse?.polyhouseId}
              isParseField
              customValidator={numberValidator}
            >
              <div>{selectedZone?.area}</div>
            </EditableZoneField>
          </div>
          <p style={{ fontSize: "10px" }}>{getTranslation("global.sqMeter")}</p>
        </div>
      ),
    },

    {
      label: `${getTranslation(
        "polyhouse.polyhouseDetails.zones.growingArea"
      )}`,
      value: (
        <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
          <div>
            <EditableZoneField
              fieldName="growingArea.area"
              label="area"
              value={selectedZone?.growingArea?.area}
              zoneId={selectedZone?.zoneId}
              polyhouseId={selectedPolyhouse?.polyhouseId}
              isParseField
              customValidator={numberValidator}
              isGrowing
            >
              <div>{selectedZone?.growingArea?.area}</div>
            </EditableZoneField>
          </div>
          <p style={{ fontSize: "10px" }}>{getTranslation("global.sqMeter")}</p>
        </div>
      ),
    },

    {
      label: `${getTranslation("farm.createFarm.polyhouse.zone.rowCount")}`,
      value: (
        <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
          <div>
            <EditableZoneField
              fieldName="growingArea.rowCount"
              label="rowCount"
              value={selectedZone?.growingArea?.rowCount}
              zoneId={selectedZone?.zoneId}
              polyhouseId={selectedPolyhouse?.polyhouseId}
              isParseField
              customValidator={numberValidator}
              isGrowing
            >
              <div>{selectedZone?.growingArea?.rowCount}</div>
            </EditableZoneField>
          </div>
        </div>
      ),
    },

    {
      label: `${getTranslation("polyhouse.polyhouseDetails.zones.rowSpacing")}`,
      value: (
        <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
          <div>
            <EditableZoneField
              fieldName="growingArea.rowSpacing"
              label="rowSpacing"
              value={selectedZone?.growingArea?.rowSpacing}
              zoneId={selectedZone?.zoneId}
              polyhouseId={selectedPolyhouse?.polyhouseId}
              isParseField
              customValidator={numberValidator}
              isGrowing
            >
              <div>{selectedZone?.growingArea?.rowSpacing}</div>
            </EditableZoneField>
          </div>
          <p style={{ fontSize: "10px" }}>{getTranslation("global.mm")}</p>
        </div>
      ),
    },

    {
      label: `${getTranslation(
        "polyhouse.polyhouseDetails.zones.plantSpacing"
      )}`,
      value: (
        <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
          <div>
            <EditableZoneField
              fieldName="growingArea.plantSpacing"
              label="plantSpacing"
              value={selectedZone?.growingArea?.plantSpacing}
              zoneId={selectedZone?.zoneId}
              polyhouseId={selectedPolyhouse?.polyhouseId}
              isParseField
              customValidator={numberValidator}
              isGrowing
            >
              <div>{selectedZone?.growingArea?.plantSpacing}</div>
            </EditableZoneField>
          </div>
          <p style={{ fontSize: "10px" }}>{getTranslation("global.mm")}</p>
        </div>
      ),
    },

    {
      label: `${getTranslation(
        "farm.createFarm.polyhouse.zone.plantCountPerRow"
      )}`,
      value: (
        <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
          <div>
            <EditableZoneField
              fieldName="growingArea.plantCountPerRow"
              label="plantCountPerRow"
              value={selectedZone?.growingArea?.plantCountPerRow}
              zoneId={selectedZone?.zoneId}
              polyhouseId={selectedPolyhouse?.polyhouseId}
              isParseField
              customValidator={numberValidator}
              isGrowing
            >
              <div>{selectedZone?.growingArea?.plantCountPerRow}</div>
            </EditableZoneField>
          </div>
        </div>
      ),
    },

    {
      label: `${getTranslation(
        "farm.createFarm.polyhouse.zone.nutrientDosing"
      )}`,
      value: (
        <EditableZoneField
          fieldName="growingArea.nutrientDosing"
          label="nutrientDosing"
          value={selectedZone?.growingArea?.nutrientDosing}
          zoneId={selectedZone?.zoneId}
          polyhouseId={selectedPolyhouse?.polyhouseId}
          udf={{
            options: nutrientDosing,
            onlyFromLov: true,
            listOfValues: nutrientDosing,
          }}
          type="string"
        >
          {selectedZone?.growingArea?.nutrientDosing}
        </EditableZoneField>
      ),
    },

    {
      label: `${getTranslation("farm.createFarm.polyhouse.zone.wateringType")}`,
      value: (
        <EditableZoneField
          fieldName="growingArea.wateringType"
          label="wateringType"
          value={selectedZone?.growingArea?.wateringType}
          zoneId={selectedZone?.zoneId}
          polyhouseId={selectedPolyhouse?.polyhouseId}
          udf={{
            options: wateringType,
            onlyFromLov: true,
            listOfValues: wateringType,
          }}
          type="string"
        >
          {selectedZone?.growingArea?.wateringType}
        </EditableZoneField>
      ),
    },

    {
      label: `Color`,
      value: (
        <EditableZoneField
          fieldName="color"
          label="color"
          value={selectedZone?.color}
          zoneId={selectedZone?.zoneId}
          polyhouseId={selectedPolyhouse?.polyhouseId}
          type="color"
        >
          <ColorPicker
            disabled
            defaultValue={selectedZone?.color || "transparent"}
            size="small"
            showText={false}
            disabledAlpha={true}
            presets={[]}
            panelRender={(panel) => panel}
          />
        </EditableZoneField>
      ),
    },
  ];

  const ZoneSidler = ({ width }: { width: number }) => (
    <SideBar
      isResponsive
      isOpen={isSidebarOpen}
      width={width}
      style={{ overflow: "auto", maxHeight: "100%" }}
    >
      <div
        style={{
          padding: "20px 20px",
          width: "100%",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <h3>{getTranslation("zone.sidebar.zoneDetails")}</h3>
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
            {ZoneSidler({ width: 300 })}
          </Drawer>
        </div>
      ) : (
        <div className="zone-sidebar">{ZoneSidler({ width: 350 })}</div>
      )}
    </div>
  );
};

export default ZoneSideBar;
