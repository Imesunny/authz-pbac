import OnboardingActions from "@/redux/onboarding/action";
import OnboardingSelector from "@/redux/onboarding/onboardSelector";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import router1 from "../../../assets/images/onboarding/router/router1.jpg";
import OnboardingLayout from "../onboardingLayout";
import RouterOnboardingSteps from "./routerOnboardingSteps/routerOnboardingSteps";
import "./style.scss";

const RouterOnboarding = () => {
  const param = useParams();
  const dispatch = useDispatch();
  const selectedBundle = useSelector(OnboardingSelector.SelectDevices);
  const selectedDevice = useSelector(OnboardingSelector.SelectSelectedDevice);

  useEffect(() => {
    if (!selectedBundle)
      dispatch(OnboardingActions.requestDevices(param.bundleId));
  }, [selectedBundle]);

  useEffect(() => {
    if (!selectedDevice)
      dispatch(OnboardingActions.requestDevice(param.deviceId));
  }, [selectedDevice]);

  return (
    <OnboardingLayout
      title="Onboarding Internet Gateway"
      deviceImage={router1}
      deviceName="Internet Gateway"
      deviceDescription="An Internet Gateway for LoRaWAN is a bridge between LoRa-enabled devices and the internet. It receives data from LoRaWAN end nodes, processes it, and forwards it to a network server via Wi-Fi, Ethernet, or cellular connectivity. This enables long-range, low-power communication for IoT applications like smart agriculture, industrial monitoring, and smart cities."
    >
      <RouterOnboardingSteps />
    </OnboardingLayout>
  );
};

export default RouterOnboarding;
