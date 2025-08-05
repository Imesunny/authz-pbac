import Button from "@/components/common/button";
import FullAlertError from "@/components/common/error/FullAlertError";
import Card from "@/components/ui/card";
import Table from "@/components/ui/table";
import routePaths from "@/config/routePaths";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FarmSelectors from "@/redux/farm/farmSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import SaleActions from "@/redux/sale/actions";
import SalesSelectors from "@/redux/sale/selectors";
import { getTranslation } from "@/translation/i18n";
import { LONG_DATE_FORMAT } from "@/utilities/time";
import { ReloadOutlined } from "@ant-design/icons";
import { TableProps } from "antd";
import moment from "moment";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../customer/style.scss";
import SaleSidebar from "./SaleSidebar";
import StatusChip from "./saleStatusChip";
import { sale } from "./type";

const columns: TableProps["columns"] = [
  {
    title: getTranslation("global.customer"),
    dataIndex: "customer",
    render: (_, record) => {
      return record.customer?.name || "-";
    },
  },
  {
    title: getTranslation("sale.paymentReceived"),
    dataIndex: "paymentReceived",
    render: (_, record) => {
      return record.paymentReceived ? "Yes" : "Not yet";
    },
  },
  {
    title: getTranslation("sale.orderDate"),
    dataIndex: "orderDate",
    render: (_, record) => {
      return record.orderDate
        ? moment(record.orderDate).format(LONG_DATE_FORMAT)
        : "-";
    },
  },
  {
    title: getTranslation("sale.shipmentDate"),
    dataIndex: "shipmentDate",
    render: (_, record) => {
      return record.shipmentDate
        ? moment(record.shipmentDate).format(LONG_DATE_FORMAT)
        : "-";
    },
  },
  {
    title: getTranslation("sale.saleStatus"),
    dataIndex: "status",
    render: (_, record) => {
      return record?.status ? <StatusChip status={record.status} /> : "-";
    },
  },
];

const selectError = makeSelectErrorModel();

const Sales = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const saleList = useAppSelector(SalesSelectors.SelectDenormalizeSale);
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const error = useAppSelector((state) =>
    selectError(state, SaleActions.REQUEST_SALE_FINISHED)
  );

  const selectedSale = useAppSelector(SalesSelectors.SelectSelectedSale);

  const loading = useAppSelector((state) =>
    requestingSelector(state, [SaleActions.REQUEST_SALE])
  );

  const handleInitSaleRequest = () => {
    dispatch(SaleActions.requestSale());
  };

  const onRow: any = (record: sale) => {
    return {
      onClick: () => {
        dispatch(SaleActions.selectSale(record));
      },
    };
  };

  useEffect(() => {
    if (selectedFarmId) {
      if (saleList.length === 0) handleInitSaleRequest();
      else {
        const isSalesAreOfSameFarmId = saleList.find(
          (sale: sale) => sale.farmId === selectedFarmId
        );
        if (!isSalesAreOfSameFarmId) handleInitSaleRequest();
      }
    }
  }, [selectedFarmId]);

  return (
    <div className="customer_list_details_container">
      <Card
        className="list_container"
        style={{
          width: !selectedSale ? "100%" : "calc( 100% - 350px)",
        }}
        title={getTranslation("sale.sales")}
        extra={
          <div className="header_container">
            <Button
              className="refreshButton"
              onClick={handleInitSaleRequest}
              loading={loading}
              icon={<ReloadOutlined />}
              type="default"
              data-testid="refresh-btn"
            />

            <Button
              label={getTranslation("sale.addSale")}
              onClick={() => {
                navigate(routePaths.salesCreate);
              }}
              style={{ padding: "0 20px" }}
            />
          </div>
        }
      >
        <FullAlertError error={error} />

        <Table
          columns={columns}
          dataSource={saleList}
          className="ant-border-space"
          onRow={onRow}
          loading={loading}
          pagination={{ pageSize: 8 }}
        />
      </Card>

      <SaleSidebar />
    </div>
  );
};

export default Sales;
