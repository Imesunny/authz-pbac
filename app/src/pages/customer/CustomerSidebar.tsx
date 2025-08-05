import Button from "@/components/common/button";
import FullAlertError from "@/components/common/error/FullAlertError";
import { useForm } from "@/components/common/form";
import Card from "@/components/ui/card";
import SideBar from "@/components/ui/sidebar";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import CustomerActions from "@/redux/customer/actions";
import CustomerSelectors from "@/redux/customer/selectors";
import { removeByActionType } from "@/redux/error/errorAction";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import { hasFieldErrors } from "@/utilities/formUtils";
import { CloseOutlined, DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { Divider, Dropdown, Empty, Flex, Popconfirm, Space, theme } from "antd";
import { cloneDeep } from "lodash";
import React, { useEffect, useState } from "react";
import { BsThreeDots } from "react-icons/bs";
import AddAddresModal from "./AddAddresModal";
import CustomerDetails from "./CustomerDetails";
import "./style.scss";
import { address } from "./types";

const { useToken } = theme;
const selectError = makeSelectErrorModel();

const CustomerSidebar = () => {
  const [addressForm] = useForm();
  const dispatch = useAppDispatch();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDeleteMenuOpen, setIsDeleteMenuOpen] = useState(false);
  const { token } = useToken();
  const [form] = useForm();
  const contentStyle: React.CSSProperties = {
    backgroundColor: token.colorBgElevated,
    borderRadius: token.borderRadiusLG,
    boxShadow: token.boxShadowSecondary,
  };

  const [addresses, setAddresses] = useState<address[]>([]);

  const [isOpenAddAddressModal, setIsOpenAddAddressModal] = useState(false);
  const [updateAddressId, setUpdateAddressId] = useState<null | number>();
  const [addressId, setAddressId] = useState<null | string>();

  const selectedCustomer = useAppSelector(
    CustomerSelectors.SelectSelectedCustomer
  );

  const loading = useAppSelector((state) =>
    requestingSelector(state, [
      CustomerActions.CREATE_CUSTOMER,
      CustomerActions.UPDATE_CUSTOMER,
    ])
  );

  const updateCustomerError = useAppSelector((state) =>
    selectError(state, CustomerActions.UPDATE_CUSTOMER_FINISHED)
  );
  const deleteCustomerError = useAppSelector((state) =>
    selectError(state, CustomerActions.DELETE_CUSTOMER_FINISHED)
  );
  const deleteCustomerLoading = useAppSelector((state) =>
    requestingSelector(state, [CustomerActions.DELETE_CUSTOMER])
  );

  const updateFieldsError = useAppSelector((state) =>
    CustomerSelectors.SelectUpdateCustomerFieldErrors(state, [
      CustomerActions.UPDATE_CUSTOMER_FINISHED,
    ])
  );

  const closeSidebar = () => {
    dispatch(CustomerActions.unSelectCustomer());
    dispatch(removeByActionType(CustomerActions.DELETE_CUSTOMER_FINISHED));
    dispatch(removeByActionType(CustomerActions.UPDATE_CUSTOMER_FINISHED));
  };

  const deleteCustomer = () => {
    dispatch(CustomerActions.deleteCustomer(selectedCustomer?.id));
  };

  const onAddressSubmit = (values: any) => {
    let addressList = [...addresses];

    if (typeof updateAddressId === "number") {
      addressList[updateAddressId] = { ...values, id: addressId };
    } else {
      addressList = [...addressList, values];
    }

    const payload = cloneDeep(selectedCustomer);
    payload.addresses = addressList;
    setAddresses(addressList);

    dispatch(
      CustomerActions.updateCustomer({
        id: selectedCustomer.id,
        payload,
        onModalClose: () => {
          setUpdateAddressId(null);
          setAddressId(null);
          setIsOpenAddAddressModal(false);
        },
      })
    );
  };

  const handleEditAddress = (address: address, id: number) => {
    setUpdateAddressId(id);
    setIsOpenAddAddressModal(true);

    addressForm.setFieldsValue({
      area: address.area,
      pinCode: address.pinCode,
      state: address.state,
      city: address.city,
      type: address.type,
    });

    setIsDeleteMenuOpen(false);
  };

  const deleteAddress = (id: string) => {
    let addressList = [...addresses];

    addressList = addressList.filter((address) => address.id !== id);

    const payload = cloneDeep(selectedCustomer);
    payload.addresses = addressList;
    setAddresses(addressList);

    dispatch(
      CustomerActions.updateCustomer({
        id: selectedCustomer.id,
        payload,
      })
    );
  };

  useEffect(() => {
    if (selectedCustomer?.addresses) {
      setAddresses(selectedCustomer.addresses);
    }
  }, [selectedCustomer]);

  return (
    <SideBar
      isResponsive
      isOpen={!!selectedCustomer}
      width="500px"
      style={{
        maxHeight: "calc(100dvh - 100px)",
        overflow: "auto",
        height: "100%",
      }}
    >
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "10px 20px",
          }}
        >
          <p style={{ fontSize: "18px", fontWeight: 600 }}>
            {getTranslation("customer.customerDetails")}
          </p>
          <Flex gap={10}>
            <Dropdown
              trigger={["click"]}
              open={isMenuOpen}
              onOpenChange={setIsMenuOpen}
              dropdownRender={() => (
                <div style={contentStyle}>
                  <Space style={{ padding: 8 }}>
                    <Popconfirm
                      title={getTranslation("global.areYouSure")}
                      okText={getTranslation("global.yes")}
                      cancelText={getTranslation("global.cancel")}
                      onCancel={() => setIsMenuOpen(false)}
                      onConfirm={deleteCustomer}
                    >
                      <Button
                        data-testid="user-sidebar-menu-delete"
                        icon={<DeleteOutlined />}
                        type="primary"
                        label={getTranslation("global.delete")}
                        loading={deleteCustomerLoading}
                        style={{ padding: "0px 15px" }}
                        danger
                      />
                    </Popconfirm>
                  </Space>
                </div>
              )}
            >
              <BsThreeDots
                data-testid="user-sidebar-menu-three-dots"
                style={{
                  cursor: "pointer",
                  padding: "5px 5px",
                  fontSize: "30px",
                }}
              />
            </Dropdown>
            <CloseOutlined
              data-testid="user-sidebar-close"
              style={{ cursor: "pointer", padding: "5px 5px" }}
              onClick={closeSidebar}
            />
          </Flex>
        </div>
        <Divider style={{ margin: "0" }} />

        {!hasFieldErrors(updateFieldsError) && (
          <FullAlertError error={updateCustomerError} />
        )}

        {deleteCustomerError && <FullAlertError error={deleteCustomerError} />}
        <div style={{ padding: "10px 20px" }}>
          <CustomerDetails form={form} />

          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "10px",
              }}
            >
              <p style={{ marginBottom: "5px" }}>
                {getTranslation("customer.addresses")} :
              </p>

              <AddAddresModal
                isOpenAddAddressModal={isOpenAddAddressModal}
                setIsOpenAddAddressModal={setIsOpenAddAddressModal}
                onAddressSubmit={onAddressSubmit}
                addressForm={addressForm}
                updateId={updateAddressId}
                setUpdateId={() => {
                  setUpdateAddressId(null);
                  setAddressId(null);
                }}
                buttonStyle={{ padding: "5px 10px", fontSize: "14px" }}
                loading={loading}
              />
            </div>
            {addresses.length > 0 ? (
              addresses.map((address, index) => (
                <Card style={{ position: "relative", marginBottom: "10px" }}>
                  <div className="address_action">
                    <Dropdown
                      trigger={["click"]}
                      open={isDeleteMenuOpen && address.id === addressId}
                      onOpenChange={() => {
                        setIsDeleteMenuOpen(!isDeleteMenuOpen);
                        setAddressId(address.id);
                      }}
                      dropdownRender={() => (
                        <div
                          style={{
                            marginRight: "10px",
                            width: "100px",
                            boxShadow: "rgba(149, 157, 165, 0.2) 0px 8px 24px",
                          }}
                        >
                          <Popconfirm
                            title={getTranslation("global.areYouSure")}
                            okText={getTranslation("global.yes")}
                            cancelText={getTranslation("global.cancel")}
                            onCancel={() => setIsDeleteMenuOpen(false)}
                            onConfirm={() =>
                              deleteAddress(address.id as string)
                            }
                          >
                            <Button
                              icon={<DeleteOutlined />}
                              type="primary"
                              label={getTranslation("global.delete")}
                              style={{ padding: "0px 15px" }}
                              danger
                              iconPosition="start"
                            />
                          </Popconfirm>

                          <Button
                            icon={<EditOutlined />}
                            type="text"
                            label={getTranslation("global.edit")}
                            style={{
                              padding: "0px 15px",
                              background: "white",
                            }}
                            iconPosition="start"
                            onClick={() => handleEditAddress(address, index)}
                          />
                        </div>
                      )}
                    >
                      <BsThreeDots
                        style={{
                          cursor: "pointer",
                          marginRight: "10px",
                        }}
                        fontSize={20}
                        data-testid="farm-sidebar-threeDots-icon"
                      />
                    </Dropdown>
                  </div>

                  <div style={{ marginBottom: "10px" }}>
                    <p
                      className="heading5"
                      style={{ textTransform: "capitalize" }}
                    >
                      {address.type}
                    </p>
                    <p className="heading4" style={{ fontWeight: 600 }}>
                      {address.area}, {address.city}, {address.state},{" "}
                      {address.country}, {address.pinCode}
                    </p>
                  </div>
                </Card>
              ))
            ) : (
              <Empty style={{ marginTop: "50px" }} />
            )}
          </div>
        </div>
      </div>
    </SideBar>
  );
};

export default CustomerSidebar;
