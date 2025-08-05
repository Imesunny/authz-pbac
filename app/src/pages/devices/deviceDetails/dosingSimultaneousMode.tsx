import Button from "@/components/common/button";
import Form, { FormItem } from "@/components/common/form";
import Modal from "@/components/ui/modal";
import Select from "@/components/ui/select";
import { getTranslation } from "@/translation/i18n";
import { useState } from "react";
import { generateSecondOptions } from "../utills";

const secondOptions = generateSecondOptions(60);

const DosingSimultaneousMode = () => {
  const [isOpen, setIsOpen] = useState(false);

  const handleModalOpenClose = () => {
    setIsOpen(!isOpen);
  };
  return (
    <div>
      <Button
        label={getTranslation("device.simultaneousModeSettings")}
        style={{ width: "auto" }}
        onClick={handleModalOpenClose}
      />
      <Modal
        open={isOpen}
        cancelText={getTranslation("global.cancel")}
        okText={getTranslation("global.ok")}
        onCancel={handleModalOpenClose}
        title={getTranslation("device.simultaneousModeSettings")}
      >
        <Form style={{ marginTop: "15px" }}>
          <FormItem label={getTranslation("device.doseTime")}>
            <Select
              style={{ width: "100%" }}
              placeholder={getTranslation("global.selectTime")}
              options={secondOptions}
              //   value={editingValues.time ? editingValues.time : null}
              //   onChange={(e) =>
              //     setEditingValues({
              //       ...editingValues,
              //       time: e,
              //     })
              //   }
            />
          </FormItem>
          <FormItem label={getTranslation("device.doseInterval")}>
            <Select
              style={{ width: "100%" }}
              placeholder={getTranslation("device.selectInterval")}
              options={secondOptions}
              //   value={editingValues.interval ? editingValues.interval : null}
              //   onChange={(e) =>
              //     setEditingValues({
              //       ...editingValues,
              //       interval: e,
              //     })
              //   }
            />
          </FormItem>
        </Form>
      </Modal>
    </div>
  );
};

export default DosingSimultaneousMode;
