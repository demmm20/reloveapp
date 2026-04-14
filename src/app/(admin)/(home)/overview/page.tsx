"use client"

import Badge from "@/components/ui/badge/Badge";
import { ArrowUpIcon } from "@/icons";
import { useToast } from "@/context/ToastContex";
import { cn } from "@/utils";
import { Briefcase, ChevronRight, Clock5, FlagIcon, HandCoins, Hourglass, LucideProps, TagIcon, UserIcon } from "lucide-react";
import { ForwardRefExoticComponent, RefAttributes } from "react";

type OrderStatusType = {
    dotColor: string,
    label: string
    total: number
}

type ModrationAlertType = {
    icon: ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>
    iconColor: string
    label: string
    total: number
}

type RecentActivityType = {
    dotColor: string,
    label: string,
    time: string,
}

const RECENT_ACTIVITY: RecentActivityType[] = [
    {
        dotColor: "bg-yellow-500",
        label: "Order sadadas",
        time: "2h",
    },
    {
        dotColor: "bg-blue-500",
        label: "gsgdgg",
        time: "2h",
    },
    {
        dotColor: "bg-blue-400",
        label: "adsadadas",
        time: "2h",
    },
    {
        dotColor: "bg-blue-300",
        label: "asdadasda",
        time: "2h",
    },
    {
        dotColor: "bg-green-500",
        label: "Order sadadas",
        time: "2h",
    },
    {
        dotColor: "bg-red-500",
        label: "Ordadas",
        time: "2h",
    },
]

const MODERATION_ALERT: ModrationAlertType[] = [
    {
        icon: Hourglass,
        iconColor: "text-yellow-400",
        label: "Pending Approval",
        total: 18
    },
    {
        icon: FlagIcon,
        iconColor: "text-red-500",
        label: "Report Listings",
        total: 5,
    },
    {
        icon: Clock5,
        iconColor: "text-orange-500",
        label: "Reject Today",
        total: 3
    }
]

const ORDER_STATUS: OrderStatusType[] = [
    {
        dotColor: "bg-yellow-500",
        label: "Pending Payment",
        total: 32
    },
    {
        dotColor: "bg-blue-500",
        label: "Paid/Processing",
        total: 128,
    },
    {
        dotColor: "bg-yellow-400",
        label: "Shipped",
        total: 54
    },
    {

        dotColor: "bg-yellow-300",
        label: "Completed",
        total: 2321,
    },
    {

        dotColor: "bg-red-500",
        label: "Completed",
        total: 7
    },

]

