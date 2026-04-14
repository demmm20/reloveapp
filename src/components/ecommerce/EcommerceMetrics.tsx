"use client"
import { DownloadIcon, GroupIcon, PlusIcon } from "@/icons";
import Badge from "../ui/badge/Badge";
import Select from "../form/Select";


export const EcommerceMetrics = () => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 md:gap-6">

      {/** Total Total Users */}
      {/* <!-- Metric Item Start --> */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-xl dark:bg-gray-800">
          <GroupIcon className="text-gray-800 size-6 dark:text-white/90" />
        </div>

        <div className="flex items-end justify-between mt-5">
          <div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Total User
            </span>
            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
              3,782
            </h4>
          </div>
          <div className="flex flex-col">
            <Badge color="success" >
              <PlusIcon />
              20%
            </Badge>
            <div>
              <p className="text-gray-800 dark:text-white/90">Vs last week</p>
            </div>
          </div>
        </div>
      </div>
      {/* <!-- Metric Item End --> */}


      {/** Total downlaods */}
      {/* <!-- Metric Item Start --> */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-xl dark:bg-gray-800">
          <DownloadIcon className="text-gray-800 dark:text-white/90" />
        </div>
        <div className="flex items-end justify-between mt-5">
          <div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Total Downloads
            </span>
            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
              5,359
            </h4>
          </div>

          <div className="flex flex-col">
            <Badge color="success" >
              <PlusIcon />
              20%
            </Badge>
            <div>
              <p className="text-gray-800 dark:text-white/90">Vs last week</p>
            </div>
          </div>
        </div>
      </div>
      {/* <!-- Metric Item End --> */}

      {/**total orders */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">

        <Select options={[
          {
            label: "Last 7 days",
            value: "option 1"
          }
        ]}
          onChange={() => { }}
          defaultValue="option 1"
        />
        <div className="flex items-end justify-between mt-5">
          <div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Total Orders
            </span>
            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
              4.214
            </h4>
          </div>

          <div className="flex flex-col">
            <Badge color="success" >
              <PlusIcon />
              20%
            </Badge>
            <div>
              <p className="text-gray-800 dark:text-white/90">Vs last week</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
