import React from "react";
import { Line } from "react-chartjs-2";
import { Chart as ChartJS, registerables } from "chart.js";

// Register all Chart.js components
ChartJS.register(...registerables);

// Data for the line chart
const data = {
  labels: ["01/01/2025", "01/02/2025", "01/03/2025", "01/04/2025", "01/05/2025", "01/06/2025", "01/07/2025"],
  datasets: [
    {
      label: "Partnerships",
      data: [0, 0, 0, 10, 8, 9, 8],
      borderColor: "#d1416c",
      backgroundColor: "rgba(209, 65, 108, 0.1)",
      tension: 0.1,
      borderWidth: 2,
      pointRadius: 3,
      pointBackgroundColor: "#d1416c",
    },
  ],
};

// Options for the line chart
const options = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    y: {
      beginAtZero: true,
      grid: {
        color: "rgba(0, 0, 0, 0.05)",
      },
      ticks: {
        stepSize: 5,
      },
    },
    x: {
      grid: {
        display: false,
      },
    },
  },
  plugins: {
    legend: {
      display: false,
    },
  },
};

// The Chart component
function Admin_chart() {
  return <Line data={data} options={options} />;
}

export default Admin_chart;
