interface WeatherDetailRowProps {
  label: string;
  value: string;
  isFirst?: boolean;
  isLast?: boolean;
}

const WeatherDetailRow: React.FC<WeatherDetailRowProps> = ({
  label,
  value,
  isFirst = false,
  isLast = false,
}) => {
  return (
    <div
      style={{
        display: "flex",
        backgroundColor: "#f5f5f5",
        borderTopLeftRadius: isFirst ? "8px" : 0,
        borderTopRightRadius: isFirst ? "8px" : 0,
        borderBottomLeftRadius: isLast ? "8px" : 0,
        borderBottomRightRadius: isLast ? "8px" : 0,
      }}
    >
      <p
        style={{
          paddingLeft: "50px",
          width: "60%",
          paddingTop: isFirst ? "12px" : "8px",
          paddingBottom: isLast ? "12px" : "8px",
          margin: 0,
          fontSize: "16px",
        }}
      >
        {label}
      </p>
      <p
        style={{
          paddingLeft: "10px",
          width: "40%",
          paddingTop: isFirst ? "12px" : "8px",
          paddingBottom: isLast ? "12px" : "8px",
          margin: 0,
          fontSize: "16px",
        }}
      >
        {value}
      </p>
    </div>
  );
};

export default WeatherDetailRow;
