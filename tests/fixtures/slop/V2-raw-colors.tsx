import React from "react";

export function InvoiceActions() {
  return (
    <section>
      <h1>Invoice list</h1>
      <button className="bg-purple-600 px-4">Save</button> {/* expect:V2-raw-colors */}
      <span style={{ color: "#fff" }}>Invoice list</span> {/* expect:V2-raw-colors */}
      <p className="text-white">Download report</p> {/* expect:V2-raw-colors */}
      <p>Download report</p>
      <h2>Statement import</h2>
    </section>
  );
}

export default InvoiceActions;
