import { Images } from "@/utilities/imagesPath";
import DosingUnitHeader from "./dosingUnitHeader";

const DosingUnitSidebar = () => {
  return (
    <>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          marginBottom: "20px",
        }}
      >
        <img src={Images.DEVICE} className="dosing-unit-onboarding-images" />
      </div>
      <DosingUnitHeader />
    </>
  );
};

export default DosingUnitSidebar;
