import Button from "@/components/common/button";
import DatePicker from "@/components/common/DatePicker";
import Form, { FormItem, useForm } from "@/components/common/form";
import Input from "@/components/common/input";
import PageLoading from "@/components/common/loading/PageLoading";
import Card from "@/components/ui/card";
import Select from "@/components/ui/select";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import FarmSelectors from "@/redux/farm/farmSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import SaleActions from "@/redux/sale/actions";
import SalesSelectors from "@/redux/sale/selectors";
import { getTranslation } from "@/translation/i18n";
import { REGEX } from "@/utilities/regex";
import {
  convertDayJsDateToMilliSeconds,
  STANDARD_DATE_FORMAT,
} from "@/utilities/time";
import { Empty } from "antd";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { BiPencil } from "react-icons/bi";
import { IoClose } from "react-icons/io5";
import { useNavigate, useParams } from "react-router-dom";
import AddAddresModal from "../customer/AddAddresModal";
import { address, AddressType } from "../customer/types";
import "./style.scss";
import { saleInvoiceField, SaleInvoiceStatusOptions } from "./type";

const UpdateSaleInvoice = () => {
  const navigate = useNavigate();
  const [form] = useForm();
  const { saleId } = useParams();
  const [addressForm] = useForm();
  const dispatch = useAppDispatch();

  const [isOpenAddAddressModal, setIsOpenAddAddressModal] = useState(false);
  const [shippingAddress, setShippingAddress] = useState<address>();
  const [billingAddress, setBillingAddress] = useState<address>();
  const [customerAddress, setCustomerAddress] = useState<address>();

  const saleInvoiceDetails = useAppSelector(
    SalesSelectors.SelectSelectedSaleInvoice
  );

  const loading = useAppSelector((state) =>
    requestingSelector(state, [SaleActions.SALE_INVOICE_DETAILS])
  );
  const updateLoading = useAppSelector((state) =>
    requestingSelector(state, [SaleActions.UPDATE_SALE_INVOICE_DETAILS])
  );

  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const handleBack = () => {
    navigate(-1);
  };

  const onFinish = (values: saleInvoiceField) => {
    const payload: saleInvoiceField = {
      id: saleInvoiceDetails.saleId,
      invoiceDate: convertDayJsDateToMilliSeconds(values.invoiceDate as string),
      dueDate: convertDayJsDateToMilliSeconds(values.dueDate as string),
      placeOfSupply: values.placeOfSupply,
      terms: values.terms,
      status: values.status,
      customerAddress: customerAddress as address,
      shippingAddress: shippingAddress as address,
      billingAddress: billingAddress as address,
      legal: {
        gst: values.gst as string,
        fssai: values.fssai as string,
        pan: values.pan as string,
        tan: values.tan as string,
      },
      bankDetail: {
        bankName: values.bankName as string,
        accountNo: values.accountNo as string,
        ifscCode: values.ifscCode as string,
        branch: values.branch as string,
      },
    };

    dispatch(SaleActions.updateSaleInvoiceDetails(payload));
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

  const onAddressSubmit = (values: address) => {
    if (values.type === AddressType.Billing) {
      setBillingAddress(values);
    } else if (values.type === AddressType.Shipping) {
      setShippingAddress(values);
    } else if (values.type === AddressType.Customer) {
      setCustomerAddress(values);
    }

    setIsOpenAddAddressModal(false);
  };

  const handleSetData = () => {
    form.setFields([
      {
        name: "invoiceDate",
        value: saleInvoiceDetails.invoiceDate
          ? dayjs(saleInvoiceDetails.invoiceDate as number)
          : 0,
      },
      {
        name: "dueDate",
        value: saleInvoiceDetails.dueDate
          ? dayjs(saleInvoiceDetails.dueDate)
          : 0,
      },
      {
        name: "gst",
        value: saleInvoiceDetails.legal?.gst,
      },
      {
        name: "fssai",
        value: saleInvoiceDetails.legal?.fssai,
      },
      {
        name: "pan",
        value: saleInvoiceDetails.legal?.pan,
      },
      {
        name: "tan",
        value: saleInvoiceDetails.legal?.tan,
      },
      {
        name: "placeOfSupply",
        value: saleInvoiceDetails.placeOfSupply,
      },
      {
        name: "terms",
        value: saleInvoiceDetails.terms,
      },
      {
        name: "status",
        value: saleInvoiceDetails.status,
      },
      {
        name: "accountNo",
        value: saleInvoiceDetails?.bankDetail?.accountNo,
      },
      {
        name: "bankName",
        value: saleInvoiceDetails?.bankDetail?.bankName,
      },
      {
        name: "branch",
        value: saleInvoiceDetails?.bankDetail?.branch,
      },
      {
        name: "ifscCode",
        value: saleInvoiceDetails?.bankDetail?.ifscCode,
      },
    ]);
  };

  useEffect(() => {
    if (selectedFarmId) {
      dispatch(SaleActions.getSaleInvoiceDetails(saleId as string));
    }
  }, [selectedFarmId]);

  useEffect(() => {
    if (saleInvoiceDetails) {
      handleSetData();
    }
  }, [saleInvoiceDetails]);

  useEffect(() => {
    if (saleInvoiceDetails?.shippingAddress) {
      setShippingAddress(saleInvoiceDetails?.shippingAddress);
    }
    if (saleInvoiceDetails?.billingAddress) {
      setBillingAddress(saleInvoiceDetails?.billingAddress);
    }
    if (saleInvoiceDetails?.customerAddress) {
      setCustomerAddress(saleInvoiceDetails?.customerAddress);
    }
  }, [saleInvoiceDetails]);

  if (loading) {
    return <PageLoading />;
  }

  return (
    <div>
      <Card
        title={getTranslation("sale.saleInvoice")}
        bordered={false}
        extra={
          <IoClose size={20} className="close-icon" onClick={handleBack} />
        }
        className="invoice-update-container"
      >
        <Form form={form} onFinish={onFinish} layout="vertical">
          <div className="invoice-update-form">
            <FormItem
              label={getTranslation("sale.invoiceDate")}
              name="invoiceDate"
            >
              <DatePicker
                placeholder={`${getTranslation("global.eg")}: 23-12-2024`}
                style={{ width: "100%", height: "45px" }}
                format={STANDARD_DATE_FORMAT}
              />
            </FormItem>
            <FormItem label={getTranslation("sale.dueDate")} name="dueDate">
              <DatePicker
                placeholder={`${getTranslation("global.eg")}: 23-12-2024`}
                style={{ width: "100%", height: "45px" }}
                format={STANDARD_DATE_FORMAT}
              />
            </FormItem>

            <Input
              label={getTranslation("global.gstNumber")}
              name="gst"
              rules={[
                {
                  pattern: REGEX.GST_NUMBER_VALIDATION,
                  message: getTranslation("global.gstNumberInvalidError"),
                },
              ]}
              placeholder={getTranslation("global.gstNumberPlaceholder")}
              testId="gst-input"
            />
            <Input
              label={getTranslation("global.fssai")}
              name="fssai"
              placeholder={getTranslation("global.fssaiPlaceholder")}
            />
            <Input
              label={getTranslation("global.panNumber")}
              name="pan"
              placeholder={getTranslation("global.enterPanNumber")}
            />
            <Input
              label={getTranslation("global.tanNumber")}
              name="tan"
              placeholder={getTranslation("global.enterTanNumber")}
            />
            <Input
              label={getTranslation("sale.placeOfSupply")}
              name="placeOfSupply"
              placeholder={getTranslation("sale.enterPlaceOfSupply")}
            />
            <Input
              label={getTranslation("sale.terms")}
              name="terms"
              placeholder={getTranslation("sale.enterTerms")}
            />

            <FormItem
              name="status"
              label={getTranslation("global.status")}
              rules={[
                {
                  required: true,
                  message: getTranslation("sale.invoiceStatusError"),
                },
              ]}
            >
              <Select
                placeholder={getTranslation("sale.invoiceStatusPlaceholder")}
                options={SaleInvoiceStatusOptions}
                style={{ width: "100%" }}
                allowClear
              />
            </FormItem>
          </div>

          <div>
            <p
              className="heading3"
              style={{ fontWeight: 600, marginBottom: "20px" }}
            >
              {getTranslation("global.bankDetails")}
            </p>

            <div className="create_update_customer">
              <Input
                label={getTranslation("global.bankName")}
                name="bankName"
                placeholder={getTranslation("global.bankNamePlaceholder")}
              />
              <Input
                label={getTranslation("global.accountNo")}
                name="accountNo"
                placeholder={getTranslation("global.accountNoPlaceholder")}
              />
              <Input
                label={getTranslation("global.ifscCode")}
                name="ifscCode"
                placeholder={getTranslation("global.ifscCodePlaceholder")}
              />
              <Input
                label={getTranslation("global.branch")}
                name="branch"
                placeholder={getTranslation("global.enterBranch")}
              />
            </div>
          </div>
        </Form>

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

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3,1fr)",
            gap: "20px",
          }}
        >
          <Card
            className="detail-card"
            title={getTranslation("customer.shippingAddress")}
            style={{ position: "relative", marginBottom: "10px" }}
            extra={
              <div className="address_action">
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
              <div className="address_action">
                <div
                  className="edit"
                  onClick={() => handleEditAddress(billingAddress as address)}
                >
                  <BiPencil />
                </div>
              </div>
            }
            style={{ position: "relative", marginBottom: "10px" }}
          >
            <p>
              {billingAddress?.area}, {billingAddress?.city},{" "}
              {billingAddress?.state}, {billingAddress?.country},{" "}
              {billingAddress?.pinCode}
            </p>
          </Card>
          <Card
            className="detail-card"
            title={getTranslation("sale.customerAddress")}
            extra={
              <div className="address_action">
                <div
                  className="edit"
                  onClick={() =>
                    handleEditAddress({
                      ...customerAddress,
                      type: AddressType.Customer,
                    } as address)
                  }
                >
                  <BiPencil />
                </div>
              </div>
            }
            style={{ position: "relative", marginBottom: "10px" }}
          >
            {customerAddress?.area ? (
              <p>
                {customerAddress?.area}, {customerAddress?.city},{" "}
                {customerAddress?.state}, {customerAddress?.country},{" "}
                {customerAddress?.pinCode}
              </p>
            ) : (
              <Empty
                style={{ minHeight: "50px", fontSize: "12px" }}
                imageStyle={{ height: "30px" }}
              />
            )}
          </Card>
        </div>
      </Card>

      <div className="update-invoice-button">
        <Button
          label={getTranslation("sale.updateInvoice")}
          onClick={() => form.submit()}
          loading={updateLoading}
        />
      </div>
    </div>
  );
};

export default UpdateSaleInvoice;
