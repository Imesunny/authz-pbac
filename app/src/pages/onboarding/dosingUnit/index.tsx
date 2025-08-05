// import { Images } from "@/utilities/imagesPath";
import "./style.scss";
// import { Divider } from "antd";
// import DosingUnitHeader from "./dosingUnitHeader";
import { Images } from "@/utilities/imagesPath";
import OnboardingLayout from "../onboardingLayout";
import DosingSteps from "./dosingSteps";

const DosingUnitOnboarding = () => {
  return (
    <OnboardingLayout
      title="Onboarding controller and dosing unit"
      deviceImage={Images.DEVICE}
      deviceName="Dosing unit"
      deviceDescription="A dosing unit automates nutrient and water management with EC and pH sensors. It has 24 GPIO pins to control devices and can be managed via ERP software for easy remote operation."
    >
      <DosingSteps />
    </OnboardingLayout>
  );
};

export default DosingUnitOnboarding;
