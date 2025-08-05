// Commented code is for future

import PageLoading from "@/components/common/loading/PageLoading";
import { CURRENCY_SYMBOL } from "@/config/consts";
import { useAppSelector } from "@/hooks/redux";
import requestingSelector from "@/redux/requesting/requestingSelector";
import SaleActions from "@/redux/sale/actions";
import SalesSelectors from "@/redux/sale/selectors";
import { STANDARD_DATE_FORMAT_2 } from "@/utilities/time";
import moment from "moment";
import React from "react";

interface InvoiceDetailListProps {
  label: string;
  value: string;
  style?: React.CSSProperties;
}

const InvoiceDetailList: React.FC<InvoiceDetailListProps> = ({
  label,
  value,
  style = {},
}) => {
  return (
    <div className="invoice-detail-list" style={{ ...style }}>
      <p className="label">{label}</p>
      <p className="value">{value}</p>
    </div>
  );
};
interface InvoiceProps {
  imagePreviewLoading: boolean;
  imagePreview: string | null;
  componentRef: any;
  totalPrice: number;
}

const Invoice: React.FC<InvoiceProps> = ({
  imagePreviewLoading,
  imagePreview,
  componentRef,
  totalPrice,
}) => {
  const saleInvoiceDetails = useAppSelector(
    SalesSelectors.SelectSelectedSaleInvoice
  );

  const loading = useAppSelector((state) =>
    requestingSelector(state, [SaleActions.SALE_INVOICE_DETAILS])
  );

  if (loading || imagePreviewLoading) {
    return <PageLoading />;
  }

  return (
    <div>
      {imagePreview && (
        <img
          src={imagePreview}
          alt="Preview"
          style={{ maxWidth: "100%", width: "210mm", height: "100%" }}
        />
      )}

      <div
        className="invoice"
        ref={componentRef}
        style={{
          display: imagePreview ? "none" : "block",
        }}
      >
        <div className="invoice-header">
          <div>
            {/* <div className="invoice-logo">
              <img src={Images.LOGO} alt="logo" />
            </div> */}

            <p className="company-name">
              {saleInvoiceDetails?.customer?.name ?? "-"}
            </p>
            {saleInvoiceDetails?.customerAddress?.area ? (
              <p className="company-address">
                {saleInvoiceDetails?.customerAddress?.area ?? ""},{" "}
                {saleInvoiceDetails?.customerAddress?.city ?? ""},{" "}
                {saleInvoiceDetails?.customerAddress?.state ?? ""},
                {saleInvoiceDetails?.customerAddress?.country ?? ""},
                {saleInvoiceDetails?.customerAddress?.pinCode ?? ""}
              </p>
            ) : (
              "-"
            )}
            <p className="gst-number">
              GSTIN: {saleInvoiceDetails?.legal?.gst ?? "-"}
            </p>
          </div>

          <p className="invoice-text">INVOICE</p>
        </div>

        <div className="header-divider" />

        <div className="invoice-details">
          <InvoiceDetailList
            label="Invoice number"
            value={saleInvoiceDetails?.invoiceNumber ?? "-"}
          />
          <InvoiceDetailList
            label="Invoice date"
            value={
              saleInvoiceDetails?.invoiceDate
                ? moment(saleInvoiceDetails.invoiceDate).format(
                    STANDARD_DATE_FORMAT_2
                  )
                : "-"
            }
          />
          <InvoiceDetailList
            label="Terms"
            value={saleInvoiceDetails?.terms ?? "-"}
          />
          <InvoiceDetailList
            label="Due date"
            value={
              saleInvoiceDetails?.dueDate
                ? moment(saleInvoiceDetails.dueDate).format(
                    STANDARD_DATE_FORMAT_2
                  )
                : "-"
            }
          />
          <InvoiceDetailList
            label="Place of supply"
            value={saleInvoiceDetails?.placeOfSupply ?? "-"}
          />
          <InvoiceDetailList
            label="FSSAI no"
            value={saleInvoiceDetails?.legal?.fssai ?? "-"}
          />
          <InvoiceDetailList
            label="Contact number"
            value={saleInvoiceDetails?.customer?.phoneNumber ?? "-"}
          />
          <InvoiceDetailList
            label="Email"
            value={saleInvoiceDetails?.customer?.customerEmail ?? "-"}
          />
        </div>
        <div className="invoice-details billing-divider">
          <InvoiceDetailList
            style={{ display: "block" }}
            label="Billing address"
            value={`${saleInvoiceDetails?.billingAddress?.area ?? ""}, ${
              saleInvoiceDetails?.billingAddress?.city ?? ""
            }, ${saleInvoiceDetails?.billingAddress?.state ?? ""}, ${
              saleInvoiceDetails?.billingAddress?.country ?? ""
            }, ${saleInvoiceDetails?.billingAddress?.pinCode ?? ""}`}
          />
          <InvoiceDetailList
            style={{ display: "block" }}
            label="Shipping address"
            value={`${saleInvoiceDetails?.shippingAddress?.area ?? ""}, ${
              saleInvoiceDetails?.shippingAddress?.city ?? ""
            }, ${saleInvoiceDetails?.shippingAddress?.state ?? ""}, ${
              saleInvoiceDetails?.shippingAddress?.country ?? ""
            }, ${saleInvoiceDetails?.shippingAddress?.pinCode ?? ""}`}
          />
        </div>

        <div className="invoice-table">
          <div className="table-row row-header">
            <p className="table-header-text">Name</p>
            <p className="table-header-text">HSN/SAC</p>
            <p className="table-header-text">Quantity</p>
            <p className="table-header-text">Rate</p>
            <p className="table-header-text">Amount</p>
          </div>
          {saleInvoiceDetails?.items?.map((crop) => (
            <div className="table-row">
              <div>
                <p className="table-value-text">{crop.crop?.name ?? "-"}</p>
                {/* <p className="sku-text">{crop.SKU}</p> */}
              </div>
              <p className="table-value-text">{crop?.hsn ?? "-"}</p>
              <p className="table-value-text">
                {crop?.qty ?? "-"} {crop?.unit ?? "-"}
              </p>
              <p className="table-value-text">
                {CURRENCY_SYMBOL} {crop.price}
              </p>
              <p className="table-value-text">
                {CURRENCY_SYMBOL}{" "}
                {crop.price && crop.qty ? crop.price * +crop.qty : "-"}
              </p>
            </div>
          ))}
        </div>
        <div className="table-row">
          {saleInvoiceDetails?.bankDetail ? (
            <div>
              <p className="bank-detail-text">Bank details</p>

              <p className="bank-detail">
                Bank name: {saleInvoiceDetails?.bankDetail?.bankName ?? "-"}
              </p>
              <p className="bank-detail">
                {" "}
                A/C no: {saleInvoiceDetails?.bankDetail?.accountNo ?? "-"}
              </p>
              <p className="bank-detail">
                Type: Current branch:{" "}
                {saleInvoiceDetails?.bankDetail?.branch ?? "-"}
              </p>
              <p className="bank-detail">
                IFSC code: {saleInvoiceDetails?.bankDetail?.ifscCode ?? "-"}
              </p>

              {/* <div>
            <img src={Images.QR_CODE} alt="qr-code" className="qr-code" />
            <p className="bank-detail">Scan the QR code for UPI Payment</p>
          </div> */}
            </div>
          ) : (
            <div></div>
          )}
          <div />
          <div />
          <div>
            <p className="sub-price">Sub total</p>
            {/* <p className="sub-price">Tax</p> */}
            <p className="total-price">Grand total</p>
            {/* <p className="sub-price due-balance">Balance Due</p> */}
          </div>
          <div>
            <p className="sub-price">
              {CURRENCY_SYMBOL} {totalPrice}
            </p>
            {/* <p className="sub-price">{CURRENCY_SYMBOL} 10</p> */}
            <p className="total-price">
              {CURRENCY_SYMBOL} {totalPrice}
            </p>
            {/* <p className="sub-price due-balance">
            {CURRENCY_SYMBOL} {saleInvoiceDetails?.dueDate ?? "0"}
            </p> */}
          </div>
        </div>

        <div className="sign-divider">
          <p>Sanket Jiwane</p>
        </div>
      </div>
    </div>
  );
};

export default Invoice;
