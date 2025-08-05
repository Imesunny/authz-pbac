import { useAppSelector } from "@/hooks/redux";
import FarmSelectors from "@/redux/farm/farmSelectors";
import DashboardPolyhouseCard from "./dashboardPolyhouseCard";
import { Polyhouse } from "@/pages/polyhouse/types";
import DashboardActions from "@/redux/dashboard/action";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";

const selectError = makeSelectErrorModel();

const DashboardPolyhouse = () => {
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId)
  );

  const isFarmTypeOpen = selectedFarm && selectedFarm?.farmType === "OPEN";

  const error = useAppSelector((state) =>
    selectError(state, DashboardActions.REQUEST_POLYHOUSE_SENSORS_FINISHED)
  );

  const loading = useAppSelector((state) =>
    requestingSelector(state, [DashboardActions.REQUEST_POLYHOUSE_SENSORS])
  );

  return (
    <div style={{ marginTop: "10px" }}>
      {error && <FullAlertError error={error} />}
      {!error &&
        !loading &&
        selectedFarmId &&
        selectedFarm &&
        selectedFarm.polyhouses.map((polyhouse: Polyhouse) => (
          <DashboardPolyhouseCard
            polyhouse={polyhouse}
            isFarmTypeOpen={isFarmTypeOpen}
          />
        ))}
    </div>
  );
};

export default DashboardPolyhouse;
