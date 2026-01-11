import React, { useMemo, useState } from "react";
import Modal from "./Modal.jsx";

function Stars({ value, onChange }) {
  return (
    <div className="starsRow">
      {[1,2,3,4,5].map((n) => (
        <button
          key={n}
          type="button"
          className={`starBtn ${value >= n ? "starOn" : ""}`}
          onClick={() => onChange(n)}
          aria-label={`${n} star`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default function RatingModal({ store, initialRating, onCancel, onConfirm }) {
  const [rating, setRating] = useState(initialRating || 0);
  const canSubmit = rating >= 1 && rating <= 5;

  const subtitle = useMemo(() => {
    if (!store) return "";
    return `${store.name} • ${store.address}`;
  }, [store]);

  return (
    <Modal
      title="Rate Store"
      onClose={onCancel}
      footer={
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <button className="btn btn-outline" onClick={onCancel}>Cancel</button>
          <button className="btn" disabled={!canSubmit} onClick={() => onConfirm(rating)}>
            Continue
          </button>
        </div>
      }
    >
      <div className="muted">{subtitle}</div>
      <div style={{ marginTop: 10 }}>
        <div className="muted">Select your rating (1–5):</div>
        <Stars value={rating} onChange={setRating} />
        {initialRating ? (
          <div className="muted" style={{ marginTop: 6 }}>Your current rating: <b>{initialRating}</b></div>
        ) : (
          <div className="muted" style={{ marginTop: 6 }}>You haven't rated this store yet.</div>
        )}
      </div>
    </Modal>
  );
}
