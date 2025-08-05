import { SaleOrderStatus } from "./type";

// Styles for the chips
const chipStyles: Record<SaleOrderStatus, React.CSSProperties> = {
  [SaleOrderStatus.OPEN]: { backgroundColor: "#4caf50", color: "white" }, // Green
  [SaleOrderStatus.OVERDUE]: { backgroundColor: "#2196f3", color: "white" }, // Blue
  [SaleOrderStatus.CLOSED]: { backgroundColor: "#f44336", color: "white" }, // Red
};

// Component for Status Chip
const StatusChip: React.FC<{ status: SaleOrderStatus }> = ({ status }) => {
  return (
    <span
      style={{
        ...chipStyles[status],
        padding: "5px 10px",
        borderRadius: "16px",
        fontSize: "12px",
        fontWeight: "bold",
      }}
    >
      {status.toUpperCase()}
    </span>
  );
};

export default StatusChip;
