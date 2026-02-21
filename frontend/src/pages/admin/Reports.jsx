import React, { useEffect, useState } from 'react';
import Chart from 'react-apexcharts';
import { adminService } from '../../services/adminService';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';

const Reports = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await adminService.getReports();
      if (response.success) {
        setData(response.data);
      }
    } catch (error) {
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <Loader />
      </div>
    );
  }

  /* =========================
     DATA PROCESSING
  ========================= */

  const monthlyUsersData =
    data?.usersByMonth
      ?.map(item => ({
        label: `${item._id.month}/${item._id.year}`,
        value: item.count,
      }))
      .reverse() || [];

  const bookingStatusData =
    data?.bookingsByStatus?.map(item => ({
      label: item._id.charAt(0).toUpperCase() + item._id.slice(1),
      value: item.count,
    })) || [];

  const subjectDemandData =
    data?.subjectDemand?.map(item => ({
      label: item._id,
      value: item.count,
    })) || [];

  /* =========================
     USER GROWTH (AREA)
  ========================= */

  const userGrowthOptions = {
    chart: {
      type: 'area',
      toolbar: { show: false },
      zoom: { enabled: false },
    },
    xaxis: {
      categories: monthlyUsersData.map(i => i.label),
      labels: { style: { colors: '#6b7280' } },
    },
    yaxis: {
      labels: { style: { colors: '#6b7280' } },
    },
    stroke: {
      curve: 'smooth',
      width: 3,
    },
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.4,
        opacityTo: 0,
      },
    },
    colors: ['#3b82f6'],
    tooltip: {
      theme: 'light',
    },
  };

  const userGrowthSeries = [
    {
      name: 'Users',
      data: monthlyUsersData.map(i => i.value),
    },
  ];

  /* =========================
     BOOKING STATUS (DONUT)
  ========================= */

  const bookingStatusOptions = {
    chart: {
      type: 'donut',
    },
    labels: bookingStatusData.map(i => i.label),
    colors: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
    legend: {
      position: 'bottom',
    },
    dataLabels: {
      enabled: true,
    },
  };

  const bookingStatusSeries = bookingStatusData.map(i => i.value);

  /* =========================
     SUBJECT DEMAND (BAR)
  ========================= */

  const subjectDemandOptions = {
    chart: {
      type: 'bar',
      toolbar: { show: false },
    },
    plotOptions: {
      bar: {
        borderRadius: 6,
        columnWidth: '45%',
      },
    },
    xaxis: {
      categories: subjectDemandData.map(i => i.label),
      labels: {
        rotate: -45,
        style: { colors: '#6b7280' },
      },
    },
    yaxis: {
      labels: { style: { colors: '#6b7280' } },
    },
    colors: ['#8b5cf6'],
    tooltip: {
      theme: 'light',
    },
  };

  const subjectDemandSeries = [
    {
      name: 'Bookings',
      data: subjectDemandData.map(i => i.value),
    },
  ];

  /* =========================
     UI
  ========================= */

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Reports & Analytics
        </h1>
        <p className="text-gray-500">
          Platform performance and statistics
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Growth */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            User Growth Trend
          </h2>
          <Chart
            options={userGrowthOptions}
            series={userGrowthSeries}
            type="area"
            height={320}
          />
        </div>

        {/* Booking Status */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            Booking Status Distribution
          </h2>
          <Chart
            options={bookingStatusOptions}
            series={bookingStatusSeries}
            type="donut"
            height={320}
          />
        </div>

        {/* Subject Demand */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:col-span-2">
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            Subject Demand (Top 10)
          </h2>
          <Chart
            options={subjectDemandOptions}
            series={subjectDemandSeries}
            type="bar"
            height={350}
          />
        </div>
      </div>
    </div>
  );
};

export default Reports;
