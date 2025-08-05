import { Handle, Position } from "@xyflow/react";
import { HiOutlineCollection } from "react-icons/hi";
import { GPIOIcon } from "../types";
import { NoImage } from "@/assets/images";

const StartNode = ({ data }: any) => {
  const Icon =
    data.componentId != null &&
    typeof data.componentId === "number" &&
    GPIOIcon[data.componentId as keyof typeof GPIOIcon]
      ? GPIOIcon[data.componentId as keyof typeof GPIOIcon]
      : NoImage;

  return (
    <div className="start-node">
      <div className="icon-container">
        {data.componentId ? (
          <Icon className="main-control-icon" />
        ) : (
          <HiOutlineCollection size={18} className="main-control-icon" />
        )}
      </div>
      <span className="node-label">{data.label}</span>
      <Handle
        type="source"
        position={Position.Bottom}
        className="node-handle"
      />
    </div>
  );
};

export default StartNode;
