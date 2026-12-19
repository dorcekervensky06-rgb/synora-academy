"use client";

export function PrintCertificateButton() {
  return <button type="button" className="print-certificate-button" onClick={() => window.print()}>Imprimer / Enregistrer en PDF</button>;
}
