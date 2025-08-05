import { Steps } from "antd";

const RouterStepper = ({ current }: { current: number }) => {
  return (
    <div style={{ margin: "20px 0px" }}>
      <Steps
        current={current}
        items={[
          {
            title: "Power on",
          },
          {
            title: "Connect to internet",
          },
          {
            title: "Verify connection",
          },
        ]}
      />
    </div>
  );
};

export default RouterStepper;
