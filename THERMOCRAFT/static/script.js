let chart;

function runSim() {
    fetch("/simulate", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            outdoor: document.getElementById("outdoor").value,
            occupancy: document.getElementById("occupancy").value
        })
    })
    .then(res => res.json())
    .then(data => {

        document.getElementById("energy").innerText =
            "Total HVAC Energy Score: " + data.energy;

        const ctx = document.getElementById("tempChart");
        if (chart) chart.destroy();

        chart = new Chart(ctx, {
            type: "line",
            data: {
                labels: data.time,
                datasets: [
                    {
                        label: "Indoor Temperature (°C)",
                        data: data.temp,
                        borderWidth: 2,
                        tension: 0.3,
                        yAxisID: "y"
                    },
                    {
                        label: "HVAC Power",
                        data: data.hvac,
                        borderDash: [6,6],
                        borderWidth: 2,
                        yAxisID: "y1"
                    },
                    {
                        label: "Predicted Occupancy",
                        data: data.occupancy,
                        borderWidth: 2,
                        borderDash: [2,2],
                        yAxisID: "y2"
                    },
                    {
                        label: "Comfort Zone",
                        data: data.time.map(() => 24),
                        backgroundColor: "rgba(34,197,94,0.25)",
                        borderWidth: 0,
                        fill: { target: { value: 26 } },
                        yAxisID: "y"
                    }
                ]
            },
            options: {
                scales: {
                    y: {
                        position: "left",
                        title: {
                            display: true,
                            text: "Temperature (°C)"
                        }
                    },
                    y1: {
                        position: "right",
                        title: {
                            display: true,
                            text: "HVAC Power"
                        },
                        grid: {
                            drawOnChartArea: false
                        }
                    },
                    y2: {
                        position: "right",
                        title: {
                            display: true,
                            text: "Occupancy"
                        },
                        grid: {
                            drawOnChartArea: false
                        },
                        offset: true
                    }
                }
            }
        });
    });
}
