import Form from "@/components/common/form";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import CustomerActions from "@/redux/customer/actions";
import CustomerSelectors from "@/redux/customer/selectors";
import SalesSelectors from "@/redux/sale/selectors";
import { getTranslation } from "@/translation/i18n";
import Fields from "@/utilities/fields/field";
import { REGEX } from "@/utilities/regex";
import { convertMilliSecondsToDate } from "@/utilities/time";
import { FormInstance } from "antd";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import { formatArrayForOptions } from "../polyhouse/polyhouseDetails/Components/LifeCycle/util";
import { PAYMENT_MODE } from "./addSale";
import EditableSaleField from "./editableSaleField";
import { SaleOrderStatus } from "./type";

interface SaleDetailsProps {
  form: FormInstance;
}

const PAYMENT_RECEIVED = [
  {
    label: getTranslation("global.yes"),
    value: "true",
  },
  {
    label: getTranslation("global.notYet"),
    value: "false",
  },
];

const SaleDetails = ({ form }: SaleDetailsProps) => {
  const dispatch = useAppDispatch();
  const selectedSale: any = useSelector(SalesSelectors.SelectSelectedSale);

  const customerList = useAppSelector(
    CustomerSelectors.SelectDenormalizeCustomer
  );

  const isFieldDisabled = selectedSale?.status === SaleOrderStatus.CLOSED;

  useEffect(() => {
    dispatch(CustomerActions.requestCustomer());
  }, []);

  return (
    <Form form={form}>
      <div className="user-details-sidebar" style={{ width: "100%" }}>
        <Fields
          info={[
            {
              label: getTranslation("global.customers"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableSaleField
                    isDisabled={isFieldDisabled}
                    form={form}
                    fieldName="customerId"
                    placeholder={getTranslation("sale.selectCustomer")}
                    value={selectedSale?.customer?.customerId}
                    udf={{
                      options: formatArrayForOptions(customerList, "id"),
                      onlyFromLov: true,
                      listOfValues: formatArrayForOptions(customerList, "id"),
                      initialValues: {
                        customerId: selectedSale?.customer?.customerId,
                      },
                    }}
                    type="string"
                  >
                    {selectedSale?.customer?.name || "-"}
                  </EditableSaleField>
                </div>
              ),
            },
            {
              label: getTranslation("sale.paymentMode"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableSaleField
                    isDisabled={isFieldDisabled}
                    form={form}
                    fieldName="paymentMode"
                    placeholder={getTranslation("sale.selectPaymentMode")}
                    value={selectedSale?.paymentMode}
                    udf={{
                      options: PAYMENT_MODE,
                      onlyFromLov: true,
                      listOfValues: PAYMENT_MODE,
                      initialValues: {
                        paymentMode: selectedSale?.paymentMode,
                      },
                    }}
                    type="string"
                  >
                    {selectedSale?.paymentMode || ""}
                  </EditableSaleField>
                </div>
              ),
            },
            {
              label: getTranslation("sale.orderDate"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableSaleField
                    isDisabled={isFieldDisabled}
                    fieldName="orderDate"
                    value={selectedSale?.orderDate}
                    placeholder="e.g: 2024-08-08"
                    form={form}
                    udf={{
                      inputDataTestId: "time-input",
                      id: selectedSale?.id,

                      initialValues: {
                        orderDate: selectedSale?.orderDate,
                      },
                      rules: [
                        {
                          required: true,
                          message: getTranslation("sale.orderDateError"),
                        },
                      ],
                    }}
                    type="date"
                  >
                    {selectedSale?.orderDate
                      ? convertMilliSecondsToDate(selectedSale?.orderDate)
                      : "-"}
                  </EditableSaleField>
                </div>
              ),
            },
            {
              label: getTranslation("sale.shipmentDate"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableSaleField
                    isDisabled={isFieldDisabled}
                    fieldName="shipmentDate"
                    value={selectedSale?.shipmentDate}
                    placeholder="e.g: 2024-08-08"
                    form={form}
                    udf={{
                      inputDataTestId: "time-input",
                      id: selectedSale?.id,

                      initialValues: {
                        shipmentDate: selectedSale?.shipmentDate,
                      },
                      rules: [
                        {
                          required: true,
                          message: getTranslation("sale.shipmentDateError"),
                        },
                      ],
                    }}
                    type="date"
                  >
                    {selectedSale?.shipmentDate
                      ? convertMilliSecondsToDate(selectedSale?.shipmentDate)
                      : "-"}
                  </EditableSaleField>
                </div>
              ),
            },
            {
              label: getTranslation("sale.paymentReceived"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableSaleField
                    isDisabled={isFieldDisabled}
                    form={form}
                    fieldName="paymentReceived"
                    placeholder={getTranslation("sale.selectPaymentMode")}
                    value={selectedSale?.paymentReceived}
                    udf={{
                      options: PAYMENT_RECEIVED,
                      onlyFromLov: true,
                      listOfValues: PAYMENT_RECEIVED,
                      initialValues: {
                        paymentReceived: selectedSale?.paymentReceived,
                      },
                    }}
                    type="string"
                  >
                    {selectedSale?.paymentReceived ? "Yes" : "Not yet"}
                  </EditableSaleField>
                </div>
              ),
            },
            {
              label: getTranslation("global.gstNumber"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableSaleField
                    isDisabled={isFieldDisabled}
                    fieldName="gst"
                    value={selectedSale?.legal?.gst}
                    placeholder={getTranslation("global.gstNumber")}
                    form={form}
                    udf={{
                      inputDataTestId: "firstName-input",
                      id: selectedSale?.id,
                      initialValues: {
                        gst: selectedSale?.legal?.gst,
                      },
                      rules: [
                        {
                          required: true,
                          message: getTranslation("global.gstNumberError"),
                        },
                        {
                          pattern: REGEX.GST_NUMBER_VALIDATION,
                          message: getTranslation(
                            "global.gstNumberInvalidError"
                          ),
                        },
                      ],
                    }}
                  >
                    {selectedSale?.legal?.gst || "-"}
                  </EditableSaleField>
                </div>
              ),
            },
            {
              label: getTranslation("global.fssai"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableSaleField
                    isDisabled={isFieldDisabled}
                    fieldName="fssai"
                    value={selectedSale?.legal?.fssai}
                    placeholder={getTranslation("global.fssaiPlaceholder")}
                    form={form}
                    udf={{
                      id: selectedSale?.id,
                      initialValues: {
                        fssai: selectedSale?.legal?.fssai,
                      },
                    }}
                  >
                    {selectedSale?.legal?.fssai || "-"}
                  </EditableSaleField>
                </div>
              ),
            },
            {
              label: getTranslation("global.panNumber"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableSaleField
                    isDisabled={isFieldDisabled}
                    fieldName="pan"
                    value={selectedSale?.legal?.pan}
                    placeholder={getTranslation("global.enterPanNumber")}
                    form={form}
                    udf={{
                      id: selectedSale?.id,
                      initialValues: {
                        pan: selectedSale?.legal?.pan,
                      },
                      rules: [
                        {
                          pattern: REGEX.PAN_NUMBER_VALIDATION,
                          message: getTranslation("global.panNumberError"),
                        },
                      ],
                    }}
                  >
                    {selectedSale?.legal?.pan || "-"}
                  </EditableSaleField>
                </div>
              ),
            },
            {
              label: getTranslation("global.tanNumber"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableSaleField
                    isDisabled={isFieldDisabled}
                    fieldName="tan"
                    value={selectedSale?.legal?.tan}
                    placeholder={getTranslation("global.enterTanNumber")}
                    form={form}
                    udf={{
                      id: selectedSale?.id,
                      initialValues: {
                        tan: selectedSale?.legal?.tan,
                      },
                    }}
                  >
                    {selectedSale?.legal?.tan || "-"}
                  </EditableSaleField>
                </div>
              ),
            },
            {
              label: getTranslation("sale.placeOfSupply"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableSaleField
                    isDisabled={isFieldDisabled}
                    fieldName="placeOfSupply"
                    value={selectedSale?.placeOfSupply}
                    placeholder={getTranslation("sale.enterPlaceOfSupply")}
                    form={form}
                    udf={{
                      id: selectedSale?.id,
                      initialValues: {
                        placeOfSupply: selectedSale?.placeOfSupply,
                      },
                    }}
                  >
                    {selectedSale?.placeOfSupply || "-"}
                  </EditableSaleField>
                </div>
              ),
            },
            {
              label: getTranslation("sale.terms"),
              value: (
                <div style={{ minHeight: "40px" }}>
                  <EditableSaleField
                    isDisabled={isFieldDisabled}
                    fieldName="terms"
                    value={selectedSale?.terms}
                    placeholder={getTranslation("sale.enterTerms")}
                    form={form}
                    udf={{
                      id: selectedSale?.id,
                      initialValues: {
                        terms: selectedSale?.terms,
                      },
                    }}
                  >
                    {selectedSale?.terms || "-"}
                  </EditableSaleField>
                </div>
              ),
            },
          ]}
        />
      </div>
    </Form>
  );
};

export default SaleDetails;
