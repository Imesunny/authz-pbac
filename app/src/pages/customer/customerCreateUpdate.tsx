import Button from "@/components/common/button";
import FullAlertError from "@/components/common/error/FullAlertError";
import Form, { useForm } from "@/components/common/form";
import Input from "@/components/common/input";
import PhoneInput from "@/components/common/input/phoneInput";
import Card from "@/components/ui/card";
import routePaths from "@/config/routePaths";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import CustomerActions from "@/redux/customer/actions";
import CustomerSelectors from "@/redux/customer/selectors";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import { applyFieldErrorsToForm, hasFieldErrors } from "@/utilities/formUtils";
import { emailValidator, REGEX } from "@/utilities/regex";
import { Empty } from "antd";
import { useEffect, useState } from "react";
import { IoMdClose } from "react-icons/io";
import { IoClose } from "react-icons/io5";
import { Link, useNavigate } from "react-router-dom";
import AddAddresModal from "./AddAddresModal";
import "./style.scss";
import { address, customerformPayload, customerPayload } from "./types";

export const fieldMap = {
  name: {
    field: "name",
  },
  ownerName: {
    field: "ownerName",
  },
  phoneNumber: {
    field: "phoneNumber",
  },
  gstNumber: {
    field: "gstNumber",
  },
};

const selectError = makeSelectErrorModel();

const CustomerCreateUpdate = () => {
  const [form] = useForm();
  const [addressForm] = useForm();

  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const [isOpenAddAddressModal, setIsOpenAddAddressModal] = useState(false);
  const [isAddressEmptyError, setIsAddressEmptyError] = useState(false);
  const [updateAddressId, setUpdateAddressId] = useState<null | number>();

  const [addressList, setAddressList] = useState<address[]>([]);

  const loading = useAppSelector((state) =>
    requestingSelector(state, [CustomerActions.CREATE_CUSTOMER])
  );

  const handleDeleteAddress = (index: number): void => {
    setAddressList((addresses) =>
      addresses.filter((_, i: number) => i !== index)
    );
  };

  const createFieldsError = useAppSelector((state) =>
    CustomerSelectors.SelectCreateCustomerFieldErrors(state, [
      CustomerActions.CREATE_CUSTOMER_FINISHED,
    ])
  );

  const createError = useAppSelector((state) =>
    selectError(state, CustomerActions.CREATE_CUSTOMER_FINISHED)
  );

  const onFinish = (values: customerformPayload) => {
    if (addressList.length === 0) {
      setIsAddressEmptyError(true);
      return;
    }

    const payload: customerPayload = {
      name: values.name,
      ownerName: values.ownerName,
      email: values.email,
      phoneNumber: values.phoneNumber.slice(2),
      addresses: addressList,
      bankDetail: {
        bankName: values.bankName,
        accountNo: values.accountNo,
        ifscCode: values.ifscCode,
        branch: values.branch,
      },
      legal: {
        fssai: values.fssai,
        gst: values.gst,
        pan: values.pan,
        tan: values.tan,
      },
    };

    setIsAddressEmptyError(false);

    dispatch(CustomerActions.addCustomer(payload));
  };

  const onAddressSubmit = (value: address): void => {
    if (typeof updateAddressId === "number") {
      const updateAddress = [...addressList];
      updateAddress[updateAddressId] = value;

      setAddressList(updateAddress);
    } else {
      setAddressList([...addressList, value]);
    }

    setUpdateAddressId(null);
    setIsAddressEmptyError(false);
    setIsOpenAddAddressModal(false);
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
  };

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
      {!hasFieldErrors(createFieldsError) && (
        <FullAlertError error={createError} />
      )}

      <Card
        title={getTranslation("customer.createCustomer")}
        extra={
          <div className="stage_detail_header_btn_container">
            <Link to={routePaths.customers}>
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
          <Form form={form} onFinish={onFinish} layout="vertical">
            <div className="create_update_customer">
              <Input
                label={getTranslation("customer.companyName")}
                name="name"
                rules={[
                  {
                    required: true,
                    message: getTranslation("global.nameError"),
                  },
                ]}
                placeholder={getTranslation("global.namePlaceholder")}
                testId="name-input"
              />
              <Input
                label={getTranslation("customer.contactName")}
                name="ownerName"
                rules={[
                  {
                    required: true,
                    message: getTranslation("global.ownerNameError"),
                  },
                ]}
                placeholder={getTranslation("global.ownerNamePlaceholder")}
                testId="ownerName-input"
              />
              <PhoneInput
                label={getTranslation("global.phoneNumber")}
                name="phoneNumber"
                rules={[
                  {
                    required: true,
                    message: getTranslation("global.phoneNumberErrMsg"),
                  },
                ]}
              />

              <Input
                label={getTranslation("global.email")}
                name="email"
                required
                rules={[{ validator: emailValidator }]}
                placeholder={getTranslation("global.emailPlaceholder")}
              />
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
              <Input label="Fssai" name="fssai" placeholder="Enter fssai" />
              <Input
                label={getTranslation("global.panNumber")}
                name="pan"
                placeholder="Enter pan number"
                rules={[
                  {
                    pattern: REGEX.PAN_NUMBER_VALIDATION,
                    message: getTranslation("global.panNumberError"),
                  },
                ]}
              />
              <Input
                label={getTranslation("global.tanNumber")}
                name="tan"
                placeholder={getTranslation("global.enterTanNumber")}
              />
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

            <div>
              <div className="add_address_header">
                <p className="heading3" style={{ fontWeight: 600 }}>
                  {getTranslation("global.addresses")}
                </p>
                <AddAddresModal
                  isOpenAddAddressModal={isOpenAddAddressModal}
                  setIsOpenAddAddressModal={setIsOpenAddAddressModal}
                  onAddressSubmit={onAddressSubmit}
                  addressForm={addressForm}
                  updateId={updateAddressId}
                  setUpdateId={setUpdateAddressId}
                />
              </div>

              {addressList.length > 0 ? (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 1fr",
                    gap: "20px",
                  }}
                >
                  {addressList.map((address, index) => (
                    <Card key={index} style={{ position: "relative" }}>
                      <div
                        className="address_number address_delete"
                        onClick={(e) => {
                          handleDeleteAddress(index);
                          e.preventDefault();
                        }}
                      >
                        <IoMdClose />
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

                      <Button
                        label={getTranslation("customer.editAddress")}
                        style={{
                          padding: "10px",
                          fontSize: "16px",
                          marginTop: "10px",
                        }}
                        onClick={() => handleEditAddress(address, index)}
                      />
                    </Card>
                  ))}
                </div>
              ) : (
                <Empty />
              )}

              {isAddressEmptyError && (
                <p className="heading5 error">
                  {getTranslation("customer.addressError")}
                </p>
              )}
            </div>
          </Form>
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
          label={getTranslation("global.create")}
          style={{ width: "200px" }}
          onClick={() => form.submit()}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default CustomerCreateUpdate;
