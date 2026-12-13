import React from "react";
import AlertBanner from "./AlertBanner.jsx";

const ModalErrorBanner = ({ error, className = "" }) => {
  if (!error) return null;

  const message = typeof error === "string" ? error : error.message;
  const fieldErrors =
    typeof error === "object" && error !== null ? error.fieldErrors : null;

  if (!message && !fieldErrors) return null;

  const fieldEntries =
    fieldErrors && typeof fieldErrors === "object"
      ? Object.entries(fieldErrors).filter(([, val]) => Boolean(val))
      : [];

  return (
    <AlertBanner tone="error" className={className}>
      <div className="space-y-1">
        {message && <p className="font-medium">{message}</p>}
        {fieldEntries.length > 0 && (
          <ul className="list-disc list-inside space-y-0.5 opacity-90">
            {fieldEntries.map(([field, msg]) => (
              <li key={field}>
                <span className="font-semibold capitalize">{field}:</span> {msg}
              </li>
            ))}
          </ul>
        )}
      </div>
    </AlertBanner>
  );
};

export default ModalErrorBanner;
