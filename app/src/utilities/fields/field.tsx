import React from "react";
import "./style.scss";

interface FieldItem {
  label: string;
  value: any;
}

interface FieldsProps {
  info: FieldItem[];
  style?: React.CSSProperties;
  fieldStyle?: React.CSSProperties;
  valueStyle?: React.CSSProperties;
  fieldClassName?: string;
  className?: string;
}

const Fields: React.FC<FieldsProps> = ({
  info,
  style,
  className,
  fieldStyle = {},
  fieldClassName,
  valueStyle = {},
}) => {
  return (
    <div
      className={`info-list ${className ? className : ""}`}
      style={{ ...style }}
    >
      {info.map((item, index) => (
        <div key={`${item.label}_${index}`} className="info-item" style={style}>
          <div
            className={`label ${fieldClassName ? fieldClassName : ""}`}
            style={fieldStyle}
          >
            {item.label}:
          </div>
          <div
            className={`value ${fieldClassName ? fieldClassName : ""}`}
            style={{ ...fieldStyle, ...valueStyle }}
          >
            {item.value}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Fields;