export default function Overview() {
    const { showToast } = useToast()
    return (
        <section className="w-full h-full space-y-2">
            <h1 className="text-2xl font-semibold my-4 dark:text-white">Overview</h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 ">
                {/* GMV */}
                <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
                    <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-xl dark:bg-gray-800">
                        <HandCoins className="text-gray-800 size-6 dark:text-white/90" />
                    </div>

                    <div className="flex justify-between mt-5 flex-col gap-4">

                        <div>
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                GMV
                            </span>
                            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
                                Rp420M
                            </h4>
                        </div>

                        <div className="flex gap-2">
                            <Badge color="success">
                                <ArrowUpIcon />
                                20%

                            </Badge>
                            <div>
                                <p className="text-gray-800 dark:text-white/90">Vs last week</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* COMPLITE CORDERS*/}
                <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
                    <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-xl dark:bg-gray-800">
                        <Briefcase className="text-gray-800 size-6 dark:text-white/90" />
                    </div>

                    <div className="flex justify-between mt-5 flex-col gap-4">

                        <div>
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                Active Listings
                            </span>
                            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
                                5,482
                            </h4>
                        </div>

                        <div className="flex gap-2">
                            <Badge color="success">
                                <ArrowUpIcon />
                                4%

                            </Badge>
                            <div>
                                <p className="text-gray-800 dark:text-white/90">Vs Last month</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Active Listings */}
                <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
                    <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-xl dark:bg-gray-800">
                        <TagIcon className="text-gray-800 size-6 dark:text-white/90" />
                    </div>

                    <div className="flex justify-between mt-5 flex-col gap-4">

                        <div>
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                GMV
                            </span>
                            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
                                Rp420M
                            </h4>
                        </div>

                        <div className="flex gap-2">
                            <Badge color="success">
                                <ArrowUpIcon />
                                20%

                            </Badge>
                            <div>
                                <p className="text-gray-800 dark:text-white/90">Vs last week</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* rEGISTER uSERS */}

                <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
                    <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-xl dark:bg-gray-800">
                        <UserIcon className="text-gray-800 size-6 dark:text-white/90" />
                    </div>

                    <div className="flex justify-between mt-5 flex-col gap-4">

                        <div>
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                GMV
                            </span>
                            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
                                Rp420M
                            </h4>
                        </div>

                        <div className="flex gap-2">
                            <Badge color="success">
                                <ArrowUpIcon />
                                20%

                            </Badge>
                            <div>
                                <p className="text-gray-800 dark:text-white/90">Vs last week</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div>

                <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900/80 md:p-6 
                grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">

                    <div className="w-full space-y-2">

                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">Order Status</h3>

                        <div className="border rounded-2xl p-4 flex flex-col gap-2 dark:border-gray-700 dark:bg-gray-800/70">

                            {
                                ORDER_STATUS.map((v, i) => (
                                    <div key={i} className="flex justify-between items-center border-b p-2 dark:border-gray-700">
                                        <div className={cn("w-3 h-3 rounded-full", v.dotColor)} />
                                        <p className="text-gray-800 dark:text-gray-200">{v.label}</p>
                                        <p className="font-semibold text-gray-800 dark:text-white/90">{v.total.toLocaleString("en-US")}</p>
                                    </div>
                                ))
                            }

                            <div className="flex justify-end">
                                <button className="flex items-center text-blue-500 dark:text-blue-400">
                                    View All Orders <ChevronRight size={17} />
                                </button>
                            </div>
                        </div>

                    </div>

                    <div className="w-full space-y-2">

                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">Moderation Alerts</h3>

                        <div className="border rounded-2xl p-4 flex flex-col gap-2 dark:border-gray-700 dark:bg-gray-800/70">


                            {
                                MODERATION_ALERT.map((v, i) => (
                                    <div key={i} className="flex justify-between items-center border-b p-2 dark:border-gray-700">
                                        <div>
                                            <v.icon size={18} className={cn(v.iconColor)} />
                                        </div>
                                        <p className="text-gray-800 dark:text-gray-200">{v.label}</p>
                                        <p className="font-semibold text-gray-800 dark:text-white/90"> {v.total.toLocaleString("en-US")}</p>
                                    </div>
                                ))
                            }

                            <div className="flex justify-end">
                                <button className="flex items-center text-blue-500 dark:text-blue-400">
                                    View All Orders <ChevronRight size={17} />
                                </button>
                            </div>
                        </div>


                        <div className="w-full space-y-2">
                            <div className="border rounded-2xl p-2 flex flex-col gap-2 items-end dark:border-gray-700 dark:bg-gray-800/70">
                                <button className="bg-gray-200 dark:bg-gray-700 dark:text-white rounded-xl flex items-center p-3">
                                    Review Listings <ChevronRight />
                                </button>
                            </div>
                        </div>
                    </div>


                    {/** recent activity */}
                    <div className="w-full space-y-2 col-span-1 md:col-span-2 xl:col-span-1">

                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">Recent Activity</h3>

                        <div className="border rounded-2xl p-4 flex flex-col gap-2 dark:border-gray-700 dark:bg-gray-800/70">


                            {
                                RECENT_ACTIVITY.map((v, i) => (
                                    <div key={i} className="flex justify-between items-center border-b p-2 dark:border-gray-700">
                                        <div className={cn("w-3 h-3 rounded-full", v.dotColor)} />
                                        <p className="text-gray-800 dark:text-gray-200">{v.label}</p>
                                        <p className="font-extralight text-gray-800 dark:text-white/90">{v.time} ag</p>
                                    </div>
                                ))
                            }


                            <div className="flex justify-end">
                                <button className="flex items-center text-blue-500 dark:text-blue-400"
                                    onClick={() => {
                                        showToast({
                                            title: "sds",
                                            variant: "warning",
                                            description: "dsd",
                                        })
                                    }}
                                >
                                    View All Orders <ChevronRight size={17} />
                                </button>
                            </div>
                        </div>

                    </div>


                </div>

            </div>

        </section>
    )
}