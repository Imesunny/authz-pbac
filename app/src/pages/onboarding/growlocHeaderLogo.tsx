import { Images } from "@/utilities/imagesPath";

const GrowlocHeaderLogo = () => {
  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "flex-start",
          paddingTop: "1rem",
          paddingLeft: "1rem",
        }}
      >
        <img src={Images.LOGO} alt="Growloc Logo" className="growloc-logo" />
      </div>
    </div>
  );
};

export default GrowlocHeaderLogo;
