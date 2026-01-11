import React from "react";
import Modal from "./Modal.jsx";

export default function ConfirmModal({ title = "Confirm", message, onCancel, onConfirm }) {
  return (
    <Modal
      title={title}
      onClose={onCancel}
      footer={
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <button className="btn btn-outline" onClick={onCancel}>Cancel</button>
          <button className="btn" onClick={onConfirm}>Confirm</button>
        </div>
      }
    >
      <div style={{ lineHeight: 1.4 }}>{message}</div>
    </Modal>
  );
}
