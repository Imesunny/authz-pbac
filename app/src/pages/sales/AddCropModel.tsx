import Button from "@/components/common/button";
import Form, { FormItem } from "@/components/common/form";
import Modal from "@/components/ui/modal";
import Select from "@/components/ui/select";
import { getTranslation } from "@/translation/i18n";
import React, { useEffect } from "react";
import { formatArrayForOptions } from "../polyhouse/polyhouseDetails/Components/LifeCycle/util";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import InventorySelectors from "@/redux/inventory/selectors";
import Input from "@/components/common/input";
import FarmSelectors from "@/redux/farm/farmSelectors";
import InventoryActions from "@/redux/inventory/actions";
import { Inventory } from "../inventory/types";
import { SaleItem } from "./type";
import { FormInstance } from "antd";

interface AddCropModelProps {
  setIsOpenAddCropModal: (isOpen: boolean) => void;
  isOpenAddCropModal: boolean;
  updateId: number | undefined | null;
  cropForm: FormInstance;
  setUpdateId?: (value: any) => void;
  loading?: boolean;
  onCropSubmit: (value: any) => void;
  btnStyle?: React.CSSProperties;
}

const AddCropModel: React.FC<AddCropModelProps> = ({
  setIsOpenAddCropModal,
  isOpenAddCropModal,
  updateId,
  cropForm,
  setUpdateId = () => {},
  loading = false,
  onCropSubmit,
  btnStyle,
}) => {
  const dispatch = useAppDispatch();
  const inventoryList = useAppSelector(InventorySelectors.selectInventories);
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const handleOpenAddCropModal = () => {
    setIsOpenAddCropModal(true);
  };

  const handleCloseAddCropModal = () => {
    cropForm.resetFields();
    setIsOpenAddCropModal(false);
    setUpdateId(null);
  };

  const handleAddCrop = (values: SaleItem) => {
    const payload: SaleItem = {
      cropId: values.cropId,
      cropPrice: +values.cropPrice,
      quantity: +values.quantity,
      hsn: values.hsn,
      crop: inventoryList.find(
        (crop: Inventory) => crop.productId === values.cropId
      ),
    };

    payload.unit = payload.crop?.unit;

    onCropSubmit(payload);
    cropForm.resetFields();
  };

  useEffect(() => {
    if (selectedFarmId) {
      dispatch(InventoryActions.fetchInventories());
    }
  }, [selectedFarmId]);

  return (
    <div>
      <div>
        <Button
          label={getTranslation("sale.addCrop")}
          onClick={handleOpenAddCropModal}
          style={{ ...btnStyle }}
        />
      </div>

      <Modal
        open={isOpenAddCropModal}
        title={
          typeof updateId === "number"
            ? getTranslation("sale.updateCrop")
            : getTranslation("sale.addCrop")
        }
        onOk={() => cropForm.submit()}
        onCancel={handleCloseAddCropModal}
        style={{ minWidth: "50vw" }}
        confirmLoading={loading}
      >
        <Form form={cropForm} onFinish={handleAddCrop}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `1fr 1fr`,
              columnGap: "30px",
              alignItems: "center",
              marginTop: "20px",
            }}
          >
            <FormItem
              name="cropId"
              label={getTranslation(
                "polyhouse.polyhouseDetails.lifecycle.crop"
              )}
              rules={[
                {
                  required: true,
                  message: getTranslation(
                    "polyhouse.polyhouseDetails.lifecycle.selectCrop"
                  ),
                },
              ]}
              layout="vertical"
            >
              <Select
                placeholder={getTranslation(
                  "polyhouse.polyhouseDetails.lifecycle.selectCrop"
                )}
                options={formatArrayForOptions(inventoryList, "productId")}
                style={{ width: "100%" }}
                allowClear
              />
            </FormItem>
            <Input
              label={getTranslation("sale.cropPrice")}
              name="cropPrice"
              type="number"
              rules={[
                {
                  required: true,
                  message: getTranslation("sale.cropPriceError"),
                },
              ]}
              placeholder={getTranslation("sale.cropPricePlaceholder")}
            />{" "}
            <Input
              label={getTranslation("inventoryManagement.quantity")}
              placeholder={getTranslation("global.quantityPlaceholder")}
              type="number"
              name="quantity"
              rules={[
                {
                  required: true,
                  message: getTranslation("global.quantityErrorMsg"),
                },
              ]}
            />
            <Input
              label={getTranslation("sale.hsn")}
              placeholder={getTranslation("sale.enterHsn")}
              name="hsn"
            />
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default AddCropModel;
