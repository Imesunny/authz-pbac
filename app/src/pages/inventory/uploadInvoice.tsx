import AlertError from "@/components/common/error/AlertError";
import Table from "@/components/ui/table";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import InventoryActions from "@/redux/inventory/actions";
import InventorySelectors from "@/redux/inventory/selectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import { convertBytesToMb } from "@/utilities/typeConversion";
import { DeleteOutlined, UploadOutlined } from "@ant-design/icons";
import { Button, Popconfirm } from "antd";
import { TableProps } from "antd/lib";
import { cloneDeep } from "lodash";
import React, { useRef, useState } from "react";
import "./style.scss";

const selectError = makeSelectErrorModel();

const UploadInvoice: React.FC = () => {
  const dispatch = useAppDispatch();
  const inputUploadFileRef: any = useRef(null);

  const [invoiceDeleteId, setInvoiceDeleteId] = useState("");

  const selectedInventory = useAppSelector(
    InventorySelectors.selectSelectedInventory
  );

  const deleteError = useAppSelector((state) =>
    selectError(state, InventoryActions.DELETE_INVENTORY_INVOICE_FINISHED)
  );

  const deleteLoading = useAppSelector((state) =>
    requestingSelector(state, [InventoryActions.DELETE_INVENTORY_INVOICE])
  );

  const viewError = useAppSelector((state) =>
    selectError(state, InventoryActions.VIEW_INVENTORY_INVOICE_FINISHED)
  );

  const uploadLoading = useAppSelector((state) =>
    requestingSelector(state, [InventoryActions.UPLOAD_INVENTORY_INVOICE])
  );

  const uploadError = useAppSelector((state) =>
    selectError(state, InventoryActions.UPLOAD_INVENTORY_INVOICE_FINISHED)
  );

  const onUploadClick = () => {
    inputUploadFileRef?.current?.click();
  };

  function uploadFile(e: React.ChangeEventHandler<HTMLInputElement> | any) {
    const { files } = e.target;
    const fileList = [...files];

    dispatch(
      InventoryActions.startUploadInventoryInvoice({
        files: fileList,
        inventoryId: selectedInventory.inventoryId,
      })
    );
  }

  const handleDeleteInvoice = (uploadId: string) => {
    setInvoiceDeleteId(uploadId);

    dispatch(
      InventoryActions.deleteInventoryInvoice({
        uploadId,
        inventoryId: selectedInventory.inventoryId,
      })
    );
  };

  const handleViewInvoice = (uploadId: string) => {
    dispatch(
      InventoryActions.viewInventoryInvoice({
        uploadId,
        inventoryId: selectedInventory.inventoryId,
      })
    );
  };

  const columns: TableProps["columns"] = [
    {
      title: getTranslation("global.name"),
      dataIndex: "fileName",
      key: "1",
      render: (_, record) => {
        return (
          <p
            style={{ cursor: "pointer" }}
            onClick={() => handleViewInvoice(record.uploadId)}
          >
            {record?.fileName}
          </p>
        );
      },
    },
    {
      title: getTranslation("global.size"),
      dataIndex: "size",
      key: "2",
      render: (_, record) => {
        return convertBytesToMb(record.size) + " MB";
      },
    },
    {
      title: getTranslation("global.action"),
      dataIndex: "size",
      key: "3",
      render: (_, record) => {
        return (
          <Popconfirm
            title={getTranslation("global.areYouSure")}
            okText={getTranslation("global.yes")}
            cancelText={getTranslation("global.cancel")}
            onConfirm={() => handleDeleteInvoice(record.uploadId)}
          >
            <Button
              icon={<DeleteOutlined />}
              type="default"
              loading={invoiceDeleteId === record.uploadId && deleteLoading}
              danger
              style={{ padding: "0px 15px" }}
            />
          </Popconfirm>
        );
      },
    },
  ];

  return (
    <div className="invoice_upload">
      <div className="invoice_upload_header">
        <p className="heading3">Invoices</p>
        <Button
          type="primary"
          icon={<UploadOutlined />}
          onClick={onUploadClick}
          loading={uploadLoading}
        >
          <input
            type="file"
            multiple
            ref={inputUploadFileRef}
            className="d-none"
            onChange={uploadFile}
          />
          Upload
        </Button>
      </div>
      <AlertError error={deleteError} />
      <AlertError error={viewError} />
      <AlertError error={uploadError} />

      <Table
        columns={columns}
        dataSource={
          selectedInventory.files ? cloneDeep(selectedInventory.files) : []
        }
      />
    </div>
  );
};

export default UploadInvoice;
