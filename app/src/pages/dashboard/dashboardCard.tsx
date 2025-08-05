import Card from "@/components/ui/card";
import "./style.scss";
interface DashboardCardProps {
  name: string | React.ReactElement;
  Icon: any;
  value: string | number;
}

const DashboardCard = ({ name, Icon, value }: DashboardCardProps) => {
  return (
    <div>
      <Card title={name}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {/* <div className="dashboardHeaderIcon">
            <div className="dashboardIcon">
            </div>
          </div> */}
          <Icon className="dashboardIcon" />
          <div className="dashboardHeaderValue">{value}</div>
        </div>
      </Card>
    </div>
  );
};

export default DashboardCard;
