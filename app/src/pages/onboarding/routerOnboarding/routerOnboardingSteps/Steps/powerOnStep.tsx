import Button from "@/components/common/button";
import router2 from "../../../../../assets/images/onboarding/router/router2.jpg";
import { Divider } from "antd";

const PowerOnStep = ({
  setCurrent,
  current,
}: {
  setCurrent: (current: number) => void;
  current: number;
}) => {
  const steps = [
    {
      content: `Plug the router into a power socket and press the power button to turn it on.`,
      image: router2,
    },
    {
      content: `Look for lights on the router. A green or blue light usually means it's powered on`,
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

export default PowerOnStep;
