import DatePicker from "@/components/common/DatePicker";
import Button from "@/components/common/button";
import Checkbox from "@/components/common/checkbox";
import FullAlertError from "@/components/common/error/FullAlertError";
import Form, { FormItem, useForm } from "@/components/common/form";
import Input from "@/components/common/input";
import Card from "@/components/ui/card";
import Select from "@/components/ui/select";
import { CURRENCY_SYMBOL } from "@/config/consts";
import routePaths from "@/config/routePaths";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import CustomerActions from "@/redux/customer/actions";
import CustomerSelectors from "@/redux/customer/selectors";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FarmSelectors from "@/redux/farm/farmSelectors";
import InventoryActions from "@/redux/inventory/actions";
import InventorySelectors from "@/redux/inventory/selectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import SaleActions from "@/redux/sale/actions";
import SalesSelectors from "@/redux/sale/selectors";
import { getTranslation } from "@/translation/i18n";
import Fields from "@/utilities/fields/field";
import { applyFieldErrorsToForm, hasFieldErrors } from "@/utilities/formUtils";
import { REGEX } from "@/utilities/regex";
import {
  convertDayJsDateToMilliSeconds,
  STANDARD_DATE_FORMAT,
} from "@/utilities/time";
import { Empty } from "antd";
import { useEffect, useState } from "react";
import { IoClose } from "react-icons/io5";
import { LuPencilLine } from "react-icons/lu";
import { MdOutlineDelete } from "react-icons/md";
import { Link, useNavigate, useParams } from "react-router-dom";
import AddAddresModal from "../customer/AddAddresModal";
import "../customer/style.scss";
import { address, AddressType, Customer } from "../customer/types";
import { Inventory } from "../inventory/types";
import { formatArrayForOptions } from "../polyhouse/polyhouseDetails/Components/LifeCycle/util";
import AddCropModel from "./AddCropModel";
import { saleFieldPayload, SaleItem, salePayload } from "./type";

export const PAYMENT_MODE = [
  {
    label: getTranslation("global.cash"),
    value: "Cash",
  },
  {
    label: getTranslation("global.online"),
    value: "Online",
  },
];

export const fieldMap = {
  customerId: {
    field: "customerId",
  },
  cropId: {
    field: "cropId",
  },
  cropPrice: {
    field: "cropPrice",
  },
  quantity: {
    field: "quantity",
  },
  paymentMode: {
    field: "paymentMode",
  },
  orderDate: {
    field: "orderDate",
  },
  shipmentDate: {
    field: "shipmentDate",
  },
  gstNumber: {
    field: "gstNumber",
  },
};

const selectError = makeSelectErrorModel();

