import React from "react";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
// import DataTableOne from "../../components/tables/DataTables/TableOne/DataTableOne";
import DataTableTwo from "../../components/tables/DataTables/TableTwo/DataTableTwo";

export default function AdminLoginPage() {

  return (
<>
      <PageMeta
        title="React.js Data Tables Dashboard | TailAdmin - React.js Admin Dashboard Template"
        description="This is React.js Data Tables Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <PageBreadcrumb pageTitle="Data Relax" />
       <div className="space-y-5 sm:space-y-6">
        <ComponentCard title="Data Table Relax 2">
          <DataTableTwo />
        </ComponentCard>
        </div>
</>
  );
}
