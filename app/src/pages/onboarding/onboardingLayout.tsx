import Header from "@/components/layout/Header";
import Card from "@/components/ui/card";
import { useState } from "react";
import "./style.scss";

interface OnboardingLayoutProps {
  deviceImage: string | undefined;
  deviceName: string;
  deviceDescription: string;
  title: string;
  children: React.ReactNode;
}

const OnboardingLayout: React.FC<OnboardingLayoutProps> = ({
  deviceImage,
  deviceName,
  deviceDescription,
  title,
  children,
}) => {
  const [visible, setVisible] = useState(false);

  const toggleSidebar = () => {
    setVisible(!visible);
  };

  return (
    <div className="onboarding-layout-container">
      <Header isFarmHide isLogo toggleSidebar={toggleSidebar} />
      <div className="onboarding-layout-content">
        <div className="onboarding-layout-content-left">
          <div className="onboarding-image">
            <img src={deviceImage} alt="device" className="image" />
          </div>

          <div>
            <p className="device-name">{deviceName}</p>
            <p className="device-description">{deviceDescription}</p>
          </div>
        </div>
        <Card className="onboarding-layout-content-right" title={title}>
          {children}
        </Card>
      </div>
    </div>
  );
};

export default OnboardingLayout;
