// import DosingUnitSidebar from "./dosingUnitSidebar";

const DosingUnitHeader = () => {
  return (
    <div style={{ display: "flex", gap: "10px" }}>
      {/* <div className="dosing-unit-image-header">
        <DosingUnitSidebar />
      </div> */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {/* <h1>Dosing unit</h1> */}
        <h2>Dosing unit</h2>
        <p style={{ color: "gray" }}>
          A dosing unit automates nutrient and water management with EC and pH
          sensors. It has 24 GPIO pins to control devices and can be managed via
          ERP software for easy remote operation.
        </p>
      </div>
    </div>
  );
};

export default DosingUnitHeader;
