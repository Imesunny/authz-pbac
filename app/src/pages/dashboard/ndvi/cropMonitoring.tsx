import Card from "@/components/ui/card";
// import Camera from "@/pages/polyhouse/polyhouseDetails/Components/camera";
import { getTranslation } from "@/translation/i18n";
import constructionImage from "@/assets/images/under-contruction.png";

function CropMonitoring() {
  return (
    <div>
      <Card
        title={getTranslation("sidebar.cropMonitoring")}
        bordered={false}
        style={{ borderRadius: "10px" }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem",
            textAlign: "center",
            backgroundColor: "#f5f5f5",
          }}
        >
          <img
            src={constructionImage}
            alt="Under Development"
            style={{
              maxWidth: "400px",
              marginBottom: "1.5rem",
              opacity: 0.9,
            }}
          />
          <h3
            style={{
              fontSize: "1.5rem",
              fontWeight: 600,
              marginBottom: "1rem",
              color: "#4a4a4a",
            }}
          >
            Coming Soon!
          </h3>
          <p
            style={{
              fontSize: "1rem",
              color: "#808080",
              maxWidth: "500px",
              lineHeight: "1.5",
            }}
          >
            Our developers are working hard on this feature. It will be
            available for you soon!
          </p>
        </div>
      </Card>
    </div>
  );
}

export default CropMonitoring;
