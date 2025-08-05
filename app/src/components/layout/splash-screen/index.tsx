import { Images } from "@/utilities/imagesPath";
import "./style.scss";

const SplashScreen = () => {
  return (
    <div className="splash-screen">
      <img src={Images.LOGO} alt="logo" className="logo" />
    </div>
  );
};

export default SplashScreen;
