import MapComponent from "./ndviMap";
import NDVIHistory from "./ndviHistory";
import "../style.scss";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import DashboardSelectors from "@/redux/dashboard/dashboardSelector";
import { useEffect, useState } from "react";
import DashboardActions from "@/redux/dashboard/action";
import Card from "@/components/ui/card";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { DatePicker, Spin } from "antd";
import { LoadingOutlined } from "@ant-design/icons";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FullAlertError from "@/components/common/error/FullAlertError";
import FarmActions from "@/redux/farm/action";
import FarmSelectors from "@/redux/farm/farmSelectors";
import { getTranslation } from "@/translation/i18n";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
const selectError = makeSelectErrorModel();

const NdviComponent = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const NDVIHistroyData = useAppSelector(DashboardSelectors.SelectNdviHistory);

  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(() => {
    const start = dayjs().subtract(1, "month");
    const end = dayjs().subtract(30, "minutes");

    return start.isAfter(end) ? end.subtract(1, "month") : start;
  });

  const [endDate, setEndDate] = useState<dayjs.Dayjs | null>(
    dayjs().subtract(30, "minutes")
  );

  const farmLoading = useAppSelector((state) =>
    requestingSelector(state, [FarmActions.REQUEST_FARMS])
  );

  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId)
  );
  const isNDVIEnabled = selectedFarm && selectedFarm?.isNDVIEnabled;

  const getUnixTimestamps = () => {
    const start = startDate ? startDate.unix() : null;
    const end = endDate ? endDate.unix() : null;
    return { start, end };
  };

  useEffect(() => {
    if (selectedFarmId) {
      const { start, end } = getUnixTimestamps();

      if (start && end) {
        dispatch(DashboardActions.requestNdviHistoricalData(start, end));
      } else {
        dispatch(DashboardActions.requestNdviHistoricalData());
      }
    }
  }, [selectedFarmId, startDate, endDate]);

  const loading = useAppSelector((state) =>
    requestingSelector(state, [DashboardActions.REQUEST_NDVI_HISTORICAL_DATA])
  );

  const error = useAppSelector((state) =>
    selectError(state, DashboardActions.REQUEST_NDVI_HISTORICAL_DATA_FINISHED)
  );

  useEffect(() => {
    if (!isNDVIEnabled) navigate("/");
  }, [isNDVIEnabled]);

  return (
    <div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          gap: "10px",
        }}
      >
        {farmLoading && !selectedFarmId && (
          <span style={{ display: "flex", justifyContent: "center" }}>
            <Spin indicator={<LoadingOutlined spin />} size="large" />
          </span>
        )}

        {!farmLoading && selectedFarmId && (
          <div>
            <MapComponent />

            <div className="ndviHistoryContainer" style={{ marginTop: "20px" }}>
              <Card
                bordered={false}
                title={getTranslation("ndvi.historical")}
                style={{ borderRadius: "10px" }}
              >
                <div
                  style={{ display: "flex", gap: "10px", alignItems: "center" }}
                >
                  <DatePicker
                    value={startDate}
                    onChange={(date) => setStartDate(date)}
                    format="DD MMM YY"
                    placeholder="Start Date"
                    disabledDate={(current) => {
                      const today = dayjs();
                      const oneYearAgo = today.subtract(1, "year");

                      if (endDate) {
                        return (
                          current &&
                          (current.isAfter(endDate, "day") ||
                            current.isAfter(today, "day") ||
                            current.isBefore(oneYearAgo, "day"))
                        );
                      }
                      return (
                        current &&
                        (current.isAfter(today, "day") ||
                          current.isBefore(oneYearAgo, "day"))
                      );
                    }}
                  />
                  <DatePicker
                    value={endDate}
                    onChange={(date) => setEndDate(date)}
                    format="DD MMM YY"
                    placeholder="End Date"
                    disabledDate={(current) => {
                      // Disable dates before startDate and after today
                      const today = dayjs();
                      if (startDate) {
                        return (
                          current &&
                          (current.isBefore(startDate, "day") ||
                            current.isAfter(today, "day"))
                        );
                      }
                      return current && current.isAfter(today, "day");
                    }}
                  />
                </div>
                {error && (
                  <div style={{ marginTop: "10px" }}>
                    <FullAlertError error={error} />
                  </div>
                )}

                {loading && (
                  <span
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      marginTop: "20px",
                      height: "200px",
                      alignItems: "center",
                      width: "100%",
                    }}
                  >
                    <Spin indicator={<LoadingOutlined spin />} size="large" />
                  </span>
                )}

                {!error && !loading && NDVIHistroyData && <NDVIHistory />}
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NdviComponent;
