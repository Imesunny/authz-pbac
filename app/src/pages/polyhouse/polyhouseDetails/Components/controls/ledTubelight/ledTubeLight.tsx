const GlowingLedTubeLight = ({ isOn }: { isOn: boolean }) => {
  return (
    <div>
      <div className="grow-light-container">
        <div className="scene-container">
          {[1, 1, 1].map(() => (
            <div className="scene">
              <div className="light-arm-container">
                <div
                  className={`light-head ${isOn ? "glow-purple" : "glow-off"}`}
                >
                  <div className={`light-beam ${isOn ? "shine" : ""}`}></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GlowingLedTubeLight;
