import Button from "@/components/common/button";
import Form, { FormItem } from "@/components/common/form";
import Input from "@/components/common/input";
import Modal from "@/components/ui/modal";
import Select from "@/components/ui/select";
import { getTranslation } from "@/translation/i18n";
import { AddressType, AddressTypeOptions } from "./types";

interface AddAddresModalProps {
  isOpenAddAddressModal: boolean;
  addressForm: any;
  setIsOpenAddAddressModal: (value: boolean) => void;
  onAddressSubmit: (value: address) => void;
  updateId?: number | null | undefined | string;
  setUpdateId?: (value: any) => void;
  buttonStyle?: React.CSSProperties;
  loading?: boolean;
  isHideTypeField?: boolean;
  buttonTxt?: string;
}

type address = {
  area: string;
  pinCode: string;
  state: string;
  country: string;
  city: string;
  type: AddressType;
};

const AddAddresModal: React.FC<AddAddresModalProps> = ({
  isOpenAddAddressModal,
  setIsOpenAddAddressModal,
  onAddressSubmit,
  addressForm,
  updateId,
  setUpdateId = () => {},
  buttonStyle = {},
  loading = false,
  buttonTxt,
  isHideTypeField = false,
}) => {
  const handleCloseAddAddressModal = () => {
    addressForm.resetFields();
    setIsOpenAddAddressModal(false);
    setUpdateId(null);
  };

  const handleOpenAddAddressModal = () => {
    setIsOpenAddAddressModal(true);
  };
  const handleAddAddress = (values: address) => {
    const payload = {
      ...values,
      country: "india",
    };

    onAddressSubmit(payload);
    addressForm.resetFields();
  };

  return (
    <div>
      <div>
        <Button
          label={buttonTxt || getTranslation("global.addAddress")}
          onClick={handleOpenAddAddressModal}
          style={{ ...buttonStyle }}
        />
      </div>

      <Modal
        open={isOpenAddAddressModal}
        title={
          typeof updateId === "number"
            ? getTranslation("global.updateAddress")
            : getTranslation("global.addAddress")
        }
        onOk={() => addressForm.submit()}
        onCancel={handleCloseAddAddressModal}
        style={{ minWidth: "50vw" }}
        confirmLoading={loading}
      >
        <Form form={addressForm} onFinish={handleAddAddress}>
          <div className="add_customer_address">
            <Input
              label={getTranslation("global.street")}
              name="area"
              rules={[
                {
                  required: true,
                  message: getTranslation("global.streetError"),
                },
              ]}
              placeholder={getTranslation("global.streetPlaceholder")}
            />
            <Input
              label={getTranslation("global.city")}
              name="city"
              rules={[
                {
                  required: true,
                  message: getTranslation("global.cityError"),
                },
              ]}
              placeholder={getTranslation("global.cityPlaceholder")}
            />

            <Input
              label={getTranslation("global.pincode")}
              name="pinCode"
              type="number"
              rules={[
                {
                  required: true,
                  message: getTranslation("global.pincodeError"),
                },
              ]}
              placeholder={getTranslation("global.pincodePlaceholder")}
            />
            <Input
              label={getTranslation("global.state")}
              name="state"
              rules={[
                {
                  required: true,
                  message: getTranslation("global.stateError"),
                },
              ]}
              placeholder={getTranslation("global.statePlaceholder")}
            />

            <FormItem
              name="type"
              label={getTranslation("global.addressType")}
              rules={[
                {
                  required: true,
                  message: getTranslation("global.addressTypeError"),
                },
              ]}
            >
              <Select
                disabled={isHideTypeField}
                placeholder={getTranslation("global.addressTypePlaceholder")}
                options={AddressTypeOptions}
                style={{ width: "100%" }}
              />
            </FormItem>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default AddAddresModal;
