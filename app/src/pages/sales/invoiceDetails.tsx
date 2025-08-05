import Button from "@/components/common/button";
import Card from "@/components/ui/card";
import routePaths from "@/config/routePaths";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import FarmSelectors from "@/redux/farm/farmSelectors";
import SaleActions from "@/redux/sale/actions";
import { useEffect, useRef, useState } from "react";
import { IoClose } from "react-icons/io5";
import { Link, useNavigate, useParams } from "react-router-dom";
import Invoice from "./invoice";
import "./style.scss";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import SalesSelectors from "@/redux/sale/selectors";
import { getTranslation } from "@/translation/i18n";

const InvoiceDetails = () => {
  const { saleId } = useParams();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const componentRef = useRef<HTMLDivElement>(null);

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imagePreviewLoading, setImagePreviewLoading] =
    useState<boolean>(false);
  const [totalPrice, setTotalPrice] = useState(0);

  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const saleInvoiceDetails = useAppSelector(
    SalesSelectors.SelectSelectedSaleInvoice
  );

  const handleBack = () => {
    navigate(-1);
  };

  const handleDownloadPDF = () => {
    if (imagePreview) {
      const pdf = new jsPDF("p", "mm", "a4");
      const imgWidth = 210;
      const imgHeight = 297;
      pdf.addImage(imagePreview, "PNG", 0, 0, imgWidth, imgHeight);
      pdf.save(`${saleInvoiceDetails?.customer?.name ?? ""} Invoice.pdf`);
    }
  };

  useEffect(() => {
    if (selectedFarmId) {
      dispatch(SaleActions.getSaleInvoiceDetails(saleId as string));
    }
  }, [selectedFarmId]);

  useEffect(() => {
    if (saleInvoiceDetails && saleInvoiceDetails.items) {
      let totalPrice = 0;

      saleInvoiceDetails.items.forEach((crop) => {
        totalPrice += crop.price * +crop.qty;
      });

      setTotalPrice(totalPrice);
    }
  }, [saleInvoiceDetails]);

  useEffect(() => {
    const convertToImage = async () => {
      setImagePreviewLoading(true);
      if (componentRef.current) {
        const canvas = await html2canvas(componentRef.current, { scale: 2 });
        const imgData = canvas.toDataURL("image/png");
        setImagePreview(imgData);
      }
      setImagePreviewLoading(false);
    };
    if (saleInvoiceDetails) {
      convertToImage();
    }
  }, [totalPrice, saleInvoiceDetails]);

  return (
    <div className="invoice-detail-container">
      <Card
        title={getTranslation("sale.saleInvoice")}
        bordered={false}
        extra={
          <div className="card-header">
            {imagePreview && (
              <Button
                label={getTranslation("sale.downloadInvoice")}
                onClick={handleDownloadPDF}
              />
            )}
            <Link
              to={routePaths.salesInvoiceUpdate.replace(
                ":saleId",
                saleId as string
              )}
            >
              <Button label={getTranslation("sale.updateInvoice")} />
            </Link>
            <div className="invoice-close">
              <IoClose size={20} className="close-icon" onClick={handleBack} />
            </div>
          </div>
        }
      >
        <div className="invoice-container">
          <Invoice
            imagePreview={imagePreview}
            imagePreviewLoading={imagePreviewLoading}
            componentRef={componentRef}
            totalPrice={totalPrice}
          />
        </div>
      </Card>
    </div>
  );
};

export default InvoiceDetails;
