import DashboardCard from "./dashboardCard";
// import PolyhouseIcon from "../../assets/images/dashbord/polyhouse.svg";

import "./style.scss";
import FullAlertError from "@/components/common/error/FullAlertError";
// import { CURRENCY, CURRENCY_SYMBOL } from "@/config/consts";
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
import "./style.scss";
import AdditionalCards from "./additionalCards";
import {
  AlarmIcon,
  DeviceIcon,
  FarmUtilizationIcon,
  NurseryIcon,
  OverdueTaskIcon,
  PlantHouseIcon,
  PlotIcon,
  ZoneIcon,
} from "@/assets/images/dashbord/dashboardIcons";

const selectError = makeSelectErrorModel();

const DashboardHeader = () => {
  const navigate = useNavigate();
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId)
  );

  const isFarmTypeOpen = selectedFarm && selectedFarm?.farmType === "OPEN";
  const farmMetrics = useAppSelector(DashboardSelectors.SelectFarmMetrics);
  // const farmCost = useAppSelector(DashboardSelectors.SelectFarmCost);

  const error = useAppSelector((state) =>
    selectError(state, DashboardActions.REQUEST_FARM_METRICS_FINISHED)
  );

  const loading = useAppSelector((state) =>
    requestingSelector(state, [DashboardActions.REQUEST_FARM_METRICS])
  );

  const dashboardCards: {
    name: string;
    icon: any;
    backendId: string;
    url?: string;
  }[] = [
    {
      name: isFarmTypeOpen
        ? getTranslation("global.plots")
        : getTranslation("global.polyhouses"),

      icon: isFarmTypeOpen ? PlotIcon : PlantHouseIcon,
      backendId: "polyhouses",
      url: isFarmTypeOpen ? routePaths.plot : routePaths.polyhouse,
    },
    // {
    //   name: getTranslation("global.reservoirs"),
    //   icon: ReservoirIcon,
    //   backendId: "reservoirs",
    //   url: routePaths.reservoirs,
    // },
    {
      name: getTranslation("global.zones"),
      icon: ZoneIcon,
      backendId: "zones",
      url: isFarmTypeOpen ? routePaths.plotZones : routePaths.zones,
    },
    {
      name: getTranslation("global.nurseries"),
      icon: NurseryIcon,
      backendId: "nurseries",
      url: routePaths.nurseries,
    },

    // {
    //   name: getTranslation("dashboard.availableInventory"),
    //   icon: InventoryIcon,
    //   backendId: "availableInventory",
    //   url: routePaths.inventory,
    // },

    {
      name: getTranslation("dashboard.alarms"),
      icon: AlarmIcon,
      backendId: "alarms",
    },

    {
      name: getTranslation("dashboard.overdueTasks"),
      icon: OverdueTaskIcon,
      backendId: "overdueTasks",
      url: routePaths.tasks,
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
    <div>
      {error && <FullAlertError error={error} />}
      {loading && (
        <span style={{ display: "flex", justifyContent: "center" }}>
          <Spin indicator={<LoadingOutlined spin />} size="large" />
        </span>
      )}
      {!loading && farmMetrics && (
        <div>
          {selectedFarmId && selectedFarmId === "fm80d707f3" && (
            <AdditionalCards />
          )}
          <div className="dashboardCards">
            {isFarmTypeOpen
              ? dashboardCards
                  .filter((card) => card.backendId !== "nurseries")
                  .map((dashboardCard) => (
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
                  ))
              : dashboardCards.map((dashboardCard) => (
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

            <div
              onClick={() => {
                handleOnClick(routePaths.devices);
              }}
              style={{ cursor: "pointer" }}
            >
              <DashboardCard
                name={getTranslation("global.devices")}
                value={selectedFarm?.deviceIds?.length || 0}
                Icon={DeviceIcon}
              />
            </div>
            {/* <DashboardCard
            name={getTranslation("dashboard.expectedHarvestRevenue")}
            Icon={HarvestRevenueIcon}
            value={
              farmCost?.expectedHarvestRevenue?.total
                ? `${CURRENCY_SYMBOL} ${(
                    farmCost?.expectedHarvestRevenue?.total as number
                  ).toFixed(2)}`
                : 0
            }
          />
          <DashboardCard
            name={getTranslation("dashboard.inventoryCost")}
            Icon={InventoryIcon}
            value={
              farmCost?.inventoryCost?.total
                ? `${CURRENCY_SYMBOL} ${(
                    farmCost?.inventoryCost?.total as number
                  ).toFixed(2)}`
                : 0
            }
          />
          <DashboardCard
            name={getTranslation("dashboard.saleRevenue")}
            Icon={SaleCostIcon}
            value={
              farmCost?.saleRevenue?.total
                ? `${CURRENCY} ${(
                    farmCost?.saleRevenue?.total as number
                  ).toFixed(2)}`
                : 0
            }
          /> */}
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardHeader;
