import Button from "@/components/common/button";
import router2 from "../../../../../assets/images/onboarding/router/router2.jpg";
import { Divider } from "antd";

const ConnectToInternet = ({
  setCurrent,
  current,
}: {
  setCurrent: (current: number) => void;
  current: number;
}) => {
  const steps = [
    {
      content: `Use a cable to connect the router to your internet source (like a modem)`,
      image: router2,
    },
    {
      content: `Ensure the connection light on the router is steady or blinking, indicating it's connected`,
      image: router2,
    },
  ];

  return (
    <div>
      {steps.map((step, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "5px",
            marginTop: "5px",
          }}
        >
          <h3>Step - {i + 1}</h3>
          <p style={{ color: "gray" }}>{step.content}</p>
          <img src={step.image} alt="image" className="stepper-image" />

          {steps.length !== i + 1 && (
            <Divider
              style={{
                margin: "10px 0px",
              }}
            />
          )}
        </div>
      ))}

      <div className="router-steps-buttons">
        <Button
          onClick={() => {
            setCurrent(current + 1);
          }}
          label={"Next"}
          style={{ width: "10rem" }}
        />
      </div>
    </div>
  );
};

export default ConnectToInternet;
