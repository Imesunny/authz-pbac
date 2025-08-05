import FullAlertError from "@/components/common/error/FullAlertError";
import { CURRENCY, CURRENCY_SYMBOL } from "@/config/consts";
import routePaths from "@/config/routePaths";
import { useAppSelector } from "@/hooks/redux";
import DashboardActions from "@/redux/dashboard/action";
import DashboardSelectors from "@/redux/dashboard/dashboardSelector";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FarmSelectors from "@/redux/farm/farmSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import { LoadingOutlined } from "@ant-design/icons";
import { Spin } from "antd";
import { useNavigate } from "react-router-dom";
import DashboardCard from "../dashboardCard";
import "../style.scss";
import {
  AvailableInventoryIcon,
  HarvestRevenueIcon,
  InventoryIcon,
  SaleCostIcon,
} from "@/assets/images/reports/reportsIcon";
import { FarmUtilizationIcon } from "@/assets/images/dashbord/dashboardIcons";

const selectError = makeSelectErrorModel();

const ReportCards = () => {
  const navigate = useNavigate();
  const farmMetrics = useAppSelector(DashboardSelectors.SelectFarmMetrics);
  const farmCost = useAppSelector(DashboardSelectors.SelectFarmCost);
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId)
  );

  const error = useAppSelector((state) =>
    selectError(state, DashboardActions.REQUEST_FARM_METRICS_FINISHED)
  );

  const loading = useAppSelector((state) =>
    requestingSelector(state, [DashboardActions.REQUEST_FARM_METRICS])
  );

  const reportCards: {
    name: string;
    icon: any;
    backendId: string;
    url?: string;
  }[] = [
    {
      name: getTranslation("dashboard.availableInventory"),
      icon: AvailableInventoryIcon,
      backendId: "availableInventory",
      url: routePaths.inventory,
    },

    {
      name: getTranslation("dashboard.farmUtilization"),
      icon: FarmUtilizationIcon,
      backendId: "farmUtilization",
    },
  ];

  const handleOnClick = (url: string) => {
    if (url.includes(":polyhouseId") && selectedFarm.polyhouses.length === 1) {
      navigate(
        url.replace(":polyhouseId", selectedFarm.polyhouses[0].polyhouseId)
      );
    } else if (!url.includes(":polyhouseId")) {
      navigate(url);
    }
  };
  return (
    <div style={{ marginBottom: "20px" }}>
      {error && <FullAlertError error={error} />}
      {loading && (
        <span style={{ display: "flex", justifyContent: "center" }}>
          <Spin indicator={<LoadingOutlined spin />} size="large" />
        </span>
      )}
      {!loading && farmMetrics && !error && (
        <div className="dashboardCards">
          <div style={{ cursor: "pointer" }}>
            <DashboardCard
              name={getTranslation("dashboard.expectedHarvestRevenue")}
              Icon={HarvestRevenueIcon}
              value={
                farmCost?.expectedHarvestRevenue?.total
                  ? `${CURRENCY_SYMBOL} ${farmCost?.expectedHarvestRevenue?.total}`
                  : 0
              }
            />
          </div>
          <div style={{ cursor: "pointer" }}>
            <DashboardCard
              name={getTranslation("dashboard.inventoryCost")}
              Icon={InventoryIcon}
              value={
                farmCost?.inventoryCost?.total
                  ? `${CURRENCY_SYMBOL} ${farmCost?.inventoryCost?.total}`
                  : 0
              }
            />
          </div>
          <div style={{ cursor: "pointer" }}>
            <DashboardCard
              name={getTranslation("dashboard.saleRevenue")}
              Icon={SaleCostIcon}
              value={
                farmCost?.saleRevenue?.total
                  ? `${CURRENCY} ${farmCost?.saleRevenue?.total}`
                  : 0
              }
            />
          </div>

          {farmMetrics &&
            reportCards.map((dashboardCard) => (
              <div
                key={dashboardCard.name}
                onClick={() => {
                  if (dashboardCard.url) handleOnClick(dashboardCard.url);
                }}
                style={{ cursor: "pointer" }}
              >
                <DashboardCard
                  name={dashboardCard.name}
                  Icon={dashboardCard.icon}
                  value={farmMetrics[dashboardCard.backendId]}
                />
              </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default ReportCards;
