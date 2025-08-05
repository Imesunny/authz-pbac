import { useEffect, useRef, useState } from "react";
import { Tooltip } from "antd";

interface EllipsisedNameProps {
  name: string;
  width: string;
  style?: React.CSSProperties;
}

const EllipsisedName = ({ name, width, style }: EllipsisedNameProps) => {
  const [isEllipsised, setIsEllipsised] = useState(false);
  const [isPopUpVisible, setIsPopUPVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTimeout(() => {
      if (ref.current) {
        setIsEllipsised(ref.current.offsetWidth < ref.current.scrollWidth);
      }
    }, 500);
  }, [name]);

  const onMouseOver = () => {
    if (isEllipsised) setIsPopUPVisible(true);
  };

  const onMouseLeave = () => {
    setIsPopUPVisible(false);
  };
  return (
    <Tooltip title={name} visible={isPopUpVisible}>
      <div
        style={{
          width,
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          overflow: "hidden",
          lineHeight: "1.5",
          textAlign: "left",
          ...style,
        }}
        ref={ref}
        onMouseEnter={onMouseOver}
        onMouseLeave={onMouseLeave}
      >
        {name}
      </div>
    </Tooltip>
  );
};

export default EllipsisedName;
