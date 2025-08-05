import Button from "@/components/common/button";
import FullAlertError from "@/components/common/error/FullAlertError";
import Card from "@/components/ui/card";
import Table from "@/components/ui/table";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { dateWithTimeFormat } from "@/pages/polyhouse/utills";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import requestingSelector from "@/redux/requesting/requestingSelector";
import SoilHealthActions from "@/redux/soilHealth/actions";
import SoilHealthSelectors from "@/redux/soilHealth/selectors";
import { getTranslation } from "@/translation/i18n";
import { errorToast } from "@/utilities/toast";
import { ReloadOutlined } from "@ant-design/icons";
import { Modal, Spin, Tooltip } from "antd";
import { TableProps } from "antd/lib";
import moment from "moment";
import { useEffect, useState } from "react";
import { usePDF } from "react-to-pdf";

const selectError = makeSelectErrorModel();

const SoilHealth = () => {
  const dispatch = useAppDispatch();

  const [isOpen, setIsOpen] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [selectedTestOrder, setSelectedTestOrder] = useState<any>(null);
  const [originalBodyStyles, setOriginalBodyStyles] = useState<string>("");
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(false);

  const soilHealthTestOrders = useAppSelector(
    SoilHealthSelectors.SelectSoilHealthTestOrders
  );
  const soilHealthTestDetails = useAppSelector(
    SoilHealthSelectors.SelectSoilHealthTestDetails
  );

  const { toPDF, targetRef } = usePDF({
    filename: `soil-test-report-${Date.now()}.pdf`,
    page: {
      margin: 20,
      format: "A4",
    },
  });

  const handlePDFGeneration = async () => {
    setIsGeneratingPDF(true);

    // Temporarily modify the container for PDF generation
    const container = targetRef.current;
    if (container) {
      const originalStyle = {
        height: container.style.height,
        overflow: container.style.overflow,
        border: container.style.border,
        borderRadius: container.style.borderRadius,
      };

      // Remove constraints for PDF generation
      container.style.height = "auto";
      container.style.overflow = "visible";
      container.style.border = "none";
      container.style.borderRadius = "0";

      // Generate PDF
      await toPDF();

      // Restore original styles
      container.style.height = originalStyle.height;
      container.style.overflow = originalStyle.overflow;
      container.style.border = originalStyle.border;
      container.style.borderRadius = originalStyle.borderRadius;
    }

    setIsGeneratingPDF(false);
  };

  const loading = useAppSelector((state) =>
    requestingSelector(state, [
      SoilHealthActions.REQUEST_SOIL_HEALTH_TEST_ORDERS,
    ])
  );
  const testLoading = useAppSelector((state) =>
    requestingSelector(state, [
      SoilHealthActions.REQUEST_SOIL_HEALTH_TEST_DETAILS,
    ])
  );

  const testOrdersError = useAppSelector((state) =>
    selectError(
      state,
      SoilHealthActions.REQUEST_SOIL_HEALTH_TEST_ORDERS_FINISHED
    )
  );
  const testDetailsError = useAppSelector((state) =>
    selectError(
      state,
      SoilHealthActions.REQUEST_SOIL_HEALTH_TEST_DETAILS_FINISHED
    )
  );

  const onRefresh = () => {
    dispatch(
      SoilHealthActions.requestSoilHealthTestOrders({
        type: "organization",
        organization: "6875db039c00380c4a52696f",
      })
    );
  };

  const handleViewTestReport = (record: any) => {
    if (!record?.test?.id) {
      errorToast("Test ID not found");
      return;
    }

    setSelectedTestOrder(record);

    dispatch(SoilHealthActions.requestSoilHealthTestDetails(record.test.id));
    setIsOpen(true);
  };

  const columns: TableProps["columns"] = [
    {
      title: "ID",
      dataIndex: "computedID",
      key: "1",
    },
    {
      title: "Farmers",
      dataIndex: "farmer",
      render: (_, record) => {
        return record?.farmer?.name || "-";
      },
    },
    {
      title: "Phone",
      dataIndex: "farmer",
      render: (_, record) => {
        return record?.farmer?.phone || "-";
      },
    },
    {
      title: "Plot Address",
      dataIndex: "plot",
      render: (_, record) => {
        return record.plot?.address || "-";
      },
    },
    {
      title: "Completed At",
      dataIndex: "testCompletedAt",
      render: (_, record) => {
        let date = record?.testCompletedAt || record?.test?.testCompletedAt;
        return date ? moment(date).format(dateWithTimeFormat) : "-";
      },
    },
    {
      title: "Action",
      dataIndex: "action",
      render: (_, record) => {
        return (
          <Button
            label="View Test Report"
            style={{ padding: "0 10px" }}
            onClick={() => handleViewTestReport(record)}
            loading={testLoading}
          />
        );
      },
    },
  ];

  const handleModalClose = () => {
    setIsOpen(false);
    setSelectedTestOrder(null);

    if (originalBodyStyles !== undefined) {
      document.body.style.cssText = originalBodyStyles;
    }

    const modifiedElements = document.querySelectorAll("[data-pdf-modified]");
    modifiedElements.forEach((element) => {
      element.removeAttribute("data-pdf-modified");
      (element as HTMLElement).style.cssText = "";
    });

    document.body.offsetHeight;

    setOriginalBodyStyles("");
    setIsGeneratingPDF(false);
  };

  const handlePrintReport = () => {
    if (!soilHealthTestDetails?.html) {
      errorToast("No test data available for printing");
      return;
    }

    setIsGeneratingPDF(true);

    try {
      // Create a hidden iframe for printing
      const iframe = document.createElement("iframe");
      iframe.style.position = "absolute";
      iframe.style.top = "-9999px";
      iframe.style.left = "-9999px";
      iframe.style.width = "1px";
      iframe.style.height = "1px";

      document.body.appendChild(iframe);

      const iframeDoc =
        iframe.contentDocument || iframe.contentWindow?.document;

      if (!iframeDoc) {
        throw new Error("Could not access iframe document");
      }

      iframeDoc.open();
      iframeDoc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Soil Test Report - ${
            selectedTestOrder?.computedID || "Report"
          }</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              margin: 0;
              padding: 20px;
              color: #000;
              background: white;
              font-size: 12px;
              line-height: 1.4;
            }
            
            @page {
              margin: 1cm;
              size: A4;
            }
            
            table {
              border-collapse: collapse;
              width: 100%;
              margin-bottom: 15px;
            }
            
            th, td {
              border: 1px solid #ddd;
              padding: 8px;
              text-align: left;
              font-size: 11px;
            }
            
            th {
              background-color: #f5f5f5;
              font-weight: bold;
            }
            
            img {
              max-width: 100%;
              height: auto;
            }
            
            * {
              -webkit-print-color-adjust: exact !important;
              color-adjust: exact !important;
            }
            
            @media print {
              body { margin: 0; padding: 15px; }
              .no-print { display: none !important; }
            }
          </style>
        </head>
        <body>
          ${soilHealthTestDetails?.html}
        </body>
      </html>
    `);
      iframeDoc.close();

      // Wait for content to load
      iframe.onload = () => {
        setTimeout(() => {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();

          document.body.removeChild(iframe);
          setIsGeneratingPDF(false);
        }, 500);
      };
    } catch (error) {
      errorToast("Failed to open print dialog");
      setIsGeneratingPDF(false);
    }
  };

  const handleDeviceSpecificAction = () => {
    if (isMobileOrTablet) {
      handlePDFGeneration();
    } else {
      handlePrintReport();
    }
  };

  useEffect(() => {
    if (soilHealthTestOrders.length === 0) {
      onRefresh();
    }
  }, []);

  useEffect(() => {
    const checkDeviceType = () => {
      const isMobileTablet = window.innerWidth <= 1024;
      setIsMobileOrTablet(isMobileTablet);
    };

    checkDeviceType();
    window.addEventListener("resize", checkDeviceType);

    return () => window.removeEventListener("resize", checkDeviceType);
  }, []);

  return (
    <Card
      title={getTranslation("sidebar.soilHealth")}
      extra={
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Tooltip title={getTranslation("global.refresh")}>
            <Button
              className="refreshButton"
              onClick={onRefresh}
              icon={<ReloadOutlined />}
              label={""}
              data-testid="refresh-button"
              type="default"
            />
          </Tooltip>
        </div>
      }
    >
      <FullAlertError error={testOrdersError} />

      <Table
        columns={columns}
        dataSource={soilHealthTestOrders}
        pagination={{ pageSize: 10 }}
        loading={loading}
        style={{
          fontSize: "10px",
        }}
      />

      <Modal
        title={
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <p>Test Report - {selectedTestOrder?.computedID || ""}</p>
          </div>
        }
        open={isOpen}
        onCancel={handleModalClose}
        width={1000}
        okText={isMobileOrTablet ? "Download PDF" : "Print Report"}
        loading={isGeneratingPDF}
        centered
        okButtonProps={{
          disabled: testLoading || isGeneratingPDF,
        }}
        onOk={handleDeviceSpecificAction}
        destroyOnClose={true}
      >
        <FullAlertError error={testDetailsError} />

        {testLoading ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "50px",
              justifyContent: "center",
            }}
          >
            <Spin />
            Loading test report...
          </div>
        ) : soilHealthTestDetails?.html ? (
          <div
            style={{
              border: "1.5px solid #d9d9d9",
              height: "600px",
              overflow: "auto",
              borderRadius: "10px",
            }}
            ref={targetRef}
            dangerouslySetInnerHTML={{ __html: soilHealthTestDetails?.html }}
          />
        ) : (
          <div style={{ textAlign: "center", padding: "50px" }}>
            No test report data available
          </div>
        )}
      </Modal>
    </Card>
  );
};

export default SoilHealth;