const AddSale = () => {
  const [form] = useForm();
  const [addressForm] = useForm();
  const { saleId } = useParams();
  const [cropForm] = useForm();

  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const [isOpenAddCropModal, setIsOpenAddCropModal] = useState(false);
  const [updateCropId, setUpdateCropId] = useState<null | number>();
  const [isOpenAddAddressModal, setIsOpenAddAddressModal] = useState(false);
  const [isShippingAddressEmptyError, setIsShippingAddressEmptyError] =
    useState(false);
  const [isBillingAddressEmptyError, setIsBillingAddressEmptyError] =
    useState(false);
  const [isCropEmptyError, setIsCropEmptyError] = useState(false);
  const [isPaymentReceived, setIsPaymentReceived] = useState<boolean>(false);
  const [selectedCrops, setSelectedCrops] = useState<SaleItem[]>([]);
  const [shippingAddressList, setShippingAddressList] = useState<address[]>([]);
  const [billingAddressList, setBillingAddressList] = useState<address[]>([]);
  const [selectedBillingAddress, setSelectedBillingAddress] =
    useState<number>();
  const [selectedShippingAddress, setSelectedShippingAddress] =
    useState<number>();

  const handleOpenAddAddressModal = (isOpen: boolean, type: AddressType) => {
    setIsOpenAddAddressModal(isOpen);
    addressForm.setFieldValue("type", type);
  };

  const error = useAppSelector((state) =>
    selectError(state, SaleActions.CREATE_SALE_FINISHED)
  );

  const loading = useAppSelector((state) =>
    requestingSelector(state, [SaleActions.CREATE_SALE])
  );

  const createFieldsError = useAppSelector((state) =>
    SalesSelectors.SelectCreateSaleFieldErrors(state, [
      SaleActions.CREATE_SALE_FINISHED,
    ])
  );

  const customerList = useAppSelector(
    CustomerSelectors.SelectDenormalizeCustomer
  );
  const inventoryList = useAppSelector(InventorySelectors.selectInventories);
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const onFinish = (values: saleFieldPayload) => {
    setIsCropEmptyError(false);

    if (typeof selectedShippingAddress !== "number") {
      setIsShippingAddressEmptyError(true);
      return;
    }
    if (typeof selectedBillingAddress !== "number") {
      setIsBillingAddressEmptyError(true);
      return;
    }

    if (selectedCrops.length === 0) {
      setIsCropEmptyError(true);
      return;
    }

    const payload: salePayload = {
      customerId: values.customerId,
      item: selectedCrops,
      paymentMode: values.paymentMode,
      orderDate: convertDayJsDateToMilliSeconds(values.orderDate as string),
      shipmentDate: convertDayJsDateToMilliSeconds(
        values.shipmentDate as string
      ),
      gstNumber: values.gst,
      paymentReceived: values.paymentReceived,
      placeOfSupply: values.placeOfSupply,
      terms: values.terms,

      shippingAddress: shippingAddressList.find(
        (_, i) => i === selectedShippingAddress
      ) as address,

      billingAddress: billingAddressList.find(
        (_, i) => i === selectedBillingAddress
      ) as address,

      legal: {
        fssai: values.fssai,
        gst: values.gst,
        pan: values.pan,
        tan: values.tan,
      },
    };

    dispatch(SaleActions.addSale(payload));
  };

  const handleFieldValueChange = (field: any) => {
    if (field.cropId) {
      const crop = inventoryList.find(
        (inventory: Inventory) => inventory.inventoryId === field.cropId
      );

      form.setFieldValue("cropPrice", crop.cost);
    }
    if (field.customerId) {
      const customer = customerList.find(
        (customer: Customer) => customer.id === field.customerId
      );

      const shippingAddresss: address[] = [];
      const billingAddresss: address[] = [];

      customer?.addresses.forEach((address: address) => {
        if (address.type === AddressType.Billing) {
          billingAddresss.push(address);
        } else if (address.type === AddressType.Shipping) {
          shippingAddresss.push(address);
        }
      });

      setShippingAddressList(shippingAddresss);
      setBillingAddressList(billingAddresss);

      form.setFields([
        {
          name: "gst",
          value: customer?.legal?.gst,
        },
        {
          name: "fssai",
          value: customer?.legal?.fssai,
        },
        {
          name: "pan",
          value: customer?.legal?.pan,
        },
        {
          name: "tan",
          value: customer?.legal?.tan,
        },
      ]);
    }
  };

  const onAddressSubmit = (values: address) => {
    if (values.type === AddressType.Shipping) {
      setShippingAddressList([...shippingAddressList, values]);
      setSelectedShippingAddress([values, ...shippingAddressList].length - 1);
    } else {
      setBillingAddressList([...billingAddressList, values]);
      setSelectedBillingAddress([values, ...billingAddressList].length - 1);
    }

    setIsOpenAddAddressModal(false);
  };

  const onCropSubmit = (value: any) => {
    if (typeof updateCropId === "number") {
      const updateCrop = [...selectedCrops];
      updateCrop[updateCropId] = value;

      setSelectedCrops(updateCrop);
    } else {
      setSelectedCrops([...selectedCrops, value]);
    }

    setUpdateCropId(null);
    setIsCropEmptyError(false);
    setIsOpenAddCropModal(false);
  };

  const handleDeleteCrop = (cropId: string) => {
    let crops = [...selectedCrops];

    crops = crops.filter((crop) => crop.cropId !== cropId);

    setSelectedCrops(crops);
  };

  const handleEditCrop = (crop: SaleItem, id: number) => {
    setUpdateCropId(id);
    setIsOpenAddCropModal(true);

    cropForm.setFieldsValue({
      cropId: crop.cropId,
      cropPrice: crop.cropPrice,
      quantity: crop.quantity,
      hsn: crop.hsn,
    });
  };

  useEffect(() => {
    if (customerList.length === 0) {
      dispatch(CustomerActions.requestCustomer());
    }
  }, []);

  useEffect(() => {
    if (saleId) {
      dispatch(CustomerActions.requestCustomer());
    }
  }, [saleId]);

  useEffect(() => {
    if (selectedFarmId) {
      dispatch(InventoryActions.fetchInventories());
    }
  }, [selectedFarmId]);

  useEffect(() => {
    if (hasFieldErrors(createFieldsError)) {
      applyFieldErrorsToForm(
        form,
        fieldMap,
        Object.keys(fieldMap),
        createFieldsError
      );
    }
  }, [createFieldsError]);

  return (
    <div>
      {!hasFieldErrors(createFieldsError) && <FullAlertError error={error} />}

      <Card
        title={
          saleId
            ? getTranslation("sale.updateSale")
            : getTranslation("sale.addSale")
        }
        extra={
          <div className="stage_detail_header_btn_container">
            <Link to={routePaths.sales}>
              <IoClose
                className="close-icon"
                onClick={() => navigate(-1)}
                style={{ fontSize: "22px" }}
              />
            </Link>
          </div>
        }
      >
        <div style={{ padding: "24px" }}>
          <Form
            form={form}
            onFinish={onFinish}
            layout="vertical"
            onValuesChange={handleFieldValueChange}
            initialValues={{
              paymentMode: "Cash",
              isPaymentReceived: false,
            }}
          >
            <div className="create_update_customer">
              <FormItem
                name="customerId"
                label={getTranslation("global.customers")}
                rules={[
                  {
                    required: true,
                    message: getTranslation("sale.selectCustomerError"),
                  },
                ]}
              >
                <Select
                  placeholder={getTranslation("sale.selectCustomer")}
                  options={formatArrayForOptions(customerList, "id")}
                  style={{ width: "100%" }}
                  allowClear
                />
              </FormItem>

              <FormItem
                name="paymentMode"
                label={getTranslation("sale.paymentMode")}
              >
                <Select
                  placeholder={getTranslation("sale.selectPaymentMode")}
                  options={PAYMENT_MODE}
                  style={{ width: "100%" }}
                />
              </FormItem>
              <FormItem
                label={getTranslation("sale.orderDate")}
                name="orderDate"
                rules={[
                  {
                    required: true,
                    message: getTranslation("sale.orderDateError"),
                  },
                ]}
              >
                <DatePicker
                  format={STANDARD_DATE_FORMAT}
                  placeholder="e.g: 08-08-2024"
                  style={{ width: "100%", height: "45px" }}
                />
              </FormItem>
              <FormItem
                label={getTranslation("sale.shipmentDate")}
                name="shipmentDate"
              >
                <DatePicker
                  format={STANDARD_DATE_FORMAT}
                  placeholder="e.g: 08-08-2024"
                  style={{ width: "100%", height: "45px" }}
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
              <Checkbox
                label={getTranslation("sale.paymentReceived")}
                checked={isPaymentReceived}
                onChange={(e) => setIsPaymentReceived(e.target.checked)}
              />
            </div>
          </Form>
          <div style={{ marginTop: "40px" }}>
            <div className="add_address_header">
              <p className="heading3" style={{ fontWeight: 600 }}>
                {getTranslation("sale.crops")}
              </p>

              <AddCropModel
                cropForm={cropForm}
                isOpenAddCropModal={isOpenAddCropModal}
                onCropSubmit={onCropSubmit}
                setIsOpenAddCropModal={setIsOpenAddCropModal}
                updateId={updateCropId}
                setUpdateId={setUpdateCropId}
              />
            </div>

            {selectedCrops.length > 0 ? (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3,1fr)",
                  gap: "30px",
                }}
              >
                {selectedCrops.map((crop, index) => (
                  <Card
                    key={crop.cropId}
                    title={crop?.crop?.name}
                    extra={
                      <div className="address_action">
                        <div
                          className="edit"
                          onClick={() => handleEditCrop(crop, index)}
                        >
                          <LuPencilLine />
                        </div>
                        <div
                          className="delete"
                          onClick={() => handleDeleteCrop(crop.cropId)}
                        >
                          <MdOutlineDelete />
                        </div>
                      </div>
                    }
                  >
                    <Fields
                      info={[
                        {
                          label: "Price",
                          value: CURRENCY_SYMBOL + " " + crop.cropPrice,
                        },
                        {
                          label: "quantity",
                          value: crop.quantity + " " + crop?.crop?.unit,
                        },
                        {
                          label: "Hsn",
                          value: crop.hsn,
                        },
                      ]}
                    />
                  </Card>
                ))}
              </div>
            ) : (
              <Empty />
            )}

            {isCropEmptyError && (
              <p className="heading5 error">
                {getTranslation("sale.selectCropError")}
              </p>
            )}
          </div>

          <div style={{ marginTop: "40px" }}>
            <div className="add_address_header">
              <p className="heading3" style={{ fontWeight: 600 }}>
                {getTranslation("customer.shippingAddresses")}
              </p>
              <AddAddresModal
                isOpenAddAddressModal={isOpenAddAddressModal}
                setIsOpenAddAddressModal={(isOpen) =>
                  handleOpenAddAddressModal(isOpen, AddressType.Shipping)
                }
                onAddressSubmit={onAddressSubmit}
                addressForm={addressForm}
                buttonTxt={getTranslation("customer.addShippingAddresses")}
                isHideTypeField
              />
            </div>

            {shippingAddressList.length > 0 ? (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: "20px",
                }}
              >
                {shippingAddressList.map((address, index) => (
                  <Card
                    key={index}
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                      setSelectedShippingAddress(index);
                      setIsShippingAddressEmptyError(false);
                    }}
                    className={
                      selectedShippingAddress === index
                        ? "selected_address"
                        : ""
                    }
                  >
                    <div style={{ marginBottom: "10px" }}>
                      <p className="heading4" style={{ fontWeight: 600 }}>
                        {address.area}, {address.city}, {address.state},{" "}
                        {address.country} , {address.pinCode}
                      </p>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Empty />
            )}

            {isShippingAddressEmptyError && (
              <p className="heading5 error">
                {getTranslation("customer.shippingAddressesError")}
              </p>
            )}
          </div>
          <div style={{ marginTop: "40px" }}>
            <div className="add_address_header">
              <p className="heading3" style={{ fontWeight: 600 }}>
                {getTranslation("customer.billingAddresses")}
              </p>
              <AddAddresModal
                isOpenAddAddressModal={isOpenAddAddressModal}
                setIsOpenAddAddressModal={(isOpen) =>
                  handleOpenAddAddressModal(isOpen, AddressType.Billing)
                }
                onAddressSubmit={onAddressSubmit}
                addressForm={addressForm}
                buttonTxt={getTranslation("customer.addBillingAddresses")}
                isHideTypeField
              />
            </div>

            {billingAddressList.length > 0 ? (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: "20px",
                }}
              >
                {billingAddressList.map((address, index) => (
                  <Card
                    key={index}
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                      setSelectedBillingAddress(index);
                      setIsBillingAddressEmptyError(false);
                    }}
                    className={
                      selectedBillingAddress === index ? "selected_address" : ""
                    }
                  >
                    <div style={{ marginBottom: "10px" }}>
                      <p className="heading4" style={{ fontWeight: 600 }}>
                        {address.area}, {address.city}, {address.state},{" "}
                        {address.country} , {address.pinCode}
                      </p>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Empty />
            )}

            {isBillingAddressEmptyError && (
              <p className="heading5 error">
                {getTranslation("customer.billingAddressesError")}
              </p>
            )}
          </div>
        </div>
      </Card>
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: "20px",
          marginTop: "20px",
        }}
      >
        <Button
          label={getTranslation("global.cancel")}
          type="default"
          style={{ width: "200px" }}
        />
        <Button
          label={
            saleId
              ? getTranslation("global.update")
              : getTranslation("global.create")
          }
          style={{ width: "200px" }}
          loading={loading}
          onClick={() => form.submit()}
        />
      </div>
    </div>
  );
};

export default AddSale;
