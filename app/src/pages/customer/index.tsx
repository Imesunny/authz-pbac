import Button from "@/components/common/button";
import FullAlertError from "@/components/common/error/FullAlertError";
import Card from "@/components/ui/card";
import Table from "@/components/ui/table";
import routePaths from "@/config/routePaths";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import CustomerActions from "@/redux/customer/actions";
import CustomerSelectors from "@/redux/customer/selectors";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import { ReloadOutlined } from "@ant-design/icons";
import { TableProps } from "antd";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./style.scss";
import CustomerSidebar from "./CustomerSidebar";

const selectError = makeSelectErrorModel();

const columns: TableProps["columns"] = [
  {
    title: getTranslation("customer.companyName"),
    dataIndex: "name",
    render: (_, record) => {
      return record?.name || "-";
    },
  },
  {
    title: getTranslation("customer.contactName"),
    dataIndex: "ownerName",
    render: (_, record) => {
      return record?.ownerName || "-";
    },
  },
  {
    title: getTranslation("global.phoneNumber"),
    dataIndex: "phoneNumber",
    render: (_, record) => {
      return record?.phoneNumber || "-";
    },
  },
  {
    title: getTranslation("global.email"),
    dataIndex: "email",
    render: (_, record) => {
      return record?.email || "-";
    },
  },
];

const Customers = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const customerList = useAppSelector(
    CustomerSelectors.SelectDenormalizeCustomer
  );

  const error = useAppSelector((state) =>
    selectError(state, CustomerActions.REQUEST_CUSTOMER_FINISHED)
  );

  const loading = useAppSelector((state) =>
    requestingSelector(state, [CustomerActions.REQUEST_CUSTOMER])
  );

  const selectedCustomer = useAppSelector(
    CustomerSelectors.SelectSelectedCustomer
  );

  const handleInitCustomerRequest = () => {
    dispatch(CustomerActions.requestCustomer());
  };

  const onRow: any = (record: any) => {
    return {
      onClick: () => {
        dispatch(CustomerActions.selectCustomer(record));
      },
    };
  };

  useEffect(() => {
    if (customerList.length === 0) {
      handleInitCustomerRequest();
    }
  }, []);

  return (
    <div className="customer_list_details_container">
      <Card
        className="list_container"
        title={getTranslation("global.customers")}
        style={{
          width: !selectedCustomer ? "100%" : "calc( 100% - 350px)",
        }}
        extra={
          <div className="header_container">
            <Button
              className="refreshButton"
              onClick={handleInitCustomerRequest}
              loading={loading}
              icon={<ReloadOutlined />}
              label={""}
              type="default"
              data-testid="refresh-btn"
            />

            <Button
              label={getTranslation("customer.addCustomer")}
              onClick={() => {
                navigate(routePaths.customerCreate);
              }}
              style={{ padding: "0 20px" }}
            />
          </div>
        }
      >
        <FullAlertError error={error} />

        <Table
          columns={columns}
          dataSource={customerList}
          className="ant-border-space"
          onRow={onRow}
          loading={loading}
          pagination={{ pageSize: 8 }}
        />
      </Card>

      <CustomerSidebar />
    </div>
  );
};

export default Customers;
