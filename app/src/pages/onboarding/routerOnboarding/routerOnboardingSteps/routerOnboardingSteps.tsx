import { useState } from "react";
import RouterStepper from "./routerStepper";
import PowerOnStep from "./Steps/powerOnStep";
import ConnectToInternet from "./Steps/connectToInternetStep";
// import Button from "@/components/common/button";
import VerifyConnectionStep from "./Steps/verifyConnectionStep";

const stepperNames = {
  POWER_ON: "Power on",
  CONNECT_TO_INTERNET: "Connect to internet",
  VERFY_CONNECTION: "Verify connection",
};

const stepper = {
  [stepperNames.POWER_ON]: 0,
  [stepperNames.CONNECT_TO_INTERNET]: 1,
  [stepperNames.VERFY_CONNECTION]: 2,
};

const RouterOnboardingSteps = () => {
  const [current, setCurrent] = useState(0);

  return (
    <div className="router-onboarding-steps">
      {/* <h2>Onboarding steps</h2> */}

      <RouterStepper current={current} />

      {
        {
          [stepper[stepperNames.POWER_ON]]: (
            <PowerOnStep setCurrent={setCurrent} current={current} />
          ),
          [stepper[stepperNames.CONNECT_TO_INTERNET]]: (
            <ConnectToInternet setCurrent={setCurrent} current={current} />
          ),
          [stepper[stepperNames.VERFY_CONNECTION]]: <VerifyConnectionStep />,
        }[current]
      }
    </div>
  );
};

export default RouterOnboardingSteps;
