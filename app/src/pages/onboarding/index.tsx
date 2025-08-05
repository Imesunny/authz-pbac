/* eslint-disable no-constant-condition */
import OnboardingSelector from "@/redux/onboarding/onboardSelector";
import { useSelector } from "react-redux";
import GrowlocHeaderLogo from "./growlocHeaderLogo";
import OnboardingPage from "./onboardingPage";
import "./style.scss";
import VerifyQR from "./verifyQR";

const GrowlocWelcomePage = () => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const isQRVerify = useSelector(OnboardingSelector.SelectIsQrVerify);

  return (
    <div>
      <GrowlocHeaderLogo />
      <div className="onboarding-container">
        <div className="onboarding-header">
          <h3>Let's get your farm connected</h3>
        </div>

        {!isQRVerify ? <VerifyQR /> : <OnboardingPage />}
      </div>
    </div>
  );
};

export default GrowlocWelcomePage;
