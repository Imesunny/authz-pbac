import Button from "@/components/common/button";
import FullAlertError from "@/components/common/error/FullAlertError";
import { useForm } from "@/components/common/form";
import Card from "@/components/ui/card";
import SideBar from "@/components/ui/sidebar";
import { CURRENCY_SYMBOL } from "@/config/consts";
import routePaths from "@/config/routePaths";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import requestingSelector from "@/redux/requesting/requestingSelector";
import SaleActions from "@/redux/sale/actions";
import SalesSelectors from "@/redux/sale/selectors";
import { getTranslation } from "@/translation/i18n";
import Fields from "@/utilities/fields/field";
import { hasFieldErrors } from "@/utilities/formUtils";
import { CloseOutlined, DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { Divider, Dropdown, Empty, Flex, Popconfirm, theme } from "antd";
import { cloneDeep } from "lodash";
import React, { useEffect, useState } from "react";
import { BiPencil } from "react-icons/bi";
import { BsThreeDots } from "react-icons/bs";
import { TbFileInvoice } from "react-icons/tb";
import { Link } from "react-router-dom";
import AddAddresModal from "../customer/AddAddresModal";
import { address, AddressType } from "../customer/types";
import AddCropModel from "./AddCropModel";
import SaleDetails from "./SaleDetails";
import { SaleItem, SaleOrderStatus } from "./type";

const { useToken } = theme;

const selectError = makeSelectErrorModel();

const SaleSidebar = () => {
  const [addressForm] = useForm();
  const dispatch = useAppDispatch();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDeleteMenuOpen, setIsDeleteMenuOpen] = useState(false);
  const { token } = useToken();
  const [form] = useForm();
  const [cropForm] = useForm();

  const contentStyle: React.CSSProperties = {
    backgroundColor: token.colorBgElevated,
    borderRadius: token.borderRadiusLG,
    boxShadow: token.boxShadowSecondary,
  };

  const [shippingAddress, setShippingAddress] = useState<address>();
  const [billlingAddress, setBilllingAddress] = useState<address>();
  const [selectedCrops, setSelectedCrops] = useState<SaleItem[]>([]);
  const [updateCropId, setUpdateCropId] = useState<null | number>();

  const [isOpenAddAddressModal, setIsOpenAddAddressModal] = useState(false);
  const [isOpenCropModal, setIsOpenCropModal] = useState(false);

  const selectedSale = useAppSelector(SalesSelectors.SelectSelectedSale);

  const isFieldDisabled = selectedSale?.status === SaleOrderStatus.CLOSED;

  const loading = useAppSelector((state) =>
    requestingSelector(state, [SaleActions.UPDATE_SALE])
  );
  const deleteLoading = useAppSelector((state) =>
    requestingSelector(state, [SaleActions.DELETE_SALE])
  );

  const convertSaleLoading = useAppSelector((state) =>
    requestingSelector(state, [SaleActions.CONVERT_SALE])
  );

  const error = useAppSelector((state) =>
    selectError(state, SaleActions.UPDATE_SALE_FINISHED)
  );

  const deleteError = useAppSelector((state) =>
    selectError(state, SaleActions.DELETE_SALE_FINISHED)
  );

  const updateFieldsError = useAppSelector((state) =>
    SalesSelectors.SelectUpdateSaleFieldErrors(state, [
      SaleActions.UPDATE_SALE_FINISHED,
    ])
  );

  const closeSidebar = () => {
    dispatch(SaleActions.unSelectSale());
  };

  const deletSale = () => {
    dispatch(SaleActions.deleteSale(selectedSale?.id as string));
  };

  const onAddressSubmit = (values: address) => {
    const payload = cloneDeep(selectedSale);

    if (values.type === AddressType.Billing) {
      setBilllingAddress(values);
      payload.billingAddress = { ...values, id: billlingAddress?.id };
    } else if (values.type === AddressType.Shipping) {
      setShippingAddress(values);
      payload.shippingAddress = { ...values, id: shippingAddress?.id };
    }

    delete payload.key;
    delete payload.customer;
    delete payload.id;

    const crops = payload.item.map((crop) => {
      delete crop.crop;
      return crop;
    });

    payload.item = crops;

    dispatch(
      SaleActions.updateSale({
        id: selectedSale.id,
        payload,
        onModalClose: () => {
          setIsOpenAddAddressModal(false);
        },
      })
    );
  };

  const handleEditAddress = (address: address) => {
    setIsOpenAddAddressModal(true);

    addressForm.setFieldsValue({
      area: address.area,
      pinCode: address.pinCode,
      state: address.state,
      city: address.city,
      type: address.type,
    });
  };

  const handleEditCrop = (crop: SaleItem, id: number) => {
    setUpdateCropId(id);
    setIsOpenCropModal(true);

    cropForm.setFieldsValue({
      cropId: crop.cropId,
      cropPrice: crop.cropPrice,
      quantity: crop.quantity,
      hsn: crop.hsn,
    });

    setIsDeleteMenuOpen(false);
  };

  const handleConvertSale = () => {
    dispatch(SaleActions.convertSale(selectedSale));
  };

  const deleteCrop = (id: number) => {
    let cropList = cloneDeep(selectedCrops);

    cropList = cropList.filter((_, index) => index !== id);

    const payload = cloneDeep(selectedSale);

    const crops = cropList.map((crop) => {
      delete crop.crop;
      return crop;
    });

    payload.item = crops;
    setSelectedCrops(cropList);

    delete payload.key;
    delete payload.customer;
    delete payload.id;

    dispatch(
      SaleActions.updateSale({
        id: selectedSale.id,
        payload,
      })
    );
  };

  const onCropSubmit = (value: any) => {
    const payload = cloneDeep(selectedSale);

    if (typeof updateCropId === "number") {
      const updateCrop = cloneDeep(selectedCrops);
      updateCrop[updateCropId] = value;

      setSelectedCrops(updateCrop);
      payload.item = updateCrop;
    } else {
      setSelectedCrops([...cloneDeep(selectedCrops), value]);
      payload.item = [...cloneDeep(selectedCrops), value];
    }

    delete payload.key;
    delete payload.customer;
    delete payload.id;

    const crops = payload.item.map((crop) => {
      delete crop.crop;
      return crop;
    });

    payload.item = crops;

    dispatch(
      SaleActions.updateSale({
        id: selectedSale.id,
        payload,
        onModalClose: () => {
          setUpdateCropId(null);
          setIsOpenCropModal(false);
        },
      })
    );
  };

  useEffect(() => {
    if (selectedSale?.shippingAddress) {
      setShippingAddress(selectedSale?.shippingAddress);
    }
    if (selectedSale?.billingAddress) {
      setBilllingAddress(selectedSale?.billingAddress);
    }
    if (selectedSale?.item) {
      setSelectedCrops(selectedSale?.item);
    }
  }, [selectedSale]);

  useEffect(() => {
    if (!deleteLoading) {
      if (!deleteError) {
        setIsMenuOpen(false);
      }
    }
  }, [deleteLoading, deleteError]);

  return (
    <SideBar
      isOpen={!!selectedSale}
      isResponsive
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
            {getTranslation("sale.saleDetails")}
          </p>
          <Flex gap={10} className="sale-sidebar">
            <Dropdown
              trigger={["click"]}
              open={isMenuOpen}
              onOpenChange={setIsMenuOpen}
              dropdownRender={() => (
                <div style={contentStyle}>
                  <div
                    style={{
                      padding: 8,
                      display: "flex",
                      flexDirection: "column",
                      gap: "5px",
                    }}
                  >
                    {selectedSale.status !== SaleOrderStatus.CLOSED ? (
                      <Popconfirm
                        title={getTranslation("global.areYouSure")}
                        okText={getTranslation("global.yes")}
                        cancelText={getTranslation("global.cancel")}
                        onCancel={() => setIsMenuOpen(false)}
                        onConfirm={handleConvertSale}
                      >
                        <Button
                          data-testid="user-sidebar-menu-delete"
                          icon={<TbFileInvoice />}
                          type="primary"
                          label={getTranslation("sale.generateInvoice")}
                          loading={convertSaleLoading}
                          style={{ padding: "0px 15px" }}
                        />
                      </Popconfirm>
                    ) : (
                      <Link
                        to={routePaths.salesInvoiceDetails.replace(
                          ":saleId",
                          selectedSale.id as string
                        )}
                      >
                        <Button
                          data-testid="user-sidebar-menu-delete"
                          icon={<TbFileInvoice />}
                          type="primary"
                          label="Invoice details"
                          loading={deleteLoading}
                          style={{ padding: "0px 15px" }}
                        />
                      </Link>
                    )}

                    <Popconfirm
                      title={getTranslation("global.areYouSure")}
                      okText={getTranslation("global.yes")}
                      cancelText={getTranslation("global.cancel")}
                      onCancel={() => setIsMenuOpen(false)}
                      onConfirm={deletSale}
                    >
                      <Button
                        data-testid="user-sidebar-menu-delete"
                        icon={<DeleteOutlined />}
                        type="primary"
                        label={getTranslation("global.delete")}
                        loading={deleteLoading}
                        style={{ padding: "0px 15px", width: "100%" }}
                        danger
                      />
                    </Popconfirm>
                  </div>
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
        {deleteError && <FullAlertError error={deleteError} />}
        {!hasFieldErrors(updateFieldsError) && <FullAlertError error={error} />}

        <div style={{ padding: "10px 20px" }}>
          <SaleDetails form={form} />

          <div style={{ marginBottom: "10px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "10px",
              }}
            >
              <p style={{ marginBottom: "5px" }}>
                {getTranslation("sale.crops")}
              </p>
              {!isFieldDisabled && (
                <AddCropModel
                  cropForm={cropForm}
                  isOpenAddCropModal={isOpenCropModal}
                  onCropSubmit={onCropSubmit}
                  setIsOpenAddCropModal={setIsOpenCropModal}
                  updateId={updateCropId}
                  setUpdateId={setUpdateCropId}
                  btnStyle={{ padding: "0 !important" }}
                  loading={loading}
                />
              )}
            </div>

            {selectedCrops.length > 0 ? (
              selectedCrops.map((crop, index) => (
                <Card
                  key={crop.cropId}
                  title={crop?.crop?.name}
                  style={{ position: "relative", marginBottom: "10px" }}
                  extra={
                    <div
                      className="address_action"
                      style={{ display: isFieldDisabled ? "none" : "block" }}
                    >
                      <Dropdown
                        trigger={["click"]}
                        open={isDeleteMenuOpen && index === updateCropId}
                        onOpenChange={() => {
                          setIsDeleteMenuOpen(!isDeleteMenuOpen);
                          setUpdateCropId(index);
                        }}
                        dropdownRender={() => (
                          <div
                            style={{
                              marginRight: "10px",
                              width: "100px",
                              boxShadow:
                                "rgba(149, 157, 165, 0.2) 0px 8px 24px",
                            }}
                          >
                            {selectedCrops.length > 1 && (
                              <Popconfirm
                                title={getTranslation("global.areYouSure")}
                                okText={getTranslation("global.yes")}
                                cancelText={getTranslation("global.cancel")}
                                onCancel={() => setIsDeleteMenuOpen(false)}
                                onConfirm={() => deleteCrop(index)}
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
                            )}
                            <Button
                              icon={<EditOutlined />}
                              type="text"
                              label={getTranslation("global.edit")}
                              style={{
                                padding: "0px 15px",
                                background: "white",
                              }}
                              iconPosition="start"
                              onClick={() => handleEditCrop(crop, index)}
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
                  }
                  className="detail-card"
                >
                  <Fields
                    info={[
                      {
                        label: getTranslation("global.price"),
                        value: CURRENCY_SYMBOL + " " + crop.cropPrice,
                      },
                      {
                        label: getTranslation("inventoryManagement.quantity"),
                        value: crop.quantity + " " + crop.unit,
                      },
                      {
                        label: getTranslation("sale.hsn"),
                        value: crop.hsn,
                      },
                    ]}
                  />
                </Card>
              ))
            ) : (
              <Empty />
            )}
          </div>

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
                {getTranslation("global.address")} :
              </p>

              <AddAddresModal
                isOpenAddAddressModal={isOpenAddAddressModal}
                setIsOpenAddAddressModal={setIsOpenAddAddressModal}
                onAddressSubmit={onAddressSubmit}
                addressForm={addressForm}
                updateId={""}
                buttonStyle={{ display: "none" }}
                loading={loading}
                isHideTypeField
              />
            </div>
          </div>

          <Card
            className="detail-card"
            title={getTranslation("customer.shippingAddress")}
            style={{ position: "relative", marginBottom: "10px" }}
            extra={
              <div
                className="address_action"
                style={{ display: isFieldDisabled ? "none" : "block" }}
              >
                <div
                  className="edit"
                  onClick={() => handleEditAddress(shippingAddress as address)}
                >
                  <BiPencil />
                </div>
              </div>
            }
          >
            <p>
              {shippingAddress?.area}, {shippingAddress?.city},{" "}
              {shippingAddress?.state}, {shippingAddress?.country},{" "}
              {shippingAddress?.pinCode}
            </p>
          </Card>
          <Card
            className="detail-card"
            title={getTranslation("customer.billingAddress")}
            extra={
              <div
                className="address_action"
                style={{ display: isFieldDisabled ? "none" : "block" }}
              >
                <div
                  className="edit"
                  onClick={() => handleEditAddress(billlingAddress as address)}
                >
                  <BiPencil />
                </div>
              </div>
            }
            style={{ position: "relative", marginBottom: "10px" }}
          >
            <p>
              {billlingAddress?.area}, {billlingAddress?.city},{" "}
              {billlingAddress?.state}, {billlingAddress?.country},{" "}
              {billlingAddress?.pinCode}
            </p>
          </Card>
        </div>
      </div>
    </SideBar>
  );
};

export default SaleSidebar;
